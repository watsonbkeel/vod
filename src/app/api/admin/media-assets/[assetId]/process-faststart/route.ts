import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession } from "@/lib/auth/admin";
import { hasCosCredentials } from "@/lib/cos/client";
import { dispatchMediaAssetFaststartToWorker } from "@/lib/media/relay-worker";

export async function POST(_request: Request, { params }: { params: Promise<{ assetId: string }> }) {
  const admin = await getAdminSession();

  if (!admin) {
    return jsonError("请先登录后台", 401);
  }

  if (!hasCosCredentials()) {
    return jsonError("COS 存储未配置，无法处理视频", 503);
  }

  const { assetId } = await params;

  try {
    const asset = await dispatchMediaAssetFaststartToWorker(assetId, { force: true });

    return jsonOk({
      assetId: asset.id,
      processingStatus: asset.processingStatus,
      playMp4ObjectKey: asset.playMp4ObjectKey,
      durationSec: asset.durationSec,
      videoCodec: asset.videoCodec,
      audioCodec: asset.audioCodec,
      width: asset.width,
      height: asset.height,
      bitrate: asset.bitrate,
      relayStatus: asset.relayStatus,
      relayObjectPath: asset.relayObjectPath,
    });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : "视频处理失败", 500);
  }
}
