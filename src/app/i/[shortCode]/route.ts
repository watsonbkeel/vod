import { NextResponse } from "next/server";
import { isChannelTrialPublicEnabled } from "@/lib/channel-trial/feature-flags";
import { prisma } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ shortCode: string }> }) {
  if (!isChannelTrialPublicEnabled()) return new Response("Not Found", { status: 404 });
  const { shortCode } = await params;
  const invite = await prisma.inviteLink.findUnique({
    where: { shortCode },
    include: {
      channel: true,
      theme: true,
      session: { include: { theme: true } },
    },
  });

  if (!invite || invite.status !== "active" || invite.channel.status !== "active" || (invite.expiresAt && invite.expiresAt < new Date())) {
    return new Response("报名入口已关闭", { status: 404 });
  }

  await prisma.inviteLink.update({
    where: { id: invite.id },
    data: { clickCount: { increment: 1 } },
  });

  const theme = invite.theme ?? invite.session?.theme;
  if (!theme || theme.status !== "published") return new Response("试听主题暂未开放", { status: 404 });

  const target = new URL(`/trial/${theme.slug}`, request.url);
  target.searchParams.set("source", invite.shortCode);
  return NextResponse.redirect(target);
}
