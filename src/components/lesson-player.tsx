"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LessonHomeworkPanel } from "@/components/lesson-homework-panel";

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

type LessonItem = {
  id: string;
  title: string;
  sortOrder: number;
  positionSec: number;
  completed: boolean;
  homeworkStatus: "none" | "pending" | "submitted";
};

type PlayUrlResponse = {
  playUrl: string;
  proxyPlayUrl?: string;
  expiresIn: number;
  streamMode?: "redirect" | "proxy";
  fallbackStreamMode?: "redirect" | "proxy";
};

type PlayCandidate = {
  url: string;
  usingProxy: boolean;
};

const PRIMARY_PROBE_GRACE_MS = 1500;
const PRIMARY_PROBE_TIMEOUT_MS = 3000;
const FALLBACK_PROBE_TIMEOUT_MS = 3500;
const BUFFERING_SWITCH_MS = 5000;
const BUFFERING_WINDOW_MS = 30000;
const BUFFERING_MAX_EVENTS = 3;

function probeVideoMetadata(url: string, timeoutMs: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const video = document.createElement("video");
    let settled = false;
    const timeout = window.setTimeout(() => {
      finish(false);
    }, timeoutMs);

    function cleanup() {
      window.clearTimeout(timeout);
      video.removeAttribute("src");
      video.load();
      signal?.removeEventListener("abort", abort);
    }

    function finish(ok: boolean) {
      if (settled) return;
      settled = true;
      cleanup();

      if (ok) {
        resolve();
      } else {
        reject(new Error("视频线路探测超时"));
      }
    }

    function abort() {
      finish(false);
    }

    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;
    video.onloadedmetadata = () => finish(true);
    video.oncanplay = () => finish(true);
    video.onerror = () => finish(false);
    signal?.addEventListener("abort", abort, { once: true });
    video.src = url;
    video.load();
  });
}

async function choosePlayableUrl(primaryUrl: string, fallbackUrl?: string): Promise<PlayCandidate> {
  if (!fallbackUrl || fallbackUrl === primaryUrl) {
    return { url: primaryUrl, usingProxy: false };
  }

  const fallback = fallbackUrl;
  const primaryController = new AbortController();
  const fallbackController = new AbortController();
  const primaryProbe = probeVideoMetadata(primaryUrl, PRIMARY_PROBE_TIMEOUT_MS, primaryController.signal)
    .then(() => ({ url: primaryUrl, usingProxy: false }))
    .catch(() => null);
  let fallbackReady: PlayCandidate | null = null;
  let fallbackStarted = false;

  function startFallbackProbe() {
    if (fallbackStarted) return;
    fallbackStarted = true;
    void probeVideoMetadata(fallback, FALLBACK_PROBE_TIMEOUT_MS, fallbackController.signal)
      .then(() => {
        fallbackReady = { url: fallback, usingProxy: true };
      })
      .catch(() => {
        fallbackReady = null;
      });
  }

  const fallbackStartTimer = window.setTimeout(startFallbackProbe, PRIMARY_PROBE_GRACE_MS);
  let primaryReady: PlayCandidate | null = null;

  try {
    await new Promise<void>((resolve) => {
      const primaryTimer = window.setTimeout(resolve, PRIMARY_PROBE_TIMEOUT_MS);

      void primaryProbe.then((result) => {
        if (!result) return;
        primaryReady = result;
        window.clearTimeout(primaryTimer);
        resolve();
      });
    });

    if (primaryReady) {
      fallbackController.abort();
      return primaryReady;
    }

    startFallbackProbe();

    if (fallbackReady) {
      primaryController.abort();
      return fallbackReady;
    }

    return { url: primaryUrl, usingProxy: false };
  } finally {
    window.clearTimeout(fallbackStartTimer);
  }
}

export function LessonPlayer({ courseTitle, lessons }: { courseTitle: string; lessons: LessonItem[] }) {
  const [selectedLessonId, setSelectedLessonId] = useState(lessons[0]?.id ?? "");
  const [playUrl, setPlayUrl] = useState("");
  const [proxyPlayUrl, setProxyPlayUrl] = useState("");
  const [usingProxy, setUsingProxy] = useState(false);
  const [fallbackStreamMode, setFallbackStreamMode] = useState<PlayUrlResponse["fallbackStreamMode"]>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const resumePositionRef = useRef(0);
  const bufferingStartedAtRef = useRef<number | null>(null);
  const bufferingEventsRef = useRef<number[]>([]);

  const selectedLesson = useMemo(() => lessons.find((lesson) => lesson.id === selectedLessonId), [lessons, selectedLessonId]);
  const [progressByLesson, setProgressByLesson] = useState<Record<string, { positionSec: number; completed: boolean }>>(() => Object.fromEntries(lessons.map((lesson) => [lesson.id, { positionSec: lesson.positionSec, completed: lesson.completed }])));
  const [homeworkStatusByLesson, setHomeworkStatusByLesson] = useState<Record<string, LessonItem["homeworkStatus"]>>(() => Object.fromEntries(lessons.map((lesson) => [lesson.id, lesson.homeworkStatus])));
  const currentProgress = progressByLesson[selectedLessonId] ?? { positionSec: 0, completed: false };

  useEffect(() => {
    if (!selectedLessonId) return;

    async function loadPlayUrl() {
      setError("");
      setPlayUrl("");
      setProxyPlayUrl("");
      setUsingProxy(false);
      setFallbackStreamMode(undefined);
      setVideoReady(false);
      setLoading(true);
      resumePositionRef.current = 0;
      bufferingStartedAtRef.current = null;
      bufferingEventsRef.current = [];

      try {
        const response = await fetch("/api/lessons/play-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lessonId: selectedLessonId }),
        });
        const result = (await response.json()) as ApiResult<PlayUrlResponse>;

        if (!response.ok || !result.ok) {
          throw new Error(result.ok ? "获取播放地址失败" : result.error);
        }

        setProxyPlayUrl(result.data.proxyPlayUrl ?? "");
        setFallbackStreamMode(result.data.fallbackStreamMode);
        const selected = await choosePlayableUrl(result.data.playUrl, result.data.proxyPlayUrl);
        setPlayUrl(selected.url);
        setUsingProxy(selected.url === result.data.proxyPlayUrl || result.data.streamMode === "proxy");
      } catch (err) {
        setError(err instanceof Error ? err.message : "获取播放地址失败");
      } finally {
        setLoading(false);
      }
    }

    void loadPlayUrl();
  }, [selectedLessonId]);

  function switchToProxy(video: HTMLVideoElement, reason: string) {
    if (!proxyPlayUrl || usingProxy) return;

    resumePositionRef.current = Number.isFinite(video.currentTime) ? video.currentTime : currentProgress.positionSec;
    setUsingProxy(true);
    setPlayUrl(proxyPlayUrl);
    setVideoReady(false);
    setError(reason);
  }

  function maybeSwitchToProxyForBuffering(video: HTMLVideoElement) {
    if (fallbackStreamMode !== "proxy" || usingProxy || !proxyPlayUrl) return;

    const now = Date.now();
    bufferingStartedAtRef.current ??= now;
    bufferingEventsRef.current = [...bufferingEventsRef.current.filter((time) => now - time <= BUFFERING_WINDOW_MS), now];

    window.setTimeout(() => {
      if (!bufferingStartedAtRef.current || usingProxy) return;

      const stalledForMs = Date.now() - bufferingStartedAtRef.current;
      const recentEvents = bufferingEventsRef.current.filter((time) => Date.now() - time <= BUFFERING_WINDOW_MS);

      if (stalledForMs >= BUFFERING_SWITCH_MS || recentEvents.length >= BUFFERING_MAX_EVENTS) {
        switchToProxy(video, "服务器线路持续缓冲，已切换到备用 COS 线路。");
      }
    }, BUFFERING_SWITCH_MS);
  }

  async function saveProgress(nextPositionSec: number, nextCompleted = currentProgress.completed) {
    if (!selectedLessonId) return;

    setProgressByLesson((current) => ({
      ...current,
      [selectedLessonId]: { positionSec: nextPositionSec, completed: nextCompleted },
    }));

    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId: selectedLessonId, positionSec: nextPositionSec, completed: nextCompleted }),
    });
  }

  return (
    <section className="mx-auto grid max-w-7xl gap-5 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
      <div className="min-w-0">
        <div className="overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-white/10 sm:rounded-3xl">
          <div className="flex aspect-video items-center justify-center bg-slate-900 text-slate-400">
            {loading ? (
              "正在获取播放地址..."
            ) : playUrl ? (
              <div className="relative h-full w-full">
                {!videoReady ? <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-900 text-sm text-slate-300">正在加载视频流...</div> : null}
                <video key={playUrl} src={playUrl} controls controlsList="nodownload" preload="auto" playsInline className="h-full w-full" onCanPlay={() => {
                  setVideoReady(true);
                  bufferingStartedAtRef.current = null;
                  if (usingProxy) setError("");
                }} onLoadedMetadata={(event) => {
                  setVideoReady(true);
                  bufferingStartedAtRef.current = null;
                  const resumePosition = resumePositionRef.current || currentProgress.positionSec;

                  if (resumePosition > 0 && Number.isFinite(event.currentTarget.duration) && resumePosition < event.currentTarget.duration) {
                    event.currentTarget.currentTime = resumePosition;
                    resumePositionRef.current = 0;
                  }
                }} onError={(event) => {
                  const video = event.currentTarget;

                  if (proxyPlayUrl && !usingProxy) {
                    switchToProxy(video, "直连视频加载不稳定，已切换到兼容播放线路。");
                    return;
                  }

                  setVideoReady(false);
                  setError("视频加载失败，请刷新重试或联系管理员检查视频文件/COS 访问权限。");
                }} onStalled={(event) => {
                  maybeSwitchToProxyForBuffering(event.currentTarget);
                }} onWaiting={(event) => {
                  maybeSwitchToProxyForBuffering(event.currentTarget);
                }} onPlaying={() => {
                  bufferingStartedAtRef.current = null;
                }} onTimeUpdate={(event) => {
                  const nextPosition = Math.floor(event.currentTarget.currentTime);
                  if (nextPosition > 0 && nextPosition % 15 === 0 && nextPosition !== currentProgress.positionSec) void saveProgress(nextPosition);
                }} onEnded={(event) => void saveProgress(Math.floor(event.currentTarget.duration || currentProgress.positionSec), true)} />
              </div>
            ) : selectedLesson ? (
              error || "正在准备播放..."
            ) : (
              error || "暂无可播放课时"
            )}
          </div>
          <div className="border-t border-white/10 p-5 sm:p-6">
            <p className="text-sm text-cyan-300">{selectedLesson ? `第 ${selectedLesson.sortOrder} 课` : "暂无课时"}</p>
            <h1 className="mt-2 text-xl font-semibold sm:text-2xl">{selectedLesson?.title ?? courseTitle}</h1>
            <p className="mt-3 text-sm leading-6 text-slate-300">当前进度：{currentProgress.positionSec}s · {currentProgress.completed ? "已完成" : "学习中"}</p>
            {error ? <p className="mt-3 rounded-2xl bg-red-500/10 p-4 text-sm text-red-200">{error}</p> : null}
          </div>
        </div>
        {selectedLessonId ? (
          <LessonHomeworkPanel
            lessonId={selectedLessonId}
            lessonCompleted={currentProgress.completed}
            onSubmitted={() => {
              setHomeworkStatusByLesson((current) => ({ ...current, [selectedLessonId]: "submitted" }));
            }}
          />
        ) : null}
      </div>
      <aside className="rounded-2xl bg-white p-4 text-slate-950 shadow-xl sm:rounded-3xl sm:p-5">
        <h2 className="text-lg font-semibold">课时目录</h2>
        <div className="mt-4 space-y-2">
          {lessons.length === 0 ? (
            <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">暂无可播放课时</p>
          ) : (
            lessons.map((lesson, index) => {
              const progress = progressByLesson[lesson.id] ?? { positionSec: lesson.positionSec, completed: lesson.completed };
              const homeworkStatus = homeworkStatusByLesson[lesson.id] ?? lesson.homeworkStatus;
              return (
                <button key={lesson.id} onClick={() => setSelectedLessonId(lesson.id)} className={`flex w-full items-start gap-3 rounded-2xl p-3 text-left text-sm ${lesson.id === selectedLessonId ? "bg-slate-950 text-white" : "hover:bg-slate-50"}`}>
                  <span className={`flex h-8 w-8 items-center justify-center rounded-full font-medium ${lesson.id === selectedLessonId ? "bg-white/10 text-white" : "bg-slate-100 text-slate-600"}`}>{index + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{lesson.title}</span>
                    <span className={`mt-1 block text-xs ${lesson.id === selectedLessonId ? "text-slate-300" : "text-slate-400"}`}>
                      {progress.completed ? "已完成" : progress.positionSec > 0 ? `已学 ${progress.positionSec}s` : "未学习"}
                    </span>
                  </span>
                  {homeworkStatus !== "none" ? (
                    <span className={`shrink-0 rounded-full px-2 py-1 text-[11px] ring-1 ${lesson.id === selectedLessonId ? "bg-white/10 text-slate-200 ring-white/10" : homeworkStatus === "submitted" ? "bg-emerald-50 text-emerald-700 ring-emerald-100" : "bg-amber-50 text-amber-700 ring-amber-100"}`}>
                      {homeworkStatus === "submitted" ? "已交" : "待交"}
                    </span>
                  ) : null}
                </button>
              );
            })
          )}
        </div>
      </aside>
    </section>
  );
}
