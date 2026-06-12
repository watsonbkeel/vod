import { AdminShell } from "@/components/admin-shell";
import { requireAdminSession } from "@/lib/auth/admin";
import { prisma } from "@/lib/db";
import type { ParsedHomeworkQuestion } from "@/lib/homework/markdown";

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function asAnswers(value: unknown) {
  return Array.isArray(value) ? (value as Array<{ questionId: string; answer: string }>) : [];
}

function asQuestions(value: unknown) {
  return Array.isArray(value) ? (value as ParsedHomeworkQuestion[]) : [];
}

export default async function AdminProgressPage() {
  await requireAdminSession();

  const [progressRecords, homeworkSubmissions] = await Promise.all([
    prisma.lessonProgress.findMany({
      orderBy: { lastWatchedAt: "desc" },
      include: {
        user: { select: { phone: true } },
        course: { select: { title: true } },
        lesson: { select: { title: true } },
      },
      take: 200,
    }),
    prisma.lessonHomeworkSubmission.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        user: { select: { phone: true } },
        course: { select: { title: true } },
        lesson: { select: { title: true } },
        homework: { select: { title: true } },
      },
      take: 100,
    }),
  ]);

  const completedCount = progressRecords.filter((progress) => progress.completed).length;

  return (
    <AdminShell title="学习进度">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">进度记录</p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">{progressRecords.length}</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">已完成课时</p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">{completedCount}</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">作业提交</p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">{homeworkSubmissions.length}</p>
        </div>
      </div>

      <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-slate-500">查看学员观看到哪个课时、当前位置、是否完成以及最后学习时间。</p>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500">{progressRecords.length} 条记录</span>
        </div>
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-100">
          {progressRecords.length === 0 ? (
            <div className="bg-slate-50 p-8 text-center text-slate-500">暂无学习进度</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">用户</th>
                    <th className="px-4 py-3 font-medium">课程</th>
                    <th className="px-4 py-3 font-medium">课时</th>
                    <th className="px-4 py-3 font-medium">位置</th>
                    <th className="px-4 py-3 font-medium">状态</th>
                    <th className="px-4 py-3 font-medium">最后学习</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white text-slate-600">
                  {progressRecords.map((progress) => (
                    <tr key={progress.id}>
                      <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-950">{progress.user.phone}</td>
                      <td className="min-w-48 px-4 py-4">{progress.course.title}</td>
                      <td className="min-w-48 px-4 py-4">{progress.lesson.title}</td>
                      <td className="whitespace-nowrap px-4 py-4">{formatDuration(progress.positionSec)}</td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs ${progress.completed ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                          {progress.completed ? "已完成" : "学习中"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">{progress.lastWatchedAt.toLocaleString("zh-CN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-slate-500">查看学员提交的课后作业答案和学习心得，可用于后续家长推送或学生回顾。</p>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500">{homeworkSubmissions.length} 条提交</span>
        </div>
        <div className="mt-6 grid gap-4">
          {homeworkSubmissions.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 p-8 text-center text-slate-500">暂无作业提交</div>
          ) : (
            homeworkSubmissions.map((submission) => {
              const answers = asAnswers(submission.answers);
              const questions = asQuestions(submission.questionSnapshot);

              return (
                <article key={submission.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                  <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
                    <div>
                      <h3 className="font-semibold text-slate-950">{submission.homework.title}</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {submission.user.phone} · {submission.course.title} · {submission.lesson.title}
                      </p>
                    </div>
                    <span className="w-fit rounded-full bg-white px-3 py-1 text-xs text-slate-500 ring-1 ring-slate-200">
                      {submission.updatedAt.toLocaleString("zh-CN")}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-3">
                    {answers.map((answer) => {
                      const question = questions.find((item) => item.id === answer.questionId);

                      return (
                        <div key={answer.questionId} className="rounded-2xl bg-white p-4 text-sm ring-1 ring-slate-100">
                          <p className="font-medium text-slate-950">{question?.title ?? answer.questionId}</p>
                          <p className="mt-2 whitespace-pre-wrap leading-6 text-slate-600">{answer.answer || "未填写"}</p>
                        </div>
                      );
                    })}
                    <div className="rounded-2xl bg-white p-4 text-sm ring-1 ring-slate-100">
                      <p className="font-medium text-slate-950">学习心得与思考</p>
                      <p className="mt-2 whitespace-pre-wrap leading-6 text-slate-600">{submission.reflection}</p>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </AdminShell>
  );
}
