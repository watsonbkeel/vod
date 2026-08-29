import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession, requireAdminSession } from "@/lib/auth/admin";
import { recordAdminAudit } from "@/lib/channel-trial/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { prisma } from "@/lib/db";

const schema = z.object({
  registrationId: z.string().min(1),
  spoke: z.boolean().default(false),
  expressedIdea: z.boolean().default(false),
  published: z.boolean().default(false),
  formedDirection: z.boolean().default(false),
  creativeDirection: z.string().trim().max(2000).nullable().optional(),
  continuationIntent: z.string().trim().max(80).nullable().optional(),
  teacherAdvice: z.string().trim().max(2000).nullable().optional(),
  parentFeedback: z.string().trim().max(2000).nullable().optional(),
  observedAt: z.string().datetime().nullable().optional(),
});

export async function GET(_request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  await requireAdminSession();
  const { sessionId } = await params;
  return jsonOk(await prisma.trialRegistration.findMany({
    where: { sessionId, status: { not: "cancelled" } },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      childName: true,
      childAge: true,
      childGrade: true,
      interests: true,
      desiredProject: true,
      attendanceStatus: true,
      observation: true,
    },
  }));
}

export async function POST(request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  const admin = await getAdminSession();
  if (!admin) return jsonError("请先登录管理后台", 401);
  const { sessionId } = await params;
  try {
    const body = schema.parse(await request.json());
    const registration = await prisma.$transaction(async (tx) => {
      const existing = await tx.trialRegistration.findFirst({ where: { id: body.registrationId, sessionId } });
      if (!existing) throw new Error("报名记录与场次不匹配");
      const updated = await tx.trialRegistration.update({
        where: { id: body.registrationId },
        data: {
          attendanceStatus: existing.attendanceStatus === "unconfirmed" ? "attended" : existing.attendanceStatus,
          intentStatus: body.formedDirection ? "high" : existing.intentStatus,
          observation: {
            upsert: {
              create: {
                spoke: body.spoke,
                expressedIdea: body.expressedIdea,
                published: body.published,
                formedDirection: body.formedDirection,
                creativeDirection: body.creativeDirection || null,
                continuationIntent: body.continuationIntent || null,
                teacherAdvice: body.teacherAdvice || null,
                parentFeedback: body.parentFeedback || null,
                observedAt: body.observedAt ? new Date(body.observedAt) : new Date(),
              },
              update: {
                spoke: body.spoke,
                expressedIdea: body.expressedIdea,
                published: body.published,
                formedDirection: body.formedDirection,
                creativeDirection: body.creativeDirection || null,
                continuationIntent: body.continuationIntent || null,
                teacherAdvice: body.teacherAdvice || null,
                parentFeedback: body.parentFeedback || null,
                observedAt: body.observedAt ? new Date(body.observedAt) : new Date(),
              },
            },
          },
        },
        include: { observation: true },
      });
      await recordAdminAudit(tx, { adminId: admin.sub, action: "update", entityType: "trial_observation", entityId: body.registrationId });
      return updated;
    });
    return jsonOk(registration);
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError("课堂记录格式不正确", 400);
    return jsonError(error instanceof Error ? error.message : "保存课堂记录失败", 400);
  }
}
