import type { MediaAsset } from "@prisma/client";
import { getCosClient, getCosObjectUrl, getCosSignExpiresSeconds } from "@/lib/cos/client";
import { prisma } from "@/lib/db";
import { getAppOrigin } from "@/lib/urls";
import { relayObjectPath } from "./relay-playback";
import { processedMp4ObjectKey } from "./processing";

type DispatchOptions = {
  callbackUrl?: string;
  force?: boolean;
  log?: (message: string) => void;
};

type CallbackSuccessPayload = {
  assetId: string;
  status: "mp4_ready";
  targetObjectKey: string;
  sizeBytes?: number;
  durationSec?: number | null;
  videoCodec?: string | null;
  audioCodec?: string | null;
  width?: number | null;
  height?: number | null;
  bitrate?: number | null;
  relayObjectPath?: string | null;
  relaySizeBytes?: number | null;
};

type CallbackFailurePayload = {
  assetId: string;
  status: "failed";
  error?: string;
};

export type MediaWorkerCallbackPayload = CallbackSuccessPayload | CallbackFailurePayload;

const ACTIVE_STATUSES = new Set(["queued", "processing_mp4", "relay_processing_mp4", "verifying_mp4", "mp4_ready"]);

function requiredEnv(name: string) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`${name} 未配置`);
  }

  return value;
}

function getWorkerUrl() {
  return requiredEnv("MEDIA_WORKER_URL").replace(/\/+$/, "");
}

function getCallbackUrl(callbackUrl?: string) {
  if (callbackUrl) return callbackUrl;
  if (process.env.MEDIA_CALLBACK_URL?.trim()) return process.env.MEDIA_CALLBACK_URL.trim();
  if (process.env.APP_URL?.trim()) return new URL("/api/internal/media-jobs/callback", getAppOrigin(new Request(process.env.APP_URL))).toString();

  throw new Error("MEDIA_CALLBACK_URL 或 APP_URL 未配置");
}

function getSignExpiresSeconds() {
  const value = Number(process.env.MEDIA_WORKER_SIGN_EXPIRES_SECONDS ?? getCosSignExpiresSeconds());

  return Number.isFinite(value) && value > 0 ? Math.floor(value) : getCosSignExpiresSeconds();
}

function redactSensitive(value: string) {
  return value
    .replace(/https:\/\/[^\s'"]+\.myqcloud\.com\/[^\s'"]+/g, "<cos-signed-url>")
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/g, "Bearer <redacted>");
}

async function readError(response: Response) {
  const text = await response.text().catch(() => "");

  return redactSensitive(text).slice(0, 500);
}

export async function dispatchMediaAssetFaststartToWorker(assetId: string, options: DispatchOptions = {}) {
  const asset = await prisma.mediaAsset.findUnique({ where: { id: assetId } });

  if (!asset) {
    throw new Error("媒体资源不存在");
  }

  if (asset.status !== "uploaded") {
    throw new Error("视频尚未上传完成，不能处理");
  }

  if (!options.force && ACTIVE_STATUSES.has(asset.processingStatus)) {
    return asset;
  }

  const targetObjectKey = processedMp4ObjectKey(asset.id);
  const targetRelayObjectPath = relayObjectPath(asset.id);
  const sourceGetUrl = getCosObjectUrl({
    bucket: asset.bucket,
    region: asset.region,
    objectKey: asset.objectKey,
    method: "GET",
    expiresIn: getSignExpiresSeconds(),
  });
  const targetPutUrl = getCosObjectUrl({
    bucket: asset.bucket,
    region: asset.region,
    objectKey: targetObjectKey,
    method: "PUT",
    expiresIn: getSignExpiresSeconds(),
  });

  await prisma.mediaAsset.update({
    where: { id: asset.id },
    data: { processingStatus: "queued", processingError: null, relayStatus: "queued", relayError: null },
  });

  try {
    const response = await fetch(`${getWorkerUrl()}/jobs/faststart`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${requiredEnv("MEDIA_WORKER_TOKEN")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        assetId: asset.id,
        sourceObjectKey: asset.objectKey,
        targetObjectKey,
        relayObjectPath: targetRelayObjectPath,
        sourceGetUrl,
        targetPutUrl,
        callbackUrl: getCallbackUrl(options.callbackUrl),
        callbackToken: requiredEnv("MEDIA_CALLBACK_TOKEN"),
      }),
    });

    if (!response.ok) {
      throw new Error(`worker 派发失败（HTTP ${response.status}）：${await readError(response)}`);
    }

    options.log?.(`媒体任务已派发到 worker：${asset.id}`);

    return prisma.mediaAsset.findUniqueOrThrow({ where: { id: asset.id } });
  } catch (err) {
    const message = err instanceof Error ? redactSensitive(err.message) : "worker 派发失败";

    await prisma.mediaAsset.update({
      where: { id: asset.id },
      data: { processingStatus: "failed", processingError: message },
    });

    throw new Error(message);
  }
}

export async function scheduleMediaAssetFaststartOnWorker(asset: Pick<MediaAsset, "id" | "status" | "processingStatus">, options: DispatchOptions = {}) {
  if (asset.status !== "uploaded") return;
  if (!options.force && ACTIVE_STATUSES.has(asset.processingStatus)) return;

  await dispatchMediaAssetFaststartToWorker(asset.id, options);
}

export async function applyMediaWorkerCallback(payload: MediaWorkerCallbackPayload) {
  const asset = await prisma.mediaAsset.findUnique({ where: { id: payload.assetId } });

  if (!asset) {
    throw new Error("媒体资源不存在");
  }

  if (payload.status === "failed") {
    return prisma.mediaAsset.update({
      where: { id: asset.id },
      data: {
        processingStatus: "failed",
        processingError: redactSensitive(payload.error || "worker 处理失败").slice(0, 500),
        relayStatus: "failed",
        relayError: redactSensitive(payload.error || "worker 处理失败").slice(0, 500),
      },
    });
  }

  const expectedObjectKey = processedMp4ObjectKey(asset.id);

  if (payload.targetObjectKey !== expectedObjectKey) {
    throw new Error("回调目标对象不匹配");
  }

  const object = await getCosClient().headObject({
    Bucket: asset.bucket,
    Region: asset.region,
    Key: expectedObjectKey,
  });
  const sizeBytes = Number(object.headers?.["content-length"] ?? payload.sizeBytes ?? 0);

  return prisma.mediaAsset.update({
    where: { id: asset.id },
    data: {
      playMp4ObjectKey: expectedObjectKey,
      playMp4SizeBytes: BigInt(sizeBytes),
      relayObjectPath: payload.relayObjectPath ?? relayObjectPath(asset.id),
      relaySizeBytes: BigInt(payload.relaySizeBytes ?? payload.sizeBytes ?? sizeBytes),
      relayStatus: "ready",
      relayError: null,
      relayReadyAt: new Date(),
      durationSec: payload.durationSec ?? null,
      bitrate: payload.bitrate ?? null,
      videoCodec: payload.videoCodec ?? null,
      audioCodec: payload.audioCodec ?? null,
      width: payload.width ?? null,
      height: payload.height ?? null,
      processingStatus: "mp4_ready",
      processingError: null,
      processedAt: new Date(),
    },
  });
}
