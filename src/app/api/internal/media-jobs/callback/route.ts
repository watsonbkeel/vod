import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { applyMediaWorkerCallback } from "@/lib/media/relay-worker";

const callbackSchema = z.discriminatedUnion("status", [
  z.object({
    assetId: z.string().trim().min(1),
    status: z.literal("mp4_ready"),
    targetObjectKey: z.string().trim().min(1),
    sizeBytes: z.number().int().positive().optional(),
    durationSec: z.number().int().positive().nullable().optional(),
    videoCodec: z.string().nullable().optional(),
    audioCodec: z.string().nullable().optional(),
    width: z.number().int().positive().nullable().optional(),
    height: z.number().int().positive().nullable().optional(),
    bitrate: z.number().int().positive().nullable().optional(),
    relayObjectPath: z.string().trim().min(1).nullable().optional(),
    relaySizeBytes: z.number().int().positive().nullable().optional(),
  }),
  z.object({
    assetId: z.string().trim().min(1),
    status: z.literal("failed"),
    error: z.string().trim().max(500).optional(),
  }),
]);

function redactSensitive(value: string) {
  return value.replace(/https:\/\/[^\s'"]+\.myqcloud\.com\/[^\s'"]+/g, "<cos-signed-url>");
}

export async function POST(request: Request) {
  const token = process.env.MEDIA_CALLBACK_TOKEN?.trim();
  const authorization = request.headers.get("authorization") ?? "";

  if (!token || authorization !== `Bearer ${token}`) {
    return jsonError("Unauthorized", 401);
  }

  try {
    const payload = callbackSchema.parse(await request.json());
    const asset = await applyMediaWorkerCallback(payload);

    return jsonOk({
      assetId: asset.id,
      processingStatus: asset.processingStatus,
    });
  } catch (err) {
    console.error("[media] callback failed", err instanceof Error ? redactSensitive(err.message) : err);

    return jsonError("媒体任务回调处理失败", 400);
  }
}
