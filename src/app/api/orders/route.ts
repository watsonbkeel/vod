import { headers } from "next/headers";
import { nanoid } from "nanoid";
import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getUserId } from "@/lib/auth/user";
import { hashAccessToken } from "@/lib/channel-trial/tokens";
import { prisma } from "@/lib/db";
import { normalizeTrialIdentity } from "@/lib/channel-trial/capacity";
import { canUseMockPayments } from "@/lib/payments/mock";
import { canUseWeifutong, createWeifutongOrder, type WeifutongChannel } from "@/lib/payments/weifutong/order";

const orderSchema = z.object({
  courseId: z.string().trim().min(1),
  channel: z.enum(["wechat", "alipay"]).default("alipay"),
  offeringId: z.string().trim().min(1).optional(),
  registrationToken: z.string().trim().min(20).optional(),
});

function getNotifyUrl() {
  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  return process.env.WEIFUTONG_NOTIFY_URL || `${appUrl}/api/payments/weifutong/notify`;
}

function getCallbackUrl(orderId: string) {
  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  return `${appUrl}/orders/${orderId}`;
}

function getClientIp(headersList: Headers) {
  return headersList.get("x-forwarded-for")?.split(",")[0]?.trim() || headersList.get("x-real-ip") || "127.0.0.1";
}

function getPaymentChannelLabel(channel: WeifutongChannel) {
  return channel === "wechat" ? "微信支付" : "支付宝支付";
}

export async function POST(request: Request) {
  const userId = await getUserId();

  if (!userId) {
    return jsonError("请先登录后再购买课程", 401);
  }

  const body = orderSchema.parse(await request.json());
  const course = await prisma.course.findUnique({ where: { id: body.courseId } });

  if (!course || course.status !== "published") {
    return jsonError("课程不存在或未上架", 404);
  }

  let classBinding: {
    offeringId?: string;
    registrationId?: string;
    inviteLinkId?: string;
    sourceChannel?: string;
    sourceMedium?: string;
    sourceContentCode?: string;
    childNameSnapshot?: string;
    childAgeSnapshot?: number | null;
    childGradeSnapshot?: string | null;
  } = {};

  if (body.offeringId || body.registrationToken) {
    if (!body.offeringId || !body.registrationToken) {
      return jsonError("班级购买需要同时提供试听报名信息", 400);
    }

    const [offering, user, registration] = await Promise.all([
      prisma.courseOffering.findUnique({ where: { id: body.offeringId } }),
      prisma.user.findUnique({ where: { id: userId }, select: { phone: true } }),
      prisma.trialRegistration.findUnique({
        where: { accessTokenHash: hashAccessToken(body.registrationToken) },
        include: { inviteLink: { include: { channel: true } } },
      }),
    ]);

    if (!offering || offering.courseId !== course.id) {
      return jsonError("班级不存在或与课程不匹配", 400);
    }
    const classOpen = offering.status === "open" || (offering.status === "in_progress" && offering.allowLateEnrollment);
    if (!classOpen) {
      return jsonError("该班级当前不接受报名", 400);
    }
    if (!registration || !user || normalizeTrialIdentity(registration.parentPhone) !== normalizeTrialIdentity(user.phone)) {
      return jsonError("试听报名信息与当前账号不匹配", 403);
    }
    if (registration.status === "cancelled") {
      return jsonError("该试听报名已取消", 400);
    }

    classBinding = {
      offeringId: offering.id,
      registrationId: registration.id,
      inviteLinkId: registration.inviteLinkId ?? undefined,
      sourceChannel: registration.sourceChannelId ? registration.sourceSnapshot && typeof registration.sourceSnapshot === "object" && "channelCode" in registration.sourceSnapshot ? String(registration.sourceSnapshot.channelCode) : undefined : undefined,
      sourceMedium: registration.sourceMedium ?? undefined,
      sourceContentCode: registration.sourceContentCode ?? undefined,
      childNameSnapshot: registration.childName,
      childAgeSnapshot: registration.childAge,
      childGradeSnapshot: registration.childGrade,
    };
  }

  const useWeifutong = canUseWeifutong();
  const useMockPayment = canUseMockPayments();

  if (!useWeifutong && !useMockPayment) {
    return jsonError("支付服务暂不可用，请稍后再试", 503);
  }

  const order = await prisma.order.create({
    data: {
      userId,
      courseId: course.id,
      ...classBinding,
      merchantOrderNo: `VOD${Date.now()}${nanoid(6)}`,
      channel: body.channel,
      amountCents: course.priceCents,
      status: "pending",
    },
  });
  const headersList = await headers();
  let payment: Awaited<ReturnType<typeof createWeifutongOrder>> | { mode: "mock" };

  try {
    if (useWeifutong) {
      payment = await createWeifutongOrder({
          channel: body.channel,
          merchantOrderNo: order.merchantOrderNo,
          body: course.title,
          amountCents: order.amountCents,
          notifyUrl: getNotifyUrl(),
          callbackUrl: getCallbackUrl(order.id),
          clientIp: getClientIp(headersList),
        });
    } else if (useMockPayment) {
      payment = { mode: "mock" as const };
    } else {
      return jsonError("支付服务暂不可用，请稍后再试", 503);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "创建支付订单失败";

    if (message.includes("has not opened") || message.includes("payment type")) {
      return jsonError(`当前威富通商户未开通${getPaymentChannelLabel(body.channel)}产品，请先在威富通后台开通，或配置对应的 WEIFUTONG_*_SERVICE 为商户已开通的 service。`, 400);
    }

    return jsonError(message, 502);
  }

  if (payment.mode === "weifutong") {
    await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentCodeUrl: payment.codeUrl,
        paymentPayInfo: payment.payInfo || payment.codeImageUrl,
      },
    });
  }

  return jsonOk({
    orderId: order.id,
    merchantOrderNo: order.merchantOrderNo,
    channel: order.channel,
    amountCents: order.amountCents,
    status: order.status,
    payment,
  });
}
