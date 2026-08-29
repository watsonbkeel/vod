import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession, requireAdminSession } from "@/lib/auth/admin";
import { recordAdminAudit } from "@/lib/channel-trial/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { prisma } from "@/lib/db";

export async function GET() {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  await requireAdminSession();
  return jsonOk(await prisma.channel.findMany({ orderBy: { createdAt: "asc" }, include: { _count: { select: { inviteLinks: true, registrations: true } } } }));
}

export async function POST(request: Request) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  const admin = await getAdminSession();
  if (!admin) return jsonError("请先登录管理后台", 401);
  const body = await request.json().catch(() => ({}));
  const parsed = z.object({ code: z.string().trim().min(1).max(80), name: z.string().trim().min(1).max(120), contact: z.string().trim().max(120).nullable().optional() }).safeParse(body);
  if (!parsed.success) return jsonError("渠道信息不完整", 400);
  try {
    const channel = await prisma.$transaction(async (tx) => {
      const created = await tx.channel.create({ data: { ...parsed.data, contact: parsed.data.contact || null } });
      await recordAdminAudit(tx, { adminId: admin.sub, action: "create", entityType: "channel", entityId: created.id });
      return created;
    });
    return jsonOk(channel, { status: 201 });
  } catch {
    return jsonError("创建渠道失败", 400);
  }
}
