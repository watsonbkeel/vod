import crypto from "node:crypto";

const DEFAULT_RELAY_PLAY_EXPIRES_SECONDS = 7200;

function getRelayBaseUrl() {
  return (process.env.MEDIA_RELAY_BASE_URL || "").replace(/\/+$/, "");
}

function getRelaySecret() {
  return process.env.MEDIA_RELAY_SECRET?.trim() || "";
}

export function hasMediaRelayPlayback() {
  return Boolean(getRelayBaseUrl() && getRelaySecret());
}

export function relayObjectPath(assetId: string) {
  return `videos/${assetId}/index.mp4`;
}

export function getRelayPlayExpiresSeconds() {
  const value = Number(process.env.MEDIA_RELAY_PLAY_EXPIRES_SECONDS ?? DEFAULT_RELAY_PLAY_EXPIRES_SECONDS);

  return Number.isFinite(value) && value > 0 ? Math.floor(value) : DEFAULT_RELAY_PLAY_EXPIRES_SECONDS;
}

export function getRelayPlaybackUrl(input: { objectPath: string; expiresIn?: number; now?: Date }) {
  const baseUrl = getRelayBaseUrl();
  const secret = getRelaySecret();

  if (!baseUrl || !secret) {
    return null;
  }

  const path = `/${input.objectPath.replace(/^\/+/, "")}`;
  const expires = Math.floor((input.now?.getTime() ?? Date.now()) / 1000) + (input.expiresIn ?? getRelayPlayExpiresSeconds());
  const signature = crypto.createHash("md5").update(`${expires}${path} ${secret}`).digest("base64url");
  const url = new URL(path, baseUrl);

  url.searchParams.set("e", String(expires));
  url.searchParams.set("st", signature);

  return url.toString();
}
