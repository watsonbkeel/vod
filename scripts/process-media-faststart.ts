import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const assetId = process.argv[2];

if (!assetId) {
  console.error("Usage: npx tsx scripts/process-media-faststart.ts <mediaAssetId>");
  process.exit(1);
}

async function main() {
  const { processMediaAssetFaststart } = await import("../src/lib/media/processing");
  const { prisma } = await import("../src/lib/db");
  const log = (message: string) => console.log(`[${new Date().toISOString()}] ${message}`);

  try {
    const asset = await processMediaAssetFaststart(assetId, { log });

    console.log(JSON.stringify({
      assetId: asset.id,
      processingStatus: asset.processingStatus,
      playMp4ObjectKey: asset.playMp4ObjectKey,
      durationSec: asset.durationSec,
      videoCodec: asset.videoCodec,
      audioCodec: asset.audioCodec,
      width: asset.width,
      height: asset.height,
      bitrate: asset.bitrate,
    }, null, 2));
  } catch (err) {
    console.error(err instanceof Error ? err.stack || err.message : err);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void main();
