import crypto from "node:crypto";

const DEFAULT_LOCAL_PLAY_EXPIRES_SECONDS = 7200;

function getLocalMediaBaseUrl() {
  return (process.env.LOCAL_MEDIA_BASE_URL || "").replace(/\/+$/, "");
}

function getLocalMediaSigningSecret() {
  return process.env.LOCAL_MEDIA_SIGNING_SECRET?.trim() || "";
}

export function hasLocalMediaPlayback() {
  return Boolean(getLocalMediaBaseUrl() && getLocalMediaSigningSecret());
}

export function publishedMediaObjectPath(assetId: string) {
  return `videos/${assetId}/index.mp4`;
}

export function getLocalMediaPlayExpiresSeconds() {
  const value = Number(process.env.LOCAL_MEDIA_PLAY_EXPIRES_SECONDS ?? DEFAULT_LOCAL_PLAY_EXPIRES_SECONDS);

  return Number.isFinite(value) && value > 0 ? Math.floor(value) : DEFAULT_LOCAL_PLAY_EXPIRES_SECONDS;
}

export function getLocalMediaPlaybackUrl(input: { objectPath: string; expiresIn?: number; now?: Date }) {
  const baseUrl = getLocalMediaBaseUrl();
  const secret = getLocalMediaSigningSecret();

  if (!baseUrl || !secret) {
    return null;
  }

  const mediaPath = `/${input.objectPath.replace(/^\/+/, "")}`;
  const expires = Math.floor((input.now?.getTime() ?? Date.now()) / 1000) + (input.expiresIn ?? getLocalMediaPlayExpiresSeconds());
  const signature = crypto.createHash("md5").update(`${expires}${mediaPath} ${secret}`).digest("base64url");
  const url = new URL(mediaPath, baseUrl);

  url.searchParams.set("e", String(expires));
  url.searchParams.set("st", signature);

  return url.toString();
}
