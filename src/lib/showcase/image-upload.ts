import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024;
const IMAGE_DIRECTORY = "assets/images/student-works/imports";

const imageTypes = {
  "image/png": { extension: "png", signature: [0x89, 0x50, 0x4e, 0x47] },
  "image/jpeg": { extension: "jpg", signature: [0xff, 0xd8, 0xff] },
  "image/webp": { extension: "webp", signature: [0x52, 0x49, 0x46, 0x46] },
} as const;

type ImageMimeType = keyof typeof imageTypes;

function isImageMimeType(value: string): value is ImageMimeType {
  return value in imageTypes;
}

function hasValidSignature(bytes: Uint8Array, mimeType: ImageMimeType) {
  const signature = imageTypes[mimeType].signature;

  if (!signature.every((byte, index) => bytes[index] === byte)) {
    return false;
  }

  return mimeType !== "image/webp" || [0x57, 0x45, 0x42, 0x50].every((byte, index) => bytes[index + 8] === byte);
}

function projectRoot() {
  const currentDirectory = process.cwd();
  const isStandaloneRuntime = path.basename(currentDirectory) === "standalone"
    && path.basename(path.dirname(currentDirectory)) === ".next";

  return isStandaloneRuntime ? path.resolve(currentDirectory, "..", "..") : currentDirectory;
}

export function showcaseImageDirectory() {
  return path.join(projectRoot(), "public", IMAGE_DIRECTORY);
}

export async function storeShowcaseImage(file: File) {
  if (!isImageMimeType(file.type)) {
    throw new Error("只支持 PNG、JPEG 或 WebP 图片");
  }

  if (file.size === 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error("图片大小必须在 1 字节到 8 MB 之间");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  if (!hasValidSignature(buffer, file.type)) {
    throw new Error("图片内容与文件类型不匹配");
  }

  const filename = `showcase-${Date.now()}-${randomUUID()}.${imageTypes[file.type].extension}`;
  const sourceDirectory = showcaseImageDirectory();
  const sourcePath = path.join(sourceDirectory, filename);

  await mkdir(sourceDirectory, { recursive: true });
  await writeFile(sourcePath, buffer, { flag: "wx" });

  return {
    assetPath: `/api/showcase-images/${filename}`,
    sizeBytes: buffer.length,
    mimeType: file.type,
  };
}
