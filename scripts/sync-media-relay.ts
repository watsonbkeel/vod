import { loadEnvConfig } from "@next/env";
import { execFileSync } from "node:child_process";

loadEnvConfig(process.cwd());

function sshRemote(command: string) {
  execFileSync(
    "sshpass",
    [
      "-e",
      "ssh",
      "-o",
      "StrictHostKeyChecking=accept-new",
      "-o",
      "ConnectTimeout=10",
      process.env.MEDIA_RELAY_SSH_TARGET || "root@100.117.92.13",
      command,
    ],
    { stdio: "inherit" },
  );
}

async function main() {
  const { getCosObjectUrl, getCosSignExpiresSeconds } = await import("@/lib/cos/client");
  const { prisma } = await import("@/lib/db");
  const { relayObjectPath } = await import("@/lib/media/relay-playback");
  const assetIds = process.argv.slice(2);
  const assets = await prisma.mediaAsset.findMany({
    where: {
      ...(assetIds.length > 0 ? { id: { in: assetIds } } : {}),
      status: "uploaded",
      processingStatus: "mp4_ready",
      playMp4ObjectKey: { not: null },
    },
    orderBy: { updatedAt: "desc" },
  });

  if (assets.length === 0) {
    console.log("No processed media assets found.");
    return;
  }

  for (const asset of assets) {
    if (!asset.playMp4ObjectKey) continue;

    const objectPath = relayObjectPath(asset.id);
    const sourceUrl = getCosObjectUrl({
      bucket: asset.bucket,
      region: asset.region,
      objectKey: asset.playMp4ObjectKey,
      method: "GET",
      expiresIn: Math.max(getCosSignExpiresSeconds(), 7200),
    });
    const remotePath = `/var/www/vod-media/${objectPath}`;
    const remoteCommand = [
      "set -e",
      `mkdir -p ${JSON.stringify(remotePath.replace(/\/[^/]+$/, ""))}`,
      `curl -fL --retry 3 --retry-delay 2 --connect-timeout 20 --limit-rate ${process.env.MEDIA_RELAY_SYNC_LIMIT_RATE || "120M"} -o ${JSON.stringify(remotePath)} ${JSON.stringify(sourceUrl)}`,
      `chmod 644 ${JSON.stringify(remotePath)}`,
      `stat -c %s ${JSON.stringify(remotePath)}`,
    ].join("; ");

    console.log(`Syncing ${asset.id} -> ${objectPath}`);
    sshRemote(remoteCommand);

    const sizeBytes = BigInt(
      execFileSync(
        "sshpass",
        [
          "-e",
          "ssh",
          "-o",
          "StrictHostKeyChecking=accept-new",
          "-o",
          "ConnectTimeout=10",
          process.env.MEDIA_RELAY_SSH_TARGET || "root@100.117.92.13",
          `stat -c %s ${JSON.stringify(remotePath)}`,
        ],
        { encoding: "utf8" },
      ).trim(),
    );

    await prisma.mediaAsset.update({
      where: { id: asset.id },
      data: {
        relayObjectPath: objectPath,
        relaySizeBytes: sizeBytes,
        relayStatus: "ready",
        relayError: null,
        relayReadyAt: new Date(),
      },
    });
  }
  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error(err instanceof Error ? err.message : err);
  try {
    const { prisma } = await import("@/lib/db");
    await prisma.$disconnect();
  } catch {
    // Ignore disconnect errors after startup failures.
  }
  process.exitCode = 1;
});
