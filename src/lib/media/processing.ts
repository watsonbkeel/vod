import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";
import { pipeline } from "node:stream/promises";
import { promisify } from "node:util";
import type { MediaAsset } from "@prisma/client";
import ffmpegStaticPath from "ffmpeg-static";
import ffprobeStatic from "ffprobe-static";
import { getCosObjectUrl, getCosSignExpiresSeconds, uploadCosObject } from "../cos/client";
import { prisma } from "../db";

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

function createProgressLogger(log: ProcessMediaLogger | undefined, label: string) {
  let lastPercent = -1;

  return (progress: { loaded: number; total: number; percent?: number }) => {
    if (!log) return;

    const percent = progress.total > 0 ? Math.floor((progress.loaded / progress.total) * 100) : Math.floor((progress.percent ?? 0) * 100);
    if (percent < lastPercent + 5 && percent < 100) return;
    lastPercent = percent;
    log(`${label} ${Math.min(100, Math.max(0, percent))}% (${formatBytes(progress.loaded)} / ${formatBytes(progress.total)})`);
  };
}

async function downloadToFile(url: string, outputPath: string, log?: ProcessMediaLogger) {
  const response = await fetch(url);

  if (!response.ok || !response.body) {
    throw new Error(`下载 COS 原始视频失败（HTTP ${response.status}）`);
  }

  const total = Number(response.headers.get("content-length")) || 0;
  const progress = createProgressLogger(log, "下载源视频");
  let loaded = 0;
  const source = Readable.fromWeb(response.body as NodeReadableStream<Uint8Array>);

  source.on("data", (chunk: Buffer) => {
    loaded += chunk.length;
    progress({ loaded, total });
  });

  await pipeline(source, fs.createWriteStream(outputPath));
  progress({ loaded, total: total || loaded });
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
  const inputPath = path.join(workDir, "source.mp4");
  const outputPath = path.join(workDir, "index.mp4");
  log?.(`临时目录 ${workDir}`);

  try {
    const ffmpegPath = await ensureCommand("ffmpeg");
    const ffprobePath = await ensureCommand("ffprobe");
    log?.(`使用 ffmpeg: ${ffmpegPath}`);
    log?.(`使用 ffprobe: ${ffprobePath}`);

    const sourceUrl = getCosObjectUrl({
      bucket: asset.bucket,
      region: asset.region,
      objectKey: asset.objectKey,
      method: "GET",
      expiresIn: getCosSignExpiresSeconds(),
    });

    await prisma.mediaAsset.update({ where: { id: asset.id }, data: { processingStatus: "downloading_source" } });
    await downloadToFile(sourceUrl, inputPath, log);
    log?.(`源视频下载完成：${formatBytes((await fs.promises.stat(inputPath)).size)}`);

    await prisma.mediaAsset.update({ where: { id: asset.id }, data: { processingStatus: "probing_source" } });
    const metadata = await probeVideo(inputPath, ffprobePath);
    log?.(`源视频信息：${metadata.videoCodec ?? "unknown"}/${metadata.audioCodec ?? "unknown"} ${metadata.width ?? "?"}x${metadata.height ?? "?"} ${metadata.durationSec ?? "?"}s`);

    await prisma.mediaAsset.update({ where: { id: asset.id }, data: { processingStatus: "generating_mp4" } });
    log?.("开始生成 faststart MP4");
    await makeFaststartMp4(inputPath, outputPath, ffmpegPath);
    log?.(`faststart MP4 已生成：${formatBytes((await fs.promises.stat(outputPath)).size)}`);

    const playMp4ObjectKey = processedMp4ObjectKey(asset.id);
    const uploadProgress = createProgressLogger(log, "上传优化视频");

    await prisma.mediaAsset.update({ where: { id: asset.id }, data: { processingStatus: "uploading_mp4" } });
    const uploaded = await uploadCosObject({
      bucket: asset.bucket,
      region: asset.region,
      objectKey: playMp4ObjectKey,
      filePath: outputPath,
      contentType: "video/mp4",
      cacheControl: "public, max-age=604800",
      onProgress: uploadProgress,
    });
    log?.(`优化视频上传完成：${playMp4ObjectKey}`);

    const updated = await prisma.mediaAsset.update({
      where: { id: asset.id },
      data: {
        playMp4ObjectKey,
        playMp4SizeBytes: BigInt(uploaded.sizeBytes),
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
      data: { processingStatus: "failed", processingError: message },
    });

    throw err;
  } finally {
    await fs.promises.rm(workDir, { recursive: true, force: true });
  }
}

export function getProcessedMp4ObjectKey(asset: Pick<MediaAsset, "id" | "playMp4ObjectKey">) {
  return asset.playMp4ObjectKey ?? processedMp4ObjectKey(asset.id);
}
