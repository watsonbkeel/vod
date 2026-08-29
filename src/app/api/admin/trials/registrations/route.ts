import { jsonError, jsonOk } from "@/lib/api";
import { requireAdminSession } from "@/lib/auth/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  await requireAdminSession();
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("sessionId") || undefined;
  const source = url.searchParams.get("source") || undefined;
  const status = url.searchParams.get("status") || undefined;
  const registrations = await prisma.trialRegistration.findMany({
    where: {
      sessionId,
      status,
      sourceMedium: source,
    },
    orderBy: { createdAt: "desc" },
    include: {
      theme: { select: { title: true } },
      session: { select: { title: true, startAt: true } },
      inviteLink: { include: { channel: { select: { code: true, name: true } } } },
      observation: true,
      enrollment: { select: { id: true, offeringId: true, status: true } },
    },
  });
  return jsonOk(registrations);
}
