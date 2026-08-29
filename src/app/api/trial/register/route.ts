import { z } from "zod";
import { jsonError, jsonOk, phoneSchema } from "@/lib/api";
import { isChannelTrialPublicEnabled } from "@/lib/channel-trial/feature-flags";
import { createTrialRegistration } from "@/lib/channel-trial/registrations";
import { prisma } from "@/lib/db";

const schema = z.object({
  sessionId: z.string().trim().min(1),
  themeId: z.string().trim().min(1).optional(),
  inviteLinkId: z.string().trim().min(1).optional(),
  parentName: z.string().trim().min(1).max(40),
  parentPhone: phoneSchema,
  childName: z.string().trim().min(1).max(30),
  childAge: z.number().int().min(3).max(18).nullable().optional(),
  childGrade: z.string().trim().max(40).nullable().optional(),
  city: z.string().trim().max(40).nullable().optional(),
  aiExperience: z.string().trim().max(500).nullable().optional(),
  interests: z.string().trim().max(500).nullable().optional(),
  desiredProject: z.string().trim().max(1000).nullable().optional(),
  observerRequested: z.boolean().default(false),
  privacyConsent: z.literal(true),
  contactConsent: z.literal(true),
});

export async function POST(request: Request) {
  if (!isChannelTrialPublicEnabled()) return jsonError("试听报名暂未开放", 404);

  try {
    const body = schema.parse(await request.json());
    const result = await prisma.$transaction((tx) => createTrialRegistration(tx, body));
    return jsonOk({
      confirmationCode: result.registration.confirmationCode,
      accessToken: result.accessToken,
      session: {
        id: result.registration.session.id,
        title: result.registration.session.title,
        startAt: result.registration.session.startAt,
        endAt: result.registration.session.endAt,
        venue: result.registration.session.venue,
        venueDetails: result.registration.session.venueDetails,
      },
      theme: {
        slug: result.registration.theme.slug,
        title: result.registration.theme.title,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError("报名信息不完整，请检查后再提交", 400);
    return jsonError(error instanceof Error ? error.message : "报名失败，请稍后再试", 400);
  }
}
