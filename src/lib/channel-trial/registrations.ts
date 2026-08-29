import type { Prisma } from "@prisma/client";
import { normalizeTrialIdentity, reserveTrialCapacity } from "@/lib/channel-trial/capacity";
import { generateAccessToken, generateConfirmationCode, hashAccessToken } from "@/lib/channel-trial/tokens";

export type TrialRegistrationInput = {
  parentName: string;
  parentPhone: string;
  childName: string;
  childAge?: number | null;
  childGrade?: string | null;
  city?: string | null;
  aiExperience?: string | null;
  interests?: string | null;
  desiredProject?: string | null;
  observerRequested: boolean;
};

export function normalizeRegistrationInput(input: TrialRegistrationInput) {
  const text = (value?: string | null) => {
    const normalized = value?.trim();
    return normalized || null;
  };

  return {
    parentName: input.parentName.trim(),
    parentPhone: normalizeTrialIdentity(input.parentPhone),
    childName: input.childName.trim(),
    childAge: input.childAge ?? null,
    childGrade: text(input.childGrade),
    interests: text(input.interests),
    observerRequested: input.observerRequested,
    city: text(input.city),
    aiExperience: text(input.aiExperience),
    desiredProject: text(input.desiredProject),
  };
}

export function buildRegistrationSourceSnapshot(input: {
  channel: { code: string; name: string };
  medium: string;
  contentCode: string;
}) {
  return {
    channelCode: input.channel.code,
    channelName: input.channel.name,
    medium: input.medium,
    contentCode: input.contentCode,
  };
}

type RegistrationDb = Prisma.TransactionClient;

export async function createTrialRegistration(
  tx: RegistrationDb,
  input: TrialRegistrationInput & {
    sessionId: string;
    themeId?: string;
    inviteLinkId?: string;
    privacyConsent: boolean;
    contactConsent: boolean;
  },
) {
  if (!input.privacyConsent || !input.contactConsent) {
    throw new Error("请先同意隐私和联系授权");
  }

  const normalized = normalizeRegistrationInput(input);
  if (!normalized.parentName || !normalized.parentPhone || !normalized.childName) {
    throw new Error("请完整填写家长和孩子信息");
  }

  const session = await tx.trialSession.findUnique({
    where: { id: input.sessionId },
    include: { theme: true },
  });
  if (!session || session.status !== "published") {
    throw new Error("试听场次暂未开放报名");
  }
  if (session.registrationDeadline && session.registrationDeadline < new Date()) {
    throw new Error("本场试听报名已截止");
  }
  if (input.themeId && input.themeId !== session.themeId) {
    throw new Error("试听主题与场次不匹配");
  }

  const inviteLink = input.inviteLinkId
    ? await tx.inviteLink.findUnique({ where: { id: input.inviteLinkId }, include: { channel: true } })
    : null;
  if (input.inviteLinkId && (!inviteLink || inviteLink.status !== "active" || (inviteLink.expiresAt && inviteLink.expiresAt < new Date()))) {
    throw new Error("报名来源链接已失效");
  }
  if (inviteLink?.sessionId && inviteLink.sessionId !== session.id) {
    throw new Error("来源链接未指向当前试听场次");
  }
  if (inviteLink?.themeId && inviteLink.themeId !== session.themeId) {
    throw new Error("来源链接未指向当前试听主题");
  }

  await reserveTrialCapacity(tx, session.id, normalized.observerRequested, normalized);

  const accessToken = generateAccessToken();
  const confirmationCode = generateConfirmationCode();
  const sourceSnapshot = inviteLink
    ? buildRegistrationSourceSnapshot({
        channel: inviteLink.channel,
        medium: inviteLink.medium,
        contentCode: inviteLink.contentCode,
      })
    : undefined;

  const registration = await tx.trialRegistration.create({
    data: {
      accessTokenHash: hashAccessToken(accessToken),
      accessTokenLast4: accessToken.slice(-4),
      confirmationCode,
      parentName: normalized.parentName,
      parentPhone: normalized.parentPhone,
      childName: normalized.childName,
      childAge: normalized.childAge,
      childGrade: normalized.childGrade,
      city: normalized.city,
      aiExperience: normalized.aiExperience,
      interests: normalized.interests,
      desiredProject: normalized.desiredProject,
      observerRequested: normalized.observerRequested,
      privacyConsentAt: new Date(),
      contactConsentAt: new Date(),
      sourceChannelId: inviteLink?.channelId,
      sourceMedium: inviteLink?.medium,
      sourceContentCode: inviteLink?.contentCode,
      sourceSnapshot,
      inviteLinkId: inviteLink?.id,
      themeId: session.themeId,
      sessionId: session.id,
    },
    include: { theme: true, session: true },
  });

  return { registration, accessToken };
}

export async function getTrialRegistrationByToken(db: Pick<Prisma.TransactionClient, "trialRegistration">, token: string) {
  return db.trialRegistration.findUnique({
    where: { accessTokenHash: hashAccessToken(token) },
    include: {
      theme: true,
      session: true,
      inviteLink: { include: { channel: true } },
      observation: true,
    },
  });
}
