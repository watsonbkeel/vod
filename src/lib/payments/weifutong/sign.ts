import crypto from "crypto";
import { getWeifutongKey } from "./config";

export async function signWeifutongPayload(payload: Record<string, string | number | undefined>, key?: string) {
  const signingKey = key ?? await getWeifutongKey();
  const query = Object.entries(payload)
    .filter(([, value]) => value !== undefined && value !== "")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, value]) => `${name}=${value}`)
    .join("&");

  return crypto.createHash("md5").update(`${query}&key=${signingKey}`, "utf8").digest("hex").toUpperCase();
}

export async function verifyWeifutongSignature(payload: Record<string, string>, key?: string) {
  const { sign, ...rest } = payload;
  if (!sign) return false;
  return (await signWeifutongPayload(rest, key)) === sign.toUpperCase();
}
