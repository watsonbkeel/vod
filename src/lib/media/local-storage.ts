import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";
import { pipeline } from "node:stream/promises";

const DEFAULT_MEDIA_ROOT = "/var/www/vod-media";
const DEFAULT_SOURCE_ROOT = "/var/lib/vod-media-source";

export function isLocalMediaMode() {
  return process.env.MEDIA_STORAGE_MODE === "local";
}

export function getLocalMediaRoot() {
  return process.env.LOCAL_MEDIA_ROOT || DEFAULT_MEDIA_ROOT;
}

export function getLocalMediaSourceRoot() {
  return process.env.LOCAL_MEDIA_SOURCE_ROOT || DEFAULT_SOURCE_ROOT;
}

export function assertSafeRelativePath(value: string) {
  const normalized = value.replace(/^\/+/, "");

  if (!normalized || normalized.includes("\0") || normalized.split("/").includes("..")) {
    throw new Error("非法媒体文件路径");
  }

  return normalized;
}

export function localSourceObjectKey(filename: string) {
  const safeName = filename.replace(/[\\/:*?"<>|#%&{}$!`'@+=]/g, "-").replace(/\s+/g, "-").replace(/-+/g, "-") || "video.mp4";

  return `source/${Date.now()}-${safeName}`;
}

export function localSourceFilePath(objectKey: string) {
  return path.resolve(getLocalMediaSourceRoot(), assertSafeRelativePath(objectKey));
}

export function localPublishedFilePath(objectPath: string) {
  return path.resolve(getLocalMediaRoot(), assertSafeRelativePath(objectPath));
}

export async function ensureParentDir(filePath: string) {
  await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
}

export async function writeRequestBodyToFile(body: ReadableStream<Uint8Array> | null, filePath: string) {
  if (!body) {
    throw new Error("上传请求没有文件内容");
  }

  await ensureParentDir(filePath);
  await pipeline(Readable.fromWeb(body as NodeReadableStream<Uint8Array>), fs.createWriteStream(filePath));
  await fs.promises.chmod(filePath, 0o640);

  return fs.promises.stat(filePath);
}

export async function getLocalFileSize(filePath: string) {
  try {
    return (await fs.promises.stat(filePath)).size;
  } catch {
    return null;
  }
}
