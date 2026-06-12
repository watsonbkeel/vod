import fs from "node:fs";
import https from "node:https";
import COS from "cos-nodejs-sdk-v5";

type CosMethod = "GET" | "PUT";
type CosObjectLocation = { bucket: string; region: string; objectKey: string };
type CosUploadObjectInput = CosObjectLocation & {
  filePath: string;
  contentType: string;
  cacheControl?: string;
  onProgress?: (progress: { percent: number; loaded: number; total: number }) => void;
};
type CosListedObject = {
  objectKey: string;
  filename: string;
  sizeBytes: number;
  lastModified: string;
};
type CosVideoListPage = {
  videos: CosListedObject[];
  total: number;
  totalPages: number;
  page: number;
  pageSize: number;
  truncated: boolean;
};

const VIDEO_EXTENSION_MIME_TYPES: Record<string, string> = {
  ".mp4": "video/mp4",
  ".m4v": "video/mp4",
  ".mov": "video/quicktime",
  ".webm": "video/webm",
  ".m3u8": "application/vnd.apple.mpegurl",
};

const VIDEO_EXTENSIONS = new Set(Object.keys(VIDEO_EXTENSION_MIME_TYPES));
const DEFAULT_COS_SIGN_EXPIRES_SECONDS = 7200;

export function canUseMockMedia(nodeEnv = process.env.NODE_ENV) {
  return nodeEnv !== "production";
}

export function hasCosCredentials() {
  return Boolean(process.env.TENCENT_SECRET_ID && process.env.TENCENT_SECRET_KEY);
}

export function getCosClient() {
  return new COS({
    SecretId: process.env.TENCENT_SECRET_ID,
    SecretKey: process.env.TENCENT_SECRET_KEY,
    Protocol: "https:",
  });
}

export function getCosConfig() {
  const bucket = process.env.COS_BUCKET || "dev-vod-bucket";
  const region = process.env.COS_REGION || "ap-guangzhou";

  return { bucket, region };
}

export function buildObjectKey(filename: string) {
  const prefix = process.env.COS_UPLOAD_PREFIX ?? "videos/";
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "-");
  return `${prefix}${Date.now()}-${safeName}`;
}

export function buildReadableObjectKey(filename: string) {
  const prefix = getCosUploadPrefix();
  const safeName = filename.replace(/[\\/:*?"<>|#%&{}$!`'@+=]/g, "-").replace(/\s+/g, "-").replace(/-+/g, "-");
  return `${prefix}${Date.now()}-${safeName || "video.mp4"}`;
}

export function getCosUploadPrefix() {
  return process.env.COS_UPLOAD_PREFIX ?? "videos/";
}

export function getCosSignExpiresSeconds() {
  const value = Number(process.env.COS_SIGN_EXPIRES_SECONDS ?? DEFAULT_COS_SIGN_EXPIRES_SECONDS);

  return Number.isFinite(value) && value > 0 ? Math.floor(value) : DEFAULT_COS_SIGN_EXPIRES_SECONDS;
}

export function filenameFromObjectKey(objectKey: string) {
  const filename = objectKey.split("/").filter(Boolean).at(-1);
  return filename || objectKey;
}

export function guessVideoMimeType(filenameOrKey: string) {
  const lower = filenameOrKey.toLowerCase();
  const extension = Object.keys(VIDEO_EXTENSION_MIME_TYPES).find((item) => lower.endsWith(item));

  return extension ? VIDEO_EXTENSION_MIME_TYPES[extension] : "video/mp4";
}

export function isVideoObjectKey(objectKey: string) {
  const lower = objectKey.toLowerCase();
  return [...VIDEO_EXTENSIONS].some((extension) => lower.endsWith(extension));
}

export function parseCosObjectUrl(rawUrl: string, fallback = getCosConfig()): CosObjectLocation | null {
  let url: URL;

  try {
    url = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  const host = url.hostname;
  const pathKey = decodeURIComponent(url.pathname.replace(/^\/+/, ""));
  const virtualHostedMatch = host.match(/^(.+)-(\d+)\.cos\.([a-z0-9-]+)\.myqcloud\.com$/i);

  if (virtualHostedMatch) {
    return {
      bucket: `${virtualHostedMatch[1]}-${virtualHostedMatch[2]}`,
      region: virtualHostedMatch[3],
      objectKey: pathKey,
    };
  }

  const pathStyleMatch = host.match(/^cos\.([a-z0-9-]+)\.myqcloud\.com$/i);
  const [bucketFromPath, ...keyParts] = pathKey.split("/");

  if (pathStyleMatch && bucketFromPath && keyParts.length > 0) {
    return {
      bucket: bucketFromPath,
      region: pathStyleMatch[1],
      objectKey: keyParts.join("/"),
    };
  }

  if (host === `${fallback.bucket}.cos.${fallback.region}.myqcloud.com`) {
    return {
      bucket: fallback.bucket,
      region: fallback.region,
      objectKey: pathKey,
    };
  }

  return null;
}

export async function listCosVideoObjects(input: { bucket: string; region: string; prefix: string; page?: number; pageSize?: number; search?: string; scanLimit?: number }): Promise<CosVideoListPage> {
  const scanLimit = input.scanLimit ?? Number(process.env.COS_LIST_SCAN_LIMIT ?? 3000);
  const pageSize = Math.max(1, Math.min(input.pageSize ?? 20, 100));
  const page = Math.max(1, input.page ?? 1);
  const search = input.search?.trim().toLowerCase() ?? "";
  const allObjects: CosListedObject[] = [];
  let marker: string | undefined;
  let truncated = false;

  do {
    const result = await getCosClient().getBucket({
      Bucket: input.bucket,
      Region: input.region,
      Prefix: input.prefix,
      Marker: marker,
      MaxKeys: Math.min(1000, Math.max(1, scanLimit - allObjects.length)),
    });
    const contents = Array.isArray(result.Contents) ? result.Contents : [];

    for (const item of contents) {
      if (!item.Key || !isVideoObjectKey(item.Key)) continue;

      const filename = filenameFromObjectKey(item.Key);
      const searchable = `${filename}\n${item.Key}`.toLowerCase();

      if (search && !searchable.includes(search)) continue;

      allObjects.push({
        objectKey: item.Key,
        filename,
        sizeBytes: Number(item.Size) || 0,
        lastModified: item.LastModified,
      });
    }

    truncated = result.IsTruncated === "true";
    marker = result.NextMarker;
  } while (truncated && marker && allObjects.length < scanLimit);

  allObjects.sort((a, b) => {
    const timeDiff = new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime();
    return timeDiff || b.objectKey.localeCompare(a.objectKey);
  });

  const total = allObjects.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const normalizedPage = Math.min(page, totalPages);
  const start = (normalizedPage - 1) * pageSize;

  return {
    videos: allObjects.slice(start, start + pageSize),
    total,
    totalPages,
    page: normalizedPage,
    pageSize,
    truncated,
  };
}

export async function checkCosObject(input: CosObjectLocation) {
  try {
    await getCosClient().headObject({
      Bucket: input.bucket,
      Region: input.region,
      Key: input.objectKey,
    });

    return { ok: true as const };
  } catch (err) {
    const statusCode = typeof (err as { statusCode?: unknown }).statusCode === "number" ? (err as { statusCode: number }).statusCode : 502;

    return { ok: false as const, statusCode };
  }
}

export function getCosObjectUrl(input: CosObjectLocation & { method: CosMethod; expiresIn: number; responseContentDisposition?: string; responseContentType?: string }) {
  const query: Record<string, string> = {};

  if (input.responseContentDisposition) {
    query["response-content-disposition"] = input.responseContentDisposition;
  }

  if (input.responseContentType) {
    query["response-content-type"] = input.responseContentType;
  }

  return getCosClient().getObjectUrl({
    Bucket: input.bucket,
    Region: input.region,
    Key: input.objectKey,
    Method: input.method,
    Sign: true,
    Expires: input.expiresIn,
    Protocol: "https:",
    Query: Object.keys(query).length > 0 ? query : undefined,
  });
}

function putFileWithSignedUrl(input: { url: string; filePath: string; sizeBytes: number; contentType: string; cacheControl?: string; onProgress?: CosUploadObjectInput["onProgress"] }) {
  return new Promise<void>((resolve, reject) => {
    const url = new URL(input.url);
    const request = https.request(
      url,
      {
        method: "PUT",
        headers: {
          "Content-Type": input.contentType,
          "Content-Length": String(input.sizeBytes),
          ...(input.cacheControl ? { "Cache-Control": input.cacheControl } : {}),
        },
      },
      (response) => {
        response.resume();

        response.on("end", () => {
          if (response.statusCode && response.statusCode >= 200 && response.statusCode < 300) {
            resolve();
            return;
          }

          reject(new Error(`COS fallback 上传失败（HTTP ${response.statusCode ?? "unknown"}）`));
        });
      },
    );
    const body = fs.createReadStream(input.filePath);
    let loaded = 0;

    request.on("error", reject);
    body.on("error", reject);
    body.on("data", (chunk: Buffer | string) => {
      loaded += Buffer.isBuffer(chunk) ? chunk.length : Buffer.byteLength(chunk);
      input.onProgress?.({ percent: loaded / input.sizeBytes, loaded, total: input.sizeBytes });
    });
    body.pipe(request);
  });
}

export async function uploadCosObject(input: CosUploadObjectInput) {
  const stat = await fs.promises.stat(input.filePath);

  if (process.env.COS_UPLOAD_MODE === "signed-put") {
    await putFileWithSignedUrl({
      url: getCosObjectUrl({
        bucket: input.bucket,
        region: input.region,
        objectKey: input.objectKey,
        method: "PUT",
        expiresIn: getCosSignExpiresSeconds(),
      }),
      filePath: input.filePath,
      sizeBytes: stat.size,
      contentType: input.contentType,
      cacheControl: input.cacheControl,
      onProgress: input.onProgress,
    });

    return { sizeBytes: stat.size };
  }

  try {
    await getCosClient().uploadFile({
      Bucket: input.bucket,
      Region: input.region,
      Key: input.objectKey,
      FilePath: input.filePath,
      SliceSize: 8 * 1024 * 1024,
      ContentType: input.contentType,
      CacheControl: input.cacheControl,
      onProgress: input.onProgress
        ? (progress) => {
            input.onProgress?.({
              percent: typeof progress.percent === "number" ? progress.percent : 0,
              loaded: Number(progress.loaded) || 0,
              total: Number(progress.total) || stat.size,
            });
          }
        : undefined,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "";

    if (!message.toLowerCase().includes("network is too slow") || process.env.COS_SIGNED_PUT_FALLBACK !== "1") {
      throw err;
    }

    const uploadUrl = getCosObjectUrl({
      bucket: input.bucket,
      region: input.region,
      objectKey: input.objectKey,
      method: "PUT",
      expiresIn: getCosSignExpiresSeconds(),
    });
    await putFileWithSignedUrl({
      url: uploadUrl,
      filePath: input.filePath,
      sizeBytes: stat.size,
      contentType: input.contentType,
      cacheControl: input.cacheControl,
      onProgress: input.onProgress,
    });
  }

  return { sizeBytes: stat.size };
}
