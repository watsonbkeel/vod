import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession } from "@/lib/auth/admin";
import { recordAdminAudit } from "@/lib/channel-trial/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { prisma } from "@/lib/db";

const schema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  startAt: z.string().datetime().nullable().optional(),
  endAt: z.string().datetime().nullable().optional(),
  registrationDeadline: z.string().datetime().nullable().optional(),
  venue: z.string().trim().max(500).nullable().optional(),
  venueDetails: z.string().trim().max(2000).nullable().optional(),
  studentCapacity: z.number().int().min(1).max(50).optional(),
  observerCapacity: z.number().int().min(0).max(50).optional(),
  venueCapacity: z.number().int().min(1).max(100).optional(),
  staffCount: z.number().int().min(0).max(20).optional(),
  status: z.string().trim().min(1).optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  const admin = await getAdminSession();
  if (!admin) return jsonError("请先登录管理后台", 401);
  const { sessionId } = await params;
  try {
    const body = schema.parse(await request.json());
    const updated = await prisma.$transaction(async (tx) => {
      const session = await tx.trialSession.update({
        where: { id: sessionId },
        data: {
          ...body,
          startAt: body.startAt === undefined ? undefined : body.startAt ? new Date(body.startAt) : null,
          endAt: body.endAt === undefined ? undefined : body.endAt ? new Date(body.endAt) : null,
          registrationDeadline: body.registrationDeadline === undefined ? undefined : body.registrationDeadline ? new Date(body.registrationDeadline) : null,
        },
      });
      await recordAdminAudit(tx, { adminId: admin.sub, action: "update", entityType: "trial_session", entityId: sessionId, metadata: body });
      return session;
    });
    return jsonOk(updated);
  } catch {
    return jsonError("更新试听场次失败", 400);
  }
}
