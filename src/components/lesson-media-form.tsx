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
  upload: { mode: string; method: string | null; url: string | null; headers: Record<string, string> | null; expiresIn: number };
};

type BindMediaResponse = {
  lessonId: string;
  mediaAssetId: string;
  filename: string;
  bucket?: string;
  region?: string;
  objectKey?: string;
};

type CosVideoItem = {
  objectKey: string;
  filename: string;
  sizeBytes: number;
  lastModified: string;
};

type CosVideosResponse = {
  bucket: string;
  region: string;
  prefix: string;
  search: string;
  videos: CosVideoItem[];
  total: number;
  totalPages: number;
  page: number;
  pageSize: number;
  truncated: boolean;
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

type UploadPhase = "creating" | "uploading" | "confirming" | "binding" | "listing" | "processing" | "";

const phaseLabels: Record<Exclude<UploadPhase, "">, string> = {
  creating: "正在创建上传任务...",
  uploading: "正在上传到 COS...",
  confirming: "正在确认 COS 视频对象...",
  binding: "正在绑定到课时...",
  listing: "正在读取 COS 文件列表...",
  processing: "正在生成 faststart MP4...",
};

function formatBytes(bytes: number) {
  if (!bytes) return "未知大小";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${value.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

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
  const [cosUrl, setCosUrl] = useState("");
  const [cosPrefix, setCosPrefix] = useState("videos/");
  const [cosSearch, setCosSearch] = useState("");
  const [cosPageInput, setCosPageInput] = useState("1");
  const [cosVideos, setCosVideos] = useState<CosVideoItem[]>([]);
  const [cosListMeta, setCosListMeta] = useState<{ bucket: string; region: string; prefix: string; total: number; totalPages: number; page: number; pageSize: number; truncated: boolean } | null>(null);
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
    const response = await fetch("/api/cos/complete-upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assetId }),
    });
    const result = (await response.json()) as ApiResult<{ assetId: string; status: string }>;

    if (!response.ok || !result.ok) {
      throw new Error(result.ok ? "确认上传失败" : result.error);
    }
  }

  function uploadToCos(upload: UploadTokenResponse["upload"], file: File) {
    return new Promise<void>((resolve, reject) => {
      if (!upload.url || upload.method !== "PUT") {
        reject(new Error("COS 上传地址无效"));
        return;
      }

      const request = new XMLHttpRequest();
      request.open("PUT", upload.url);

      for (const [key, value] of Object.entries(upload.headers ?? { "Content-Type": file.type || "video/mp4" })) {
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
          reject(new Error(`上传到 COS 失败（${request.status}）`));
        }
      };
      request.onerror = () => reject(new Error("上传到 COS 失败，请检查网络或 COS 跨域配置"));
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
      const response = await fetch("/api/cos/upload-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, displayFilename, mimeType: file.type || "video/mp4", sizeBytes: file.size }),
      });
      const result = (await response.json()) as ApiResult<UploadTokenResponse>;

      if (!response.ok || !result.ok) {
        throw new Error(result.ok ? "创建上传任务失败" : result.error);
      }

      if (result.data.upload.mode === "cos") {
        setPhase("uploading");
        await uploadToCos(result.data.upload, file);
      }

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

  async function bindCosMedia(input: { cosUrl?: string; objectKey?: string; originalFilename?: string; sizeBytes?: number }) {
    setError("");
    setMessage("");
    setBound(false);
    setPhase("binding");

    const filename = buildLessonVideoFilename({
      courseTitle,
      lessonTitle,
      lessonSortOrder,
      originalFilename: input.originalFilename || input.cosUrl || input.objectKey || "video.mp4",
    });

    try {
      const response = await fetch(`/api/admin/lessons/${lessonId}/media/cos-url`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, ...input, filename }),
      });
      const result = (await response.json()) as ApiResult<BindMediaResponse>;

      if (!response.ok || !result.ok) {
        throw new Error(result.ok ? "绑定 COS 视频失败" : result.error);
      }

      setBound(true);
      setMessage(`已绑定视频：${result.data.filename}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "绑定 COS 视频失败");
    } finally {
      setPhase("");
    }
  }

  async function bindCosUrl(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedUrl = cosUrl.trim();

    if (!trimmedUrl) {
      setError("请输入 COS 视频地址");
      return;
    }

    await bindCosMedia({ cosUrl: trimmedUrl, originalFilename: trimmedUrl });
  }

  async function loadCosVideos(page = 1) {
    setError("");
    setMessage("");
    setPhase("listing");

    try {
      const query = new URLSearchParams({
        prefix: cosPrefix.trim() || "videos/",
        search: cosSearch.trim(),
        page: String(page),
        pageSize: "20",
      });
      const response = await fetch(`/api/admin/cos/videos?${query.toString()}`);
      const result = (await response.json()) as ApiResult<CosVideosResponse>;

      if (!response.ok || !result.ok) {
        throw new Error(result.ok ? "读取 COS 视频列表失败" : result.error);
      }

      setCosVideos(result.data.videos);
      setCosListMeta({
        bucket: result.data.bucket,
        region: result.data.region,
        prefix: result.data.prefix,
        total: result.data.total,
        totalPages: result.data.totalPages,
        page: result.data.page,
        pageSize: result.data.pageSize,
        truncated: result.data.truncated,
      });
      setCosPrefix(result.data.prefix);
      setCosPageInput(String(result.data.page));
      if (result.data.videos.length === 0) {
        setMessage("当前条件没有找到 mp4/mov/webm/m3u8 视频文件");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "读取 COS 视频列表失败");
    } finally {
      setPhase("");
    }
  }

  function submitCosSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void loadCosVideos(1);
  }

  function jumpToCosPage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const page = Math.max(1, Number(cosPageInput) || 1);
    void loadCosVideos(page);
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

      setMessage(`faststart MP4 已生成：${result.data.playMp4ObjectKey}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成 faststart MP4 失败");
    } finally {
      setPhase("");
    }
  }

  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-sm font-medium text-slate-700">视频上传/绑定</p>
      {currentMedia ? (
        <div className="mt-3 rounded-2xl bg-white p-3 text-xs leading-5 text-slate-500 ring-1 ring-slate-200">
          <p className="font-medium text-slate-700">当前绑定：{currentMedia.filename}</p>
          <p className="break-all">源文件：{currentMedia.objectKey}</p>
          <p>处理状态：{currentMedia.processingStatus}</p>
          {currentMedia.playMp4ObjectKey ? <p className="break-all text-emerald-700">优化播放文件：{currentMedia.playMp4ObjectKey}</p> : null}
          <p>香港播放同步：{currentMedia.relayStatus}</p>
          {currentMedia.relayObjectPath ? <p className="break-all text-emerald-700">香港本地文件：{currentMedia.relayObjectPath}</p> : null}
          {currentMedia.processingError ? <p className="break-all text-red-600">失败原因：{currentMedia.processingError}</p> : null}
          {currentMedia.relayError ? <p className="break-all text-red-600">香港同步失败：{currentMedia.relayError}</p> : null}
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
        <p className="text-xs font-medium text-slate-500">方式一：上传本地视频并自动绑定</p>
        <p className="mt-2 text-xs text-slate-400">上传后会按当前课程和课时自动命名，例如：{expectedFilename}</p>
        <input ref={fileInputRef} type="file" accept="video/mp4,video/quicktime,video/webm,application/vnd.apple.mpegurl" onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void createUpload(file);
        }} disabled={loading} className="mt-3 w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-slate-950 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white disabled:cursor-not-allowed disabled:opacity-60" />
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
          <p className="mt-2 text-xs text-slate-400">请保持页面打开，上传完成后会自动确认并绑定到当前课时。</p>
        </div>
      ) : null}
      {asset ? (
        <form action={bindUploadedAsset} className="mt-3 space-y-3">
          <input type="hidden" name="lessonId" value={lessonId} />
          <input type="hidden" name="mediaAssetId" value={asset.assetId} />
          <div className="rounded-xl bg-white p-3 text-xs leading-5 text-slate-500 ring-1 ring-slate-200">
            <p className="font-medium text-slate-700">{bound ? "视频已绑定到该课时" : asset.upload.mode === "mock" ? "模拟上传已完成" : "COS 上传已确认"}</p>
            <p>Bucket：{asset.bucket}</p>
            <p>ObjectKey：{asset.objectKey}</p>
          </div>
          <button disabled={bound || loading} className="rounded-full bg-cyan-700 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-60">
            {bound ? "已绑定" : phase === "binding" ? "绑定中" : "绑定到该课时"}
          </button>
        </form>
      ) : null}
      <form onSubmit={bindCosUrl} className="mt-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200">
        <p className="text-xs font-medium text-slate-500">方式二：输入 COS 视频地址绑定</p>
        <input
          value={cosUrl}
          onChange={(event) => setCosUrl(event.target.value)}
          disabled={loading}
          placeholder="例如：https://edu-vod-1251741609.cos.ap-guangzhou.myqcloud.com/videos/lesson-1.mp4"
          className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-600 disabled:cursor-not-allowed disabled:bg-slate-100"
        />
        <p className="mt-2 text-xs text-slate-400">支持当前 COS Bucket 的对象 URL，提交前会先检查对象是否真实存在；绑定后的后台显示名会改为：{expectedFilename}</p>
        <button disabled={loading || !cosUrl.trim()} className="mt-3 rounded-full bg-cyan-700 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-60">
          {phase === "binding" ? "绑定中" : "绑定这个地址"}
        </button>
      </form>
      <div className="mt-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200">
        <p className="text-xs font-medium text-slate-500">方式三：选择 COS 文件夹内已有视频绑定</p>
        <form onSubmit={submitCosSearch} className="mt-3 grid gap-2 md:grid-cols-[1fr_1fr_auto]">
          <input
            value={cosPrefix}
            onChange={(event) => setCosPrefix(event.target.value)}
            disabled={loading}
            placeholder="COS 文件夹前缀，例如 videos/"
            className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-600 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
          <input
            value={cosSearch}
            onChange={(event) => setCosSearch(event.target.value)}
            disabled={loading}
            placeholder="搜索文件名或路径关键字"
            className="min-w-0 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-600 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
          <button disabled={loading} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-slate-950 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-60">
            {phase === "listing" ? "读取中" : "搜索/刷新"}
          </button>
        </form>
        {cosListMeta ? (
          <div className="mt-2 space-y-2 text-xs text-slate-400">
            <p>Bucket：{cosListMeta.bucket} · Region：{cosListMeta.region} · Prefix：{cosListMeta.prefix}</p>
            <p>
              共 {cosListMeta.total} 个视频 · 每页 {cosListMeta.pageSize} 个 · 第 {cosListMeta.page}/{cosListMeta.totalPages} 页
              {cosListMeta.truncated ? " · 文件较多，当前结果可能受扫描上限影响" : ""}
            </p>
          </div>
        ) : null}
        {cosVideos.length > 0 ? (
          <>
            <div className="mt-3 max-h-72 overflow-y-auto rounded-xl border border-slate-100">
              {cosVideos.map((video) => (
                <div key={video.objectKey} className="flex flex-col gap-3 border-b border-slate-100 p-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{video.filename}</p>
                    <p className="mt-1 break-all text-xs text-slate-400">{video.objectKey}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {formatBytes(video.sizeBytes)} · {video.lastModified ? new Date(video.lastModified).toLocaleString("zh-CN") : "未知时间"}
                    </p>
                    <p className="mt-1 text-xs text-cyan-700">绑定后显示名：{buildLessonVideoFilename({ courseTitle, lessonTitle, lessonSortOrder, originalFilename: video.filename })}</p>
                  </div>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => bindCosMedia({ objectKey: video.objectKey, originalFilename: video.filename, sizeBytes: video.sizeBytes })}
                    className="shrink-0 rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    绑定
                  </button>
                </div>
              ))}
            </div>
            {cosListMeta ? (
              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-2">
                  <button type="button" disabled={loading || cosListMeta.page <= 1} onClick={() => loadCosVideos(cosListMeta.page - 1)} className="rounded-full border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:border-slate-950 disabled:cursor-not-allowed disabled:opacity-50">
                    上一页
                  </button>
                  <button type="button" disabled={loading || cosListMeta.page >= cosListMeta.totalPages} onClick={() => loadCosVideos(cosListMeta.page + 1)} className="rounded-full border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:border-slate-950 disabled:cursor-not-allowed disabled:opacity-50">
                    下一页
                  </button>
                </div>
                <form onSubmit={jumpToCosPage} className="flex items-center gap-2 text-sm text-slate-500">
                  <span>跳至</span>
                  <input
                    value={cosPageInput}
                    onChange={(event) => setCosPageInput(event.target.value)}
                    disabled={loading}
                    inputMode="numeric"
                    className="w-20 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-600 disabled:bg-slate-100"
                  />
                  <span>页</span>
                  <button disabled={loading} className="rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60">
                    进入
                  </button>
                </form>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
      {message ? <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p> : null}
      {error ? <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
