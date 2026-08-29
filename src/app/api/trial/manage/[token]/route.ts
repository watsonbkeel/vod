import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { isChannelTrialPublicEnabled } from "@/lib/channel-trial/feature-flags";
import { getTrialRegistrationByToken } from "@/lib/channel-trial/registrations";
import { prisma } from "@/lib/db";

const schema = z.object({ action: z.enum(["cancel", "reschedule_requested"]) });

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  if (!isChannelTrialPublicEnabled()) return jsonError("试听报名暂未开放", 404);
  const { token } = await params;
  const registration = await getTrialRegistrationByToken(prisma, token);
  if (!registration) return jsonError("报名链接无效或已过期", 404);

  try {
    const { action } = schema.parse(await request.json());
    const updated = await prisma.trialRegistration.update({
      where: { id: registration.id },
      data: { status: action },
      select: { status: true, confirmationCode: true },
    });
    return jsonOk(updated);
  } catch {
    return jsonError("操作失败，请联系课程老师", 400);
  }
}
