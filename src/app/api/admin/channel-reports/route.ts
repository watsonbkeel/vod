import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession } from "@/lib/auth/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { buildChannelReportHtml, type ChannelReportStats, assertReportPublicSafe } from "@/lib/channel-trial/reports";
import { prisma } from "@/lib/db";

const schema = z.object({
  sessionId: z.string().min(1),
  cutoffAt: z.string().datetime().optional(),
});

function sourceName(registration: { sourceSnapshot: unknown; sourceMedium: string | null; sourceContentCode: string | null }) {
  if (registration.sourceSnapshot && typeof registration.sourceSnapshot === "object" && "channelName" in registration.sourceSnapshot) {
    return String(registration.sourceSnapshot.channelName);
  }
  return registration.sourceContentCode || registration.sourceMedium || "未知来源";
}

export async function GET(request: Request) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  const admin = await getAdminSession();
  if (!admin) return jsonError("请先登录管理后台", 401);
  const sessionId = new URL(request.url).searchParams.get("sessionId") || undefined;
  return jsonOk(await prisma.channelReportSnapshot.findMany({
    where: { sessionId },
    orderBy: { generatedAt: "desc" },
    select: { id: true, sessionId: true, version: true, cutoffAt: true, stats: true, sendStatus: true, generatedAt: true, sentAt: true },
  }));
}

export async function POST(request: Request) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  const admin = await getAdminSession();
  if (!admin) return jsonError("请先登录管理后台", 401);
  try {
    const body = schema.parse(await request.json());
    const cutoffAt = body.cutoffAt ? new Date(body.cutoffAt) : new Date();
    const session = await prisma.trialSession.findUnique({
      where: { id: body.sessionId },
      include: {
        theme: true,
        inviteLinks: true,
        registrations: { include: { observation: true, enrollment: true }, where: { createdAt: { lte: cutoffAt } } },
      },
    });
    if (!session) return jsonError("试听场次不存在", 404);

    const sources: ChannelReportStats["sources"] = {};
    for (const link of session.inviteLinks) {
      sources[link.contentCode] = { clicks: link.clickCount, registrations: 0, attended: 0, purchased: 0 };
    }
    const stats: ChannelReportStats = {
      cutoffAt: cutoffAt.toISOString(),
      overall: { clicks: session.inviteLinks.reduce((sum, link) => sum + link.clickCount, 0), registrations: session.registrations.length, confirmed: 0, attended: 0, purchased: 0, manualPaid: 0, spoke: 0, formedDirection: 0 },
      sources,
    };
    const feedback: string[] = [];
    for (const registration of session.registrations) {
      const source = sourceName(registration);
      const bucket = sources[registration.sourceContentCode || ""] ?? (sources[source] ||= { clicks: 0, registrations: 0, attended: 0, purchased: 0 });
      bucket.registrations += 1;
      if (registration.attendanceStatus === "attendance_confirmed") stats.overall.confirmed += 1;
      if (registration.attendanceStatus === "attended" || registration.attendanceStatus === "late") {
        stats.overall.attended += 1;
        bucket.attended += 1;
      }
      if (registration.purchaseStatus === "paid" || registration.enrollment) {
        stats.overall.purchased += 1;
        bucket.purchased += 1;
      }
      if (registration.purchaseStatus === "manual_paid") stats.overall.manualPaid += 1;
      if (registration.observation?.spoke) stats.overall.spoke += 1;
      if (registration.observation?.formedDirection) stats.overall.formedDirection += 1;
      if (registration.observation?.parentFeedback) {
        try {
          assertReportPublicSafe(registration.observation.parentFeedback);
          feedback.push(registration.observation.parentFeedback);
        } catch {
          // Personal details are excluded from the public snapshot.
        }
      }
    }

    const nextSteps = stats.overall.registrations === 0
      ? ["继续观察入口点击与报名转化，再决定是否扩大触达。"]
      : ["继续跟进试听家庭，统计截至时间后可再次生成更新版简报。"];
    const internalDetails = session.registrations
      .filter((registration) => registration.purchaseStatus === "not_purchased" || registration.status === "no_show")
      .map((registration) => `${registration.childName}：${registration.status === "no_show" ? "缺席待跟进" : "尚未购课"}`);
    const version = (await prisma.channelReportSnapshot.aggregate({ where: { sessionId: session.id }, _max: { version: true } }))._max.version ?? 0;
    const html = buildChannelReportHtml({ title: `南极圈试听简报｜${session.title}`, cutoffAt, stats, anonymousFeedback: feedback.slice(0, 3), nextSteps, internalDetails });
    const report = await prisma.channelReportSnapshot.create({
      data: { sessionId: session.id, version: version + 1, cutoffAt, stats, html },
      select: { id: true, sessionId: true, version: true, cutoffAt: true, stats: true, html: true, sendStatus: true, generatedAt: true },
    });
    return jsonOk(report, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError("简报参数不完整", 400);
    return jsonError(error instanceof Error ? error.message : "生成简报失败", 400);
  }
}
