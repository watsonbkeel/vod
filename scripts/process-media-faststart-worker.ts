import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const assetId = process.argv[2];

if (!assetId) {
  console.error("Usage: npx tsx scripts/process-media-faststart-worker.ts <mediaAssetId>");
  process.exit(1);
}

async function main() {
  const { dispatchMediaAssetFaststartToWorker } = await import("../src/lib/media/relay-worker");
  const { prisma } = await import("../src/lib/db");
  const log = (message: string) => console.log(`[${new Date().toISOString()}] ${message}`);

  try {
    const asset = await dispatchMediaAssetFaststartToWorker(assetId, { force: true, log });

    console.log(
      JSON.stringify(
        {
          assetId: asset.id,
          processingStatus: asset.processingStatus,
          playMp4ObjectKey: asset.playMp4ObjectKey,
        },
        null,
        2,
      ),
    );
  } catch (err) {
    console.error(err instanceof Error ? err.stack || err.message : err);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void main();

