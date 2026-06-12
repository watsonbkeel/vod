import { loadEnvConfig } from "@next/env";
import COS from "cos-nodejs-sdk-v5";

loadEnvConfig(process.cwd());

const assetId = process.argv[2];

function encodeCosCopySource(bucket: string, region: string, objectKey: string) {
  const encodedKey = objectKey.split("/").map(encodeURIComponent).join("/");

  return `${bucket}.cos.${region}.myqcloud.com/${encodedKey}`;
}

async function main() {
  const { prisma } = await import("../src/lib/db");
  const cos = new COS({
    SecretId: process.env.TENCENT_SECRET_ID,
    SecretKey: process.env.TENCENT_SECRET_KEY,
    Protocol: "https:",
  });

  const assets = await prisma.mediaAsset.findMany({
    where: {
      status: "uploaded",
      ...(assetId ? { id: assetId } : {}),
    },
    select: { id: true, bucket: true, region: true, objectKey: true, mimeType: true },
    orderBy: { createdAt: "asc" },
  });

  try {
    for (const asset of assets) {
      const contentType = asset.mimeType || "video/mp4";

      console.log(`[${new Date().toISOString()}] 修复 COS 元数据 ${asset.id} ${asset.objectKey}`);
      await cos.putObjectCopy({
        Bucket: asset.bucket,
        Region: asset.region,
        Key: asset.objectKey,
        CopySource: encodeCosCopySource(asset.bucket, asset.region, asset.objectKey),
        MetadataDirective: "Replaced",
        ContentType: contentType,
        ContentDisposition: "inline",
        CacheControl: "private, max-age=3600",
      });
    }

    console.log(`完成：${assets.length} 个媒体对象`);
  } finally {
    await prisma.$disconnect();
  }
}

void main().catch((err) => {
  console.error(err instanceof Error ? err.stack || err.message : err);
  process.exitCode = 1;
});
