import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession } from "@/lib/auth/admin";
import { recordAdminAudit } from "@/lib/channel-trial/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { prisma } from "@/lib/db";

const schema = z.object({
  status: z.string().trim().min(1).optional(),
  wechatStatus: z.string().trim().min(1).optional(),
  attendanceStatus: z.string().trim().min(1).optional(),
  intentStatus: z.string().trim().min(1).optional(),
  purchaseStatus: z.string().trim().min(1).optional(),
  parentFeedback: z.string().trim().max(2000).nullable().optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ registrationId: string }> }) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  const admin = await getAdminSession();
  if (!admin) return jsonError("请先登录管理后台", 401);
  const { registrationId } = await params;
  try {
    const body = schema.parse(await request.json());
    const updated = await prisma.$transaction(async (tx) => {
      const registration = await tx.trialRegistration.update({
        where: { id: registrationId },
        data: {
          status: body.status,
          wechatStatus: body.wechatStatus,
          attendanceStatus: body.attendanceStatus,
          intentStatus: body.intentStatus,
          purchaseStatus: body.purchaseStatus,
          observation: body.parentFeedback === undefined ? undefined : { upsert: { create: { parentFeedback: body.parentFeedback }, update: { parentFeedback: body.parentFeedback } } },
        },
      });
      await recordAdminAudit(tx, { adminId: admin.sub, action: "update", entityType: "trial_registration", entityId: registrationId, metadata: body });
      return registration;
    });
    return jsonOk(updated);
  } catch {
    return jsonError("更新报名记录失败", 400);
  }
}
