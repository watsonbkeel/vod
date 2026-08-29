import type { Prisma } from "@prisma/client";
import { nanoid } from "nanoid";

export type InviteDefinition = {
  medium: "wechat_article" | "wechat_group";
  contentCode: string;
  shortCode: string;
};

export function defaultInviteDefinitions(): InviteDefinition[] {
  return [
    { medium: "wechat_article", contentCode: "article_01", shortCode: "nq-mp-game-01" },
    { medium: "wechat_group", contentCode: "group_a", shortCode: "nq-ga-game-01" },
    { medium: "wechat_group", contentCode: "group_b", shortCode: "nq-gb-game-01" },
    { medium: "wechat_group", contentCode: "group_c", shortCode: "nq-gc-game-01" },
    { medium: "wechat_group", contentCode: "group_d", shortCode: "nq-gd-game-01" },
    { medium: "wechat_group", contentCode: "group_e", shortCode: "nq-ge-game-01" },
  ];
}

export async function ensureDefaultInviteLinks(
  tx: Prisma.TransactionClient,
  input: { themeId?: string; sessionId?: string },
) {
  const channel = await tx.channel.upsert({
    where: { code: "nanjiquan" },
    update: { name: "南极圈", status: "active" },
    create: { code: "nanjiquan", name: "南极圈", status: "active" },
  });
  const links = [];
  for (const definition of defaultInviteDefinitions()) {
    links.push(await tx.inviteLink.upsert({
      where: { shortCode: definition.shortCode },
      update: { channelId: channel.id, medium: definition.medium, contentCode: definition.contentCode, themeId: input.themeId, sessionId: input.sessionId, status: "active" },
      create: { channelId: channel.id, medium: definition.medium, contentCode: definition.contentCode, shortCode: definition.shortCode, themeId: input.themeId, sessionId: input.sessionId },
    }));
  }
  return { channel, links };
}

export function generateCustomShortCode(prefix = "nq") {
  return `${prefix}-${nanoid(8).toLowerCase()}`;
}
