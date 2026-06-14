import { after } from "next/server";
import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession } from "@/lib/auth/admin";
import { prisma } from "@/lib/db";
import { getLocalFileSize, localSourceFilePath } from "@/lib/media/local-storage";
import { processMediaAssetFaststart } from "@/lib/media/processing";

const completeUploadSchema = z.object({
  assetId: z.string().trim().min(1),
});

export async function POST(request: Request) {
  const admin = await getAdminSession();

  if (!admin) {
    return jsonError("请先登录后台", 401);
  }

  const body = completeUploadSchema.parse(await request.json());
  const asset = await prisma.mediaAsset.findUnique({ where: { id: body.assetId } });

  if (!asset) {
    return jsonError("媒体资源不存在", 404);
  }

  const sizeBytes = await getLocalFileSize(localSourceFilePath(asset.objectKey));

  if (!sizeBytes) {
    return jsonError("本机视频文件不存在或为空", 404);
  }

  const uploadedAsset = await prisma.mediaAsset.update({
    where: { id: asset.id },
    data: {
      sizeBytes: BigInt(sizeBytes),
      status: "uploaded",
      processingStatus: "uploaded",
      processingError: null,
      relayStatus: "pending",
      relayError: null,
    },
  });

  after(async () => {
    await processMediaAssetFaststart(uploadedAsset.id).catch((err) => {
      console.error("[media] local faststart failed", err instanceof Error ? err.message : err);
    });
  });

  return jsonOk({
    assetId: uploadedAsset.id,
    status: uploadedAsset.status,
    processingStatus: "queued",
  });
}
