import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession, requireAdminSession } from "@/lib/auth/admin";
import { recordAdminAudit } from "@/lib/channel-trial/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { ensureDefaultInviteLinks, generateCustomShortCode } from "@/lib/channel-trial/invitations";
import { prisma } from "@/lib/db";

export async function GET() {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  await requireAdminSession();
  return jsonOk(await prisma.inviteLink.findMany({ orderBy: { createdAt: "asc" }, include: { channel: true, theme: true, session: true } }));
}

export async function POST(request: Request) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  const admin = await getAdminSession();
  if (!admin) return jsonError("请先登录管理后台", 401);
  const body = await request.json().catch(() => ({}));
  if (body.bootstrap === true) {
    const result = await prisma.$transaction(async (tx) => {
      const links = await ensureDefaultInviteLinks(tx, { themeId: body.themeId, sessionId: body.sessionId });
      await recordAdminAudit(tx, { adminId: admin.sub, action: "bootstrap", entityType: "invite_links", metadata: { count: links.links.length } });
      return links;
    });
    return jsonOk(result, { status: 201 });
  }

  const parsed = z.object({
    channelId: z.string().min(1),
    medium: z.string().trim().min(1).max(80),
    contentCode: z.string().trim().min(1).max(80),
    themeId: z.string().min(1).nullable().optional(),
    sessionId: z.string().min(1).nullable().optional(),
    shortCode: z.string().trim().min(4).max(80).optional(),
    expiresAt: z.string().datetime().nullable().optional(),
  }).safeParse(body);
  if (!parsed.success) return jsonError("邀请链接信息不完整", 400);
  try {
    const link = await prisma.$transaction(async (tx) => {
      const created = await tx.inviteLink.create({
        data: {
          channelId: parsed.data.channelId,
          medium: parsed.data.medium,
          contentCode: parsed.data.contentCode,
          themeId: parsed.data.themeId ?? null,
          sessionId: parsed.data.sessionId ?? null,
          shortCode: parsed.data.shortCode || generateCustomShortCode(),
          expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
        },
      });
      await recordAdminAudit(tx, { adminId: admin.sub, action: "create", entityType: "invite_link", entityId: created.id });
      return created;
    });
    return jsonOk(link, { status: 201 });
  } catch {
    return jsonError("创建邀请链接失败", 400);
  }
}
