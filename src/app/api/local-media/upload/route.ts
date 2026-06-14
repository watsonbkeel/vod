import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession } from "@/lib/auth/admin";
import { prisma } from "@/lib/db";
import { localSourceFilePath, writeRequestBodyToFile } from "@/lib/media/local-storage";

const uploadSchema = z.object({
  assetId: z.string().trim().min(1),
});

export async function PUT(request: Request) {
  const admin = await getAdminSession();

  if (!admin) {
    return jsonError("请先登录后台", 401);
  }

  const url = new URL(request.url);
  const { assetId } = uploadSchema.parse({ assetId: url.searchParams.get("assetId") ?? "" });
  const asset = await prisma.mediaAsset.findUnique({ where: { id: assetId } });

  if (!asset) {
    return jsonError("媒体资源不存在", 404);
  }

  if (asset.status !== "pending") {
    return jsonError("该媒体资源不能重复上传", 409);
  }

  const stat = await writeRequestBodyToFile(request.body, localSourceFilePath(asset.objectKey));

  await prisma.mediaAsset.update({
    where: { id: asset.id },
    data: {
      sizeBytes: BigInt(stat.size),
      status: "uploaded",
      processingStatus: "uploaded",
      processingError: null,
    },
  });

  return jsonOk({ assetId: asset.id, sizeBytes: stat.size });
}
