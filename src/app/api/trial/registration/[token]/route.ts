import { jsonError, jsonOk } from "@/lib/api";
import { isChannelTrialPublicEnabled } from "@/lib/channel-trial/feature-flags";
import { getTrialRegistrationByToken } from "@/lib/channel-trial/registrations";
import { prisma } from "@/lib/db";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  if (!isChannelTrialPublicEnabled()) return jsonError("试听报名暂未开放", 404);
  const { token } = await params;
  const registration = await getTrialRegistrationByToken(prisma, token);
  if (!registration) return jsonError("报名链接无效或已过期", 404);

  return jsonOk({
    confirmationCode: registration.confirmationCode,
    parentName: registration.parentName,
    childName: registration.childName,
    childAge: registration.childAge,
    status: registration.status,
    session: {
      title: registration.session.title,
      startAt: registration.session.startAt,
      endAt: registration.session.endAt,
      venue: registration.session.venue,
      venueDetails: registration.session.venueDetails,
    },
    theme: { title: registration.theme.title, slug: registration.theme.slug },
  });
}
