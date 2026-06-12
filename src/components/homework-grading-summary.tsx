type HomeworkGradingIssue = {
  questionId: string;
  questionTitle: string;
  studentAnswerSummary: string;
  feedback: string;
  suggestedImprovement: string;
  referenceDirection: string;
};

export type HomeworkGradingResult = {
  overallLevel: "excellent" | "good" | "needs_improvement" | "incomplete";
  score: number;
  summaryForStudent: string;
  summaryForParent: string;
  strengths: string[];
  issues: HomeworkGradingIssue[];
  nextSteps: string[];
  needsTeacherReview: boolean;
};

export function parseHomeworkGradingResult(value: unknown): HomeworkGradingResult | null {
  if (!value || typeof value !== "object") return null;

  const result = value as Partial<HomeworkGradingResult>;

  if (typeof result.summaryForStudent !== "string" || typeof result.summaryForParent !== "string") return null;

  return {
    overallLevel: result.overallLevel || "needs_improvement",
    score: typeof result.score === "number" ? result.score : 0,
    summaryForStudent: result.summaryForStudent,
    summaryForParent: result.summaryForParent,
    strengths: Array.isArray(result.strengths) ? result.strengths.filter((item): item is string => typeof item === "string") : [],
    issues: Array.isArray(result.issues) ? (result.issues as HomeworkGradingIssue[]) : [],
    nextSteps: Array.isArray(result.nextSteps) ? result.nextSteps.filter((item): item is string => typeof item === "string") : [],
    needsTeacherReview: Boolean(result.needsTeacherReview),
  };
}

function levelLabel(level: HomeworkGradingResult["overallLevel"]) {
  const labels = {
    excellent: "完成得很出色",
    good: "整体完成不错",
    needs_improvement: "还可以继续补充",
    incomplete: "需要再完善一下",
  };

  return labels[level];
}

export function HomeworkGradingSummary({ result, audience = "student" }: { result: HomeworkGradingResult; audience?: "student" | "parent" }) {
  const summary = audience === "parent" ? result.summaryForParent : result.summaryForStudent;

  return (
    <section className="rounded-3xl bg-emerald-50 p-5 text-slate-950 ring-1 ring-emerald-100 sm:p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <p className="text-sm font-semibold text-emerald-700">AI 助教反馈</p>
          <h2 className="mt-2 text-xl font-semibold">{levelLabel(result.overallLevel)}</h2>
        </div>
        <span className="w-fit rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">{result.score} 分</span>
      </div>
      <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{summary}</p>

      {result.strengths.length > 0 ? (
        <div className="mt-5">
          <p className="text-sm font-semibold text-slate-950">做得好的地方</p>
          <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-700">
            {result.strengths.map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {audience === "student" && result.issues.length > 0 ? (
        <div className="mt-5 grid gap-3">
          <p className="text-sm font-semibold text-slate-950">可以再补充的地方</p>
          {result.issues.map((issue) => (
            <article key={`${issue.questionId}-${issue.questionTitle}`} className="rounded-2xl bg-white p-4 ring-1 ring-emerald-100">
              <p className="font-semibold text-slate-950">{issue.questionTitle}</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">{issue.feedback}</p>
              <p className="mt-2 text-sm leading-6 text-slate-700">建议：{issue.suggestedImprovement}</p>
              <p className="mt-2 text-sm leading-6 text-slate-700">参考方向：{issue.referenceDirection}</p>
            </article>
          ))}
        </div>
      ) : null}

      {result.nextSteps.length > 0 ? (
        <div className="mt-5">
          <p className="text-sm font-semibold text-slate-950">下一步建议</p>
          <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-700">
            {result.nextSteps.map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

export function HomeworkGradingStatus({ status }: { status?: string | null }) {
  if (status === "grading" || status === "pending") {
    return <div className="rounded-2xl bg-cyan-50 p-4 text-sm text-cyan-800 ring-1 ring-cyan-100">AI 助教正在批改，稍后会生成温和具体的学习反馈。</div>;
  }

  if (status === "failed") {
    return <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-100">AI 助教反馈稍后更新，不影响作业提交记录。</div>;
  }

  return null;
}

