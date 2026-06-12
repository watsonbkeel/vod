"use client";

import { useEffect, useMemo, useState } from "react";
import { HomeworkGradingStatus, HomeworkGradingSummary, parseHomeworkGradingResult } from "@/components/homework-grading-summary";
import type { ParsedHomeworkQuestion } from "@/lib/homework/markdown";

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

type HomeworkSubmission = {
  id: string;
  answers: Array<{ questionId: string; answer: string }>;
  reflection: string;
  gradingStatus: string;
  gradingResult: unknown;
  gradingError: string | null;
  gradedAt: string | null;
  submittedAt: string;
  updatedAt: string;
};

type HomeworkPayload = {
  homework: {
    id: string;
    title: string;
    version: number;
    questions: ParsedHomeworkQuestion[];
    submission: HomeworkSubmission | null;
  } | null;
};

function answerValue(answers: Record<string, string>, id: string) {
  return answers[id] ?? "";
}

export function LessonHomeworkPanel({ lessonId, lessonCompleted, onSubmitted }: { lessonId: string; lessonCompleted: boolean; onSubmitted?: () => void }) {
  const [homework, setHomework] = useState<HomeworkPayload["homework"]>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [reflection, setReflection] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [feedbackExpanded, setFeedbackExpanded] = useState(false);
  const [showSubmissionPreview, setShowSubmissionPreview] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [copyFeedback, setCopyFeedback] = useState("");
  const submitted = Boolean(homework?.submission);
  const gradingResult = parseHomeworkGradingResult(homework?.submission?.gradingResult);
  const answerEntries = useMemo(() => Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer })), [answers]);
  const status = submitted ? "submitted" : lessonCompleted ? "ready" : "locked";
  const statusMeta = {
    submitted: {
      label: "已提交",
      description: "作业已保存，可展开查看或继续修改。",
      className: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    },
    ready: {
      label: "待完成",
      description: "视频已完成，展开后填写并提交本课作业。",
      className: "bg-amber-50 text-amber-700 ring-amber-100",
    },
    locked: {
      label: "看完视频后解锁",
      description: "先完成本课视频，再回来填写课后作业。",
      className: "bg-slate-100 text-slate-500 ring-slate-200",
    },
  }[status];

  useEffect(() => {
    if (!lessonId) return;

    async function loadHomework(options: { collapse?: boolean } = {}) {
      setError("");
      setLoading(true);
      if (options.collapse !== false) {
        setExpanded(false);
        setFeedbackExpanded(false);
      }

      try {
        const response = await fetch(`/api/lessons/${lessonId}/homework`);
        const result = (await response.json()) as ApiResult<HomeworkPayload>;

        if (!response.ok || !result.ok) {
          throw new Error(result.ok ? "获取作业失败" : result.error);
        }

        const nextHomework = result.data.homework;
        setHomework(nextHomework);
        setReflection(nextHomework?.submission?.reflection ?? "");
        setAnswers(Object.fromEntries((nextHomework?.submission?.answers ?? []).map((answer) => [answer.questionId, answer.answer])));
      } catch (err) {
        setError(err instanceof Error ? err.message : "获取作业失败");
      } finally {
        setLoading(false);
      }
    }

    void loadHomework();
  }, [lessonId]);

  useEffect(() => {
    const gradingStatus = homework?.submission?.gradingStatus;

    if (gradingStatus !== "pending" && gradingStatus !== "grading") return;

    const timer = window.setInterval(async () => {
      try {
        const response = await fetch(`/api/lessons/${lessonId}/homework`);
        const result = (await response.json()) as ApiResult<HomeworkPayload>;

        if (!response.ok || !result.ok) return;

        const nextHomework = result.data.homework;
        setHomework(nextHomework);

        if (nextHomework?.submission) {
          setReflection(nextHomework.submission.reflection ?? "");
          setAnswers(Object.fromEntries((nextHomework.submission.answers ?? []).map((answer) => [answer.questionId, answer.answer])));
        }
      } catch {
        // Polling is best-effort; the normal error state is reserved for user actions.
      }
    }, 5000);

    return () => window.clearInterval(timer);
  }, [homework?.submission?.gradingStatus, lessonId]);

  async function submitHomework(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!homework) return;

    setError("");
    setSaving(true);

    try {
      const response = await fetch(`/api/lessons/${lessonId}/homework`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ homeworkId: homework.id, answers: answerEntries, reflection }),
      });
      const result = (await response.json()) as ApiResult<HomeworkPayload>;

      if (!response.ok || !result.ok) {
        throw new Error(result.ok ? "提交作业失败" : result.error);
      }

      setHomework(result.data.homework);
      setFeedbackExpanded(false);
      const submissionId = result.data.homework?.submission?.id;
      if (submissionId) {
        setShareUrl(`${window.location.origin}/homework/submissions/${submissionId}`);
        setShowSubmissionPreview(true);
        setCopyFeedback("");
        onSubmitted?.();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "提交作业失败");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="mt-5 rounded-2xl bg-white/5 p-5 text-sm text-slate-300 ring-1 ring-white/10">正在加载课后作业...</div>;
  }

  if (!homework) {
    return <div className="mt-5 rounded-2xl bg-white/5 p-5 text-sm text-slate-400 ring-1 ring-white/10">本课暂未发布课后作业。</div>;
  }

  const submittedAt = homework.submission?.updatedAt ? new Date(homework.submission.updatedAt).toLocaleString("zh-CN") : "";

  async function copyShareUrl() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyFeedback("链接已复制");
    } catch {
      setCopyFeedback("请手动复制上方链接");
    }
  }

  function closeSubmissionPreview() {
    setShowSubmissionPreview(false);
    setExpanded(false);
    setCopyFeedback("");
  }

  return (
    <section className="mt-5 rounded-2xl bg-white p-5 text-slate-950 shadow-xl sm:rounded-3xl sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <p className="text-sm font-medium text-cyan-700">课后作业</p>
          <h2 className="mt-2 text-xl font-semibold">{homework.title}</h2>
          <p className="mt-2 text-sm text-slate-500">{statusMeta.description}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className={`w-fit rounded-full px-3 py-1 text-xs font-medium ring-1 ${statusMeta.className}`}>
            {statusMeta.label}
          </span>
          <button
            type="button"
            onClick={() => {
              setExpanded((current) => !current);
              setFeedbackExpanded(false);
            }}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-slate-950 hover:text-slate-950"
            aria-expanded={expanded}
          >
            {expanded ? "收起" : submitted ? "查看作业" : "展开作业"}
          </button>
          {submitted ? (
            <button
              type="button"
              onClick={() => {
                setFeedbackExpanded((current) => !current);
                setExpanded(false);
              }}
              className={`rounded-full px-4 py-2 text-sm font-medium ring-1 ${
                feedbackExpanded
                  ? "bg-cyan-700 text-white ring-cyan-700 hover:bg-cyan-800"
                  : "bg-cyan-50 text-cyan-800 ring-cyan-100 hover:bg-cyan-100"
              }`}
              aria-expanded={feedbackExpanded}
            >
              作业反馈
            </button>
          ) : null}
        </div>
      </div>

      {expanded ? <form onSubmit={submitHomework} className="mt-5 space-y-5">
        {homework.questions.map((question) => {
          const isReflection = question.type === "reflection" || question.id === "reflection";

          return (
            <div key={question.id} className="rounded-2xl bg-slate-50 p-4">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                <div>
                  <h3 className="font-semibold text-slate-950">{question.title}</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{question.prompt}</p>
                </div>
                {question.minutes ? <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs text-slate-500 ring-1 ring-slate-200">{question.minutes} 分钟</span> : null}
              </div>
              {isReflection ? (
                <textarea
                  value={reflection}
                  onChange={(event) => setReflection(event.target.value)}
                  disabled={!lessonCompleted}
                  rows={5}
                  className="mt-4 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-cyan-600 disabled:cursor-not-allowed disabled:bg-slate-100"
                  placeholder={question.minWords || question.maxWords ? `建议 ${question.minWords ?? 0}-${question.maxWords ?? ""} 字` : "写下你的学习心得和思考"}
                  required={lessonCompleted && question.required}
                />
              ) : (
                <textarea
                  value={answerValue(answers, question.id)}
                  onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))}
                  disabled={!lessonCompleted}
                  rows={question.type === "short_text" ? 3 : 5}
                  className="mt-4 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-cyan-600 disabled:cursor-not-allowed disabled:bg-slate-100"
                  placeholder="在这里填写你的答案"
                  required={lessonCompleted && question.required}
                />
              )}
            </div>
          );
        })}

        <button disabled={!lessonCompleted || saving} className="w-full rounded-full bg-slate-950 px-6 py-3 font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50">
          {saving ? "正在提交..." : submitted ? "保存修改" : "提交作业"}
        </button>
        {error ? <p className="rounded-2xl bg-red-50 p-4 text-sm text-red-600">{error}</p> : null}
      </form> : null}

      {submitted && feedbackExpanded ? (
        <div className="mt-5">
          {gradingResult ? <HomeworkGradingSummary result={gradingResult} /> : <HomeworkGradingStatus status={homework.submission?.gradingStatus} />}
        </div>
      ) : null}

      {showSubmissionPreview && homework.submission ? (
        <div
          className="fixed inset-0 z-50 flex items-end bg-slate-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="作业提交成功"
          onClick={closeSubmissionPreview}
        >
          <div
            className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:mx-auto sm:max-w-3xl sm:rounded-3xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeSubmissionPreview}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-lg font-semibold leading-none text-slate-500 hover:bg-slate-200 hover:text-slate-950"
              aria-label="关闭作业提交预览"
            >
              X
            </button>
            <div className="flex flex-col justify-between gap-4 pr-10 sm:flex-row sm:items-start">
              <div>
                <p className="text-sm font-semibold text-emerald-700">作业已提交</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">{homework.title}</h2>
                <p className="mt-2 text-sm text-slate-500">下面是本次提交内容预览，可通过专属链接分享给家长查看。</p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">专属链接</p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input value={shareUrl} readOnly className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none" />
                <button type="button" onClick={copyShareUrl} className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">
                  复制链接
                </button>
                <a href={shareUrl} target="_blank" rel="noreferrer" className="rounded-xl border border-slate-300 px-4 py-2 text-center text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950">
                  打开页面
                </a>
              </div>
              {copyFeedback ? <p className="mt-2 text-xs text-emerald-700">{copyFeedback}</p> : null}
              {submittedAt ? <p className="mt-2 text-xs text-slate-500">提交时间：{submittedAt}</p> : null}
            </div>

            <div className="mt-5 grid gap-4">
              {homework.questions.map((question) => {
                const isReflection = question.type === "reflection" || question.id === "reflection";
                const answer = isReflection ? homework.submission?.reflection : homework.submission?.answers.find((item) => item.questionId === question.id)?.answer;

                return (
                  <div key={question.id} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                    <p className="font-semibold text-slate-950">{question.title}</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-500">{question.prompt}</p>
                    <div className="mt-3 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                      <p className="text-xs font-medium text-slate-500">学生回答</p>
                      <p className="mt-2 whitespace-pre-wrap">{answer || "未填写"}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
