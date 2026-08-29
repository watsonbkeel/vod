import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession } from "@/lib/auth/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { recordAdminAudit } from "@/lib/channel-trial/admin";
import { prisma } from "@/lib/db";

const schema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  startAt: z.string().datetime().nullable().optional(),
  endAt: z.string().datetime().nullable().optional(),
  weeklySchedule: z.string().trim().max(500).nullable().optional(),
  venue: z.string().trim().max(500).nullable().optional(),
  capacity: z.number().int().min(1).max(100).optional(),
  status: z.string().trim().min(1).optional(),
  allowLateEnrollment: z.boolean().optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ offeringId: string }> }) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  const admin = await getAdminSession();
  if (!admin) return jsonError("请先登录管理后台", 401);
  const { offeringId } = await params;
  try {
    const body = schema.parse(await request.json());
    const offering = await prisma.$transaction(async (tx) => {
      const updated = await tx.courseOffering.update({
        where: { id: offeringId },
        data: {
          ...body,
          startAt: body.startAt === undefined ? undefined : body.startAt ? new Date(body.startAt) : null,
          endAt: body.endAt === undefined ? undefined : body.endAt ? new Date(body.endAt) : null,
        },
      });
      await recordAdminAudit(tx, { adminId: admin.sub, action: "update", entityType: "course_offering", entityId: offeringId, metadata: body });
      return updated;
    });
    return jsonOk(offering);
  } catch {
    return jsonError("更新班级失败", 400);
  }
}
