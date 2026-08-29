import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession } from "@/lib/auth/admin";
import { recordAdminAudit } from "@/lib/channel-trial/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { prisma } from "@/lib/db";

const schema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  summary: z.string().trim().min(1).max(500).optional(),
  description: z.string().trim().min(1).max(5000).optional(),
  courseId: z.string().trim().min(1).nullable().optional(),
  status: z.string().trim().min(1).optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ themeId: string }> }) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  const admin = await getAdminSession();
  if (!admin) return jsonError("请先登录管理后台", 401);
  const { themeId } = await params;
  try {
    const body = schema.parse(await request.json());
    const theme = await prisma.$transaction(async (tx) => {
      const updated = await tx.trialTheme.update({ where: { id: themeId }, data: body });
      await recordAdminAudit(tx, { adminId: admin.sub, action: "update", entityType: "trial_theme", entityId: themeId, metadata: body });
      return updated;
    });
    return jsonOk(theme);
  } catch {
    return jsonError("更新试听主题失败", 400);
  }
}
