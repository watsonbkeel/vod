import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import type { MediaAsset } from "@prisma/client";
import ffmpegStaticPath from "ffmpeg-static";
import ffprobeStatic from "ffprobe-static";
import { prisma } from "../db";
import { publishedMediaObjectPath } from "./local-playback";
import { ensureParentDir, localPublishedFilePath, localSourceFilePath } from "./local-storage";

const execFileAsync = promisify(execFile);

type ProcessMediaLogger = (message: string) => void;
type ProcessMediaOptions = {
  log?: ProcessMediaLogger;
};

type ProbeStream = {
  codec_type?: string;
  codec_name?: string;
  width?: number;
  height?: number;
  bit_rate?: string;
};

type ProbeOutput = {
  streams?: ProbeStream[];
  format?: {
    duration?: string;
    bit_rate?: string;
  };
};

export function processedMp4ObjectKey(assetId: string) {
  return `videos/processed/${assetId}/index.mp4`;
}

function parsePositiveInt(value: unknown) {
  const parsed = Number(value);

  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : null;
}

function getCommandPath(command: "ffmpeg" | "ffprobe") {
  if (command === "ffmpeg") {
    return process.env.FFMPEG_PATH || process.env.FFMPEG_BIN || ffmpegStaticPath || "ffmpeg";
  }

  return process.env.FFPROBE_PATH || process.env.FFPROBE_BIN || ffprobeStatic.path || "ffprobe";
}

async function ensureCommand(command: "ffmpeg" | "ffprobe") {
  const commandPath = getCommandPath(command);

  try {
    await execFileAsync(commandPath, ["-version"], { timeout: 10_000 });
    return commandPath;
  } catch {
    throw new Error(`无法执行 ${command}，请检查 ${commandPath} 是否存在且有执行权限`);
  }
}

function formatBytes(bytes: number) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${value.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

async function probeVideo(inputPath: string, ffprobePath: string) {
  const { stdout } = await execFileAsync(ffprobePath, ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", inputPath], {
    maxBuffer: 1024 * 1024 * 5,
  });
  const probe = JSON.parse(stdout) as ProbeOutput;
  const video = probe.streams?.find((stream) => stream.codec_type === "video");
  const audio = probe.streams?.find((stream) => stream.codec_type === "audio");

  return {
    durationSec: parsePositiveInt(probe.format?.duration),
    bitrate: parsePositiveInt(probe.format?.bit_rate ?? video?.bit_rate),
    videoCodec: video?.codec_name ?? null,
    audioCodec: audio?.codec_name ?? null,
    width: parsePositiveInt(video?.width),
    height: parsePositiveInt(video?.height),
  };
}

async function makeFaststartMp4(inputPath: string, outputPath: string, ffmpegPath: string) {
  await execFileAsync(ffmpegPath, ["-y", "-i", inputPath, "-c", "copy", "-movflags", "+faststart", outputPath], {
    maxBuffer: 1024 * 1024 * 10,
  });
}

export async function processMediaAssetFaststart(assetId: string, options: ProcessMediaOptions = {}) {
  const log = options.log;
  const asset = await prisma.mediaAsset.findUnique({ where: { id: assetId } });

  if (!asset) {
    throw new Error("媒体资源不存在");
  }

  if (asset.status !== "uploaded") {
    throw new Error("视频尚未上传完成，不能处理");
  }

  await prisma.mediaAsset.update({
    where: { id: asset.id },
    data: { processingStatus: "processing_mp4", processingError: null },
  });
  log?.(`开始处理媒体资源 ${asset.id}`);

  const workDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), `vod-media-${asset.id}-`));
  const inputPath = localSourceFilePath(asset.objectKey);
  const outputPath = path.join(workDir, "index.mp4");
  log?.(`临时目录 ${workDir}`);

  try {
    const ffmpegPath = await ensureCommand("ffmpeg");
    const ffprobePath = await ensureCommand("ffprobe");
    log?.(`使用 ffmpeg: ${ffmpegPath}`);
    log?.(`使用 ffprobe: ${ffprobePath}`);

    await fs.promises.access(inputPath, fs.constants.R_OK);
    log?.(`读取本机源视频：${formatBytes((await fs.promises.stat(inputPath)).size)}`);

    await prisma.mediaAsset.update({ where: { id: asset.id }, data: { processingStatus: "probing_source" } });
    const metadata = await probeVideo(inputPath, ffprobePath);
    log?.(`源视频信息：${metadata.videoCodec ?? "unknown"}/${metadata.audioCodec ?? "unknown"} ${metadata.width ?? "?"}x${metadata.height ?? "?"} ${metadata.durationSec ?? "?"}s`);

    await prisma.mediaAsset.update({ where: { id: asset.id }, data: { processingStatus: "generating_mp4" } });
    log?.("开始生成 faststart MP4");
    await makeFaststartMp4(inputPath, outputPath, ffmpegPath);
    log?.(`faststart MP4 已生成：${formatBytes((await fs.promises.stat(outputPath)).size)}`);

    const playMp4ObjectKey = processedMp4ObjectKey(asset.id);
    const publishedObjectPath = publishedMediaObjectPath(asset.id);
    const publishedPath = localPublishedFilePath(publishedObjectPath);
    await ensureParentDir(publishedPath);
    await fs.promises.copyFile(outputPath, publishedPath);
    await fs.promises.chmod(publishedPath, 0o644);
    const publishedSizeBytes = (await fs.promises.stat(publishedPath)).size;
    log?.(`优化视频已发布到本机：${publishedObjectPath}`);

    const updated = await prisma.mediaAsset.update({
      where: { id: asset.id },
      data: {
        playMp4ObjectKey,
        playMp4SizeBytes: BigInt(publishedSizeBytes),
        relayObjectPath: publishedObjectPath,
        relaySizeBytes: BigInt(publishedSizeBytes),
        relayStatus: "ready",
        relayError: null,
        relayReadyAt: new Date(),
        durationSec: metadata.durationSec,
        bitrate: metadata.bitrate,
        videoCodec: metadata.videoCodec,
        audioCodec: metadata.audioCodec,
        width: metadata.width,
        height: metadata.height,
        processingStatus: "mp4_ready",
        processingError: null,
        processedAt: new Date(),
      },
    });

    return updated;
  } catch (err) {
    const message = err instanceof Error ? err.message : "视频处理失败";

    await prisma.mediaAsset.update({
      where: { id: asset.id },
      data: { processingStatus: "failed", processingError: message, relayStatus: "failed", relayError: message },
    });

    throw err;
  } finally {
    await fs.promises.rm(workDir, { recursive: true, force: true });
  }
}

export function getProcessedMp4ObjectKey(asset: Pick<MediaAsset, "id" | "playMp4ObjectKey">) {
  return asset.playMp4ObjectKey ?? processedMp4ObjectKey(asset.id);
}
