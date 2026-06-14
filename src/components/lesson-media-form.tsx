"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

type UploadTokenResponse = {
  assetId: string;
  bucket: string;
  region: string;
  objectKey: string;
  status: string;
  upload: { mode: "local"; method: "PUT"; url: string; headers: Record<string, string>; expiresIn: number };
};

type BindMediaResponse = {
  lessonId: string;
  mediaAssetId: string;
  filename: string;
};

type CurrentMedia = {
  id: string;
  filename: string;
  objectKey: string;
  processingStatus: string;
  playMp4ObjectKey: string | null;
  processingError: string | null;
  relayStatus: string;
  relayObjectPath: string | null;
  relayError: string | null;
};

type ProcessFaststartResponse = {
  assetId: string;
  processingStatus: string;
  playMp4ObjectKey: string | null;
  relayStatus: string | null;
  relayObjectPath: string | null;
};

type UploadPhase = "creating" | "uploading" | "confirming" | "binding" | "processing" | "";

const phaseLabels: Record<Exclude<UploadPhase, "">, string> = {
  creating: "正在创建本机上传任务...",
  uploading: "正在上传视频到本机...",
  confirming: "正在确认视频文件...",
  binding: "正在绑定到课时...",
  processing: "正在生成 faststart MP4...",
};

function extensionFromFilename(filename: string) {
  const match = filename.match(/\.[a-z0-9]+$/i);

  return match?.[0] ?? ".mp4";
}

function cleanDisplayName(value: string) {
  return value.trim().replace(/[\\/:*?"<>|#%&{}$!`'@+=]/g, "-").replace(/\s+/g, "-").replace(/-+/g, "-");
}

function buildLessonVideoFilename(input: { courseTitle: string; lessonTitle: string; lessonSortOrder: number; originalFilename: string }) {
  const extension = extensionFromFilename(input.originalFilename);
  const baseName = `${input.courseTitle}-第${input.lessonSortOrder}课-${input.lessonTitle}`;

  return `${cleanDisplayName(baseName)}${extension.toLowerCase()}`;
}

export function LessonMediaForm({
  courseId,
  lessonId,
  courseTitle,
  lessonTitle,
  lessonSortOrder,
  currentMedia,
}: {
  courseId: string;
  lessonId: string;
  courseTitle: string;
  lessonTitle: string;
  lessonSortOrder: number;
  currentMedia?: CurrentMedia | null;
}) {
  const router = useRouter();
  const [asset, setAsset] = useState<UploadTokenResponse | null>(null);
  const [error, setError] = useState("");
  const [bound, setBound] = useState(false);
  const [phase, setPhase] = useState<UploadPhase>("");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const loading = phase !== "";
  const expectedFilename = buildLessonVideoFilename({ courseTitle, lessonTitle, lessonSortOrder, originalFilename: "video.mp4" });

  async function bindAsset(assetId: string) {
    if (!assetId) {
      throw new Error("请选择要绑定的视频");
    }

    setPhase("binding");
    const response = await fetch(`/api/admin/lessons/${lessonId}/media`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, mediaAssetId: assetId }),
    });
    const result = (await response.json()) as ApiResult<BindMediaResponse>;

    if (!response.ok || !result.ok) {
      throw new Error(result.ok ? "绑定视频失败" : result.error);
    }

    setBound(true);
    setMessage(`已绑定视频：${result.data.filename}`);
    router.refresh();
  }

  async function completeUpload(assetId: string) {
    const response = await fetch("/api/local-media/complete-upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assetId }),
    });
    const result = (await response.json()) as ApiResult<{ assetId: string; status: string }>;

    if (!response.ok || !result.ok) {
      throw new Error(result.ok ? "确认上传失败" : result.error);
    }
  }

  function uploadFile(upload: UploadTokenResponse["upload"], file: File) {
    return new Promise<void>((resolve, reject) => {
      if (!upload.url || upload.method !== "PUT") {
        reject(new Error("上传地址无效"));
        return;
      }

      const request = new XMLHttpRequest();
      request.open("PUT", upload.url);

      for (const [key, value] of Object.entries(upload.headers)) {
        request.setRequestHeader(key, value);
      }

      request.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          setUploadProgress(Math.max(1, Math.min(99, Math.round((event.loaded / event.total) * 100))));
        }
      };
      request.onload = () => {
        if (request.status >= 200 && request.status < 300) {
          setUploadProgress(100);
          resolve();
        } else {
          reject(new Error(`上传视频失败（${request.status}）`));
        }
      };
      request.onerror = () => reject(new Error("上传视频失败，请检查网络或服务器上传配置"));
      request.onabort = () => reject(new Error("上传已取消"));
      request.send(file);
    });
  }

  async function createUpload(file: File) {
    setError("");
    setMessage("");
    setAsset(null);
    setBound(false);
    setPhase("creating");
    setUploadProgress(0);

    const displayFilename = buildLessonVideoFilename({ courseTitle, lessonTitle, lessonSortOrder, originalFilename: file.name });

    try {
      const response = await fetch("/api/local-media/upload-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, displayFilename, mimeType: file.type || "video/mp4", sizeBytes: file.size }),
      });
      const result = (await response.json()) as ApiResult<UploadTokenResponse>;

      if (!response.ok || !result.ok) {
        throw new Error(result.ok ? "创建上传任务失败" : result.error);
      }

      setPhase("uploading");
      await uploadFile(result.data.upload, file);

      setPhase("confirming");
      await completeUpload(result.data.assetId);
      setAsset({ ...result.data, status: "uploaded" });
      await bindAsset(result.data.assetId);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "创建上传任务失败");
    } finally {
      setPhase("");
      setUploadProgress(null);
    }
  }

  async function bindUploadedAsset(formData: FormData) {
    setError("");
    setMessage("");

    try {
      await bindAsset(String(formData.get("mediaAssetId") ?? ""));
    } catch (err) {
      setError(err instanceof Error ? err.message : "绑定视频失败");
    } finally {
      setPhase("");
    }
  }

  async function processFaststartMp4() {
    if (!currentMedia?.id) return;

    setError("");
    setMessage("");
    setPhase("processing");

    try {
      const response = await fetch(`/api/admin/media-assets/${currentMedia.id}/process-faststart`, {
        method: "POST",
      });
      const result = (await response.json()) as ApiResult<ProcessFaststartResponse>;

      if (!response.ok || !result.ok) {
        throw new Error(result.ok ? "生成 faststart MP4 失败" : result.error);
      }

      setMessage(`faststart MP4 已发布：${result.data.relayObjectPath ?? result.data.playMp4ObjectKey ?? "本机播放目录"}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成 faststart MP4 失败");
    } finally {
      setPhase("");
    }
  }

  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-sm font-medium text-slate-700">本机视频上传</p>
      {currentMedia ? (
        <div className="mt-3 rounded-2xl bg-white p-3 text-xs leading-5 text-slate-500 ring-1 ring-slate-200">
          <p className="font-medium text-slate-700">当前绑定：{currentMedia.filename}</p>
          <p className="break-all">源文件：{currentMedia.objectKey}</p>
          <p>处理状态：{currentMedia.processingStatus}</p>
          {currentMedia.playMp4ObjectKey ? <p className="break-all text-emerald-700">优化播放记录：{currentMedia.playMp4ObjectKey}</p> : null}
          <p>本机发布状态：{currentMedia.relayStatus}</p>
          {currentMedia.relayObjectPath ? <p className="break-all text-emerald-700">本机播放文件：{currentMedia.relayObjectPath}</p> : null}
          {currentMedia.processingError ? <p className="break-all text-red-600">失败原因：{currentMedia.processingError}</p> : null}
          {currentMedia.relayError ? <p className="break-all text-red-600">本机发布失败：{currentMedia.relayError}</p> : null}
          <button
            type="button"
            disabled={loading}
            onClick={processFaststartMp4}
            className="mt-3 rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {currentMedia.playMp4ObjectKey ? "重新生成 faststart MP4" : "生成 faststart MP4"}
          </button>
        </div>
      ) : null}
      <div className="mt-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200">
        <p className="text-xs font-medium text-slate-500">上传视频并自动绑定</p>
        <p className="mt-2 text-xs text-slate-400">上传后会保存到本机源目录，并按当前课程和课时自动命名，例如：{expectedFilename}</p>
        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4,video/quicktime,video/webm"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void createUpload(file);
          }}
          disabled={loading}
          className="mt-3 w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-slate-950 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white disabled:cursor-not-allowed disabled:opacity-60"
        />
      </div>
      {phase ? (
        <div className="mt-3 rounded-2xl bg-white p-3 text-sm text-slate-600 ring-1 ring-slate-200" role="status" aria-live="polite">
          <div className="flex items-center justify-between gap-3">
            <span>{phaseLabels[phase]}</span>
            {uploadProgress !== null ? <span className="font-medium text-slate-900">{uploadProgress}%</span> : null}
          </div>
          {uploadProgress !== null ? (
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-cyan-600 transition-all" style={{ width: `${uploadProgress}%` }} />
            </div>
          ) : null}
          <p className="mt-2 text-xs text-slate-400">请保持页面打开，上传完成后会自动确认、绑定并开始生成优化播放文件。</p>
        </div>
      ) : null}
      {asset ? (
        <form action={bindUploadedAsset} className="mt-3 space-y-3">
          <input type="hidden" name="lessonId" value={lessonId} />
          <input type="hidden" name="mediaAssetId" value={asset.assetId} />
          <div className="rounded-xl bg-white p-3 text-xs leading-5 text-slate-500 ring-1 ring-slate-200">
            <p className="font-medium text-slate-700">{bound ? "视频已绑定到该课时" : "本机上传已确认"}</p>
            <p>存储：本机</p>
            <p>ObjectKey：{asset.objectKey}</p>
          </div>
          <button disabled={bound || loading} className="rounded-full bg-cyan-700 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-60">
            {bound ? "已绑定" : phase === "binding" ? "绑定中" : "绑定到该课时"}
          </button>
        </form>
      ) : null}
      {message ? <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p> : null}
      {error ? <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
