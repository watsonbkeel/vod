import { z } from "zod";
import { jsonError, jsonOk, phoneSchema } from "@/lib/api";
import { getAdminSession } from "@/lib/auth/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { recordAdminAudit } from "@/lib/channel-trial/admin";
import { provisionEnrollmentForPaidOrder } from "@/lib/channel-trial/enrollments";
import { hashAccessToken } from "@/lib/channel-trial/tokens";
import { prisma } from "@/lib/db";
import { ensurePurchaseEntitlement } from "@/lib/entitlements";
import { nanoid } from "nanoid";

const schema = z.object({
  phone: phoneSchema,
  courseId: z.string().min(1),
  offeringId: z.string().min(1),
  registrationToken: z.string().min(20).optional(),
  childName: z.string().trim().min(1).max(40).optional(),
  childAge: z.number().int().min(3).max(18).nullable().optional(),
  childGrade: z.string().trim().max(40).nullable().optional(),
  amountCents: z.number().int().positive().optional(),
  manualMethod: z.string().trim().min(1).max(40),
  manualNote: z.string().trim().max(500).nullable().optional(),
  paidAt: z.string().datetime().optional(),
});

export async function POST(request: Request) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  const admin = await getAdminSession();
  if (!admin) return jsonError("请先登录管理后台", 401);

  try {
    const body = schema.parse(await request.json());
    const [course, offering, registration] = await Promise.all([
      prisma.course.findUnique({ where: { id: body.courseId } }),
      prisma.courseOffering.findUnique({ where: { id: body.offeringId } }),
      body.registrationToken
        ? prisma.trialRegistration.findUnique({ where: { accessTokenHash: hashAccessToken(body.registrationToken) }, include: { inviteLink: { include: { channel: true } } } })
        : null,
    ]);
    if (!course || !offering || offering.courseId !== course.id) return jsonError("课程或班级不匹配", 400);
    if (body.registrationToken && !registration) return jsonError("试听报名链接无效", 400);
    if (registration && registration.parentPhone !== body.phone) return jsonError("试听报名家长手机号与付款用户不匹配", 400);
    const user = await prisma.user.upsert({ where: { phone: body.phone }, update: {}, create: { phone: body.phone } });

    const paidAt = body.paidAt ? new Date(body.paidAt) : new Date();
    const childName = registration?.childName ?? body.childName;
    if (!childName) return jsonError("请提供孩子信息或试听报名链接", 400);

    const order = await prisma.$transaction(async (tx) => {
      const duplicate = await tx.order.findFirst({
        where: { userId: user.id, offeringId: offering.id, registrationId: registration?.id, channel: "manual", status: "paid" },
      });
      if (duplicate) return duplicate;

      const created = await tx.order.create({
        data: {
          userId: user.id,
          courseId: course.id,
          offeringId: offering.id,
          registrationId: registration?.id,
          inviteLinkId: registration?.inviteLinkId,
          sourceChannel: registration?.inviteLink?.channel.code,
          sourceMedium: registration?.sourceMedium,
          sourceContentCode: registration?.sourceContentCode,
          childNameSnapshot: childName,
          childAgeSnapshot: registration?.childAge ?? body.childAge ?? null,
          childGradeSnapshot: registration?.childGrade ?? body.childGrade ?? null,
          merchantOrderNo: `VODM${Date.now()}${nanoid(6)}`,
          channel: "manual",
          status: "paid",
          amountCents: body.amountCents ?? course.priceCents,
          paidAt,
          manualPaidAt: paidAt,
          manualMethod: body.manualMethod,
          manualNote: body.manualNote || null,
          manualRecordedById: admin.sub,
          enrollmentStatus: "queued",
        },
      });
      await ensurePurchaseEntitlement(tx, {
        userId: user.id,
        courseId: course.id,
        startsAt: paidAt,
        expiresAt: new Date(paidAt.getTime() + course.validityDays * 24 * 60 * 60 * 1000),
      });
      await recordAdminAudit(tx, { adminId: admin.sub, action: "manual_payment", entityType: "order", entityId: created.id });
      return created;
    });

    const enrollment = await provisionEnrollmentForPaidOrder(prisma, order.id);
    return jsonOk({ order, enrollment: enrollment.enrollment, enrollmentError: enrollment.error });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError("人工付款信息不完整", 400);
    return jsonError(error instanceof Error ? error.message : "记录人工付款失败", 400);
  }
}
