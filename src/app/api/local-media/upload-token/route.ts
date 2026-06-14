import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession } from "@/lib/auth/admin";
import { prisma } from "@/lib/db";
import { localSourceObjectKey } from "@/lib/media/local-storage";

const uploadRequestSchema = z.object({
  filename: z.string().trim().min(1).default("video.mp4"),
  displayFilename: z.string().trim().min(1).optional(),
  mimeType: z.string().trim().min(1).default("video/mp4"),
  sizeBytes: z.coerce.number().int().min(0).default(0),
});

export async function POST(request: Request) {
  const admin = await getAdminSession();

  if (!admin) {
    return jsonError("请先登录后台", 401);
  }

  const body = uploadRequestSchema.parse(await request.json().catch(() => ({})));
  const filename = body.displayFilename || body.filename;
  const bucket = "local";
  const region = "local";
  const objectKey = localSourceObjectKey(filename);
  const asset = await prisma.mediaAsset.create({
    data: {
      bucket,
      region,
      objectKey,
      filename,
      mimeType: body.mimeType,
      sizeBytes: BigInt(body.sizeBytes),
      status: "pending",
      processingStatus: "pending",
      relayStatus: "pending",
    },
  });

  return jsonOk({
    assetId: asset.id,
    bucket,
    region,
    objectKey,
    uploadMethod: "putObject",
    status: asset.status,
    upload: {
      mode: "local",
      method: "PUT",
      url: `/api/local-media/upload?assetId=${encodeURIComponent(asset.id)}`,
      headers: { "Content-Type": body.mimeType },
      expiresIn: 0,
    },
  });
}
