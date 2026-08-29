import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession } from "@/lib/auth/admin";
import { recordAdminAudit } from "@/lib/channel-trial/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { prisma } from "@/lib/db";

const schema = z.object({
  status: z.string().trim().min(1).optional(),
  themeId: z.string().min(1).nullable().optional(),
  sessionId: z.string().min(1).nullable().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ inviteLinkId: string }> }) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  const admin = await getAdminSession();
  if (!admin) return jsonError("请先登录管理后台", 401);
  const { inviteLinkId } = await params;
  try {
    const body = schema.parse(await request.json());
    const updated = await prisma.$transaction(async (tx) => {
      const link = await tx.inviteLink.update({
        where: { id: inviteLinkId },
        data: {
          status: body.status,
          themeId: body.themeId,
          sessionId: body.sessionId,
          expiresAt: body.expiresAt === undefined ? undefined : body.expiresAt ? new Date(body.expiresAt) : null,
        },
      });
      await recordAdminAudit(tx, { adminId: admin.sub, action: "update", entityType: "invite_link", entityId: inviteLinkId, metadata: body });
      return link;
    });
    return jsonOk(updated);
  } catch {
    return jsonError("更新邀请链接失败", 400);
  }
}
