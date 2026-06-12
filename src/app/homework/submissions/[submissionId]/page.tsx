import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HomeworkGradingStatus, HomeworkGradingSummary, parseHomeworkGradingResult } from "@/components/homework-grading-summary";
import { prisma } from "@/lib/db";
import type { ParsedHomeworkQuestion } from "@/lib/homework/markdown";
import { getSiteSettings } from "@/lib/site-settings";

type HomeworkAnswer = {
  questionId: string;
  answer: string;
};

function asAnswers(value: unknown) {
  return Array.isArray(value) ? (value as HomeworkAnswer[]) : [];
}

function asQuestions(value: unknown) {
  return Array.isArray(value) ? (value as ParsedHomeworkQuestion[]) : [];
}

async function getSubmission(submissionId: string) {
  return prisma.lessonHomeworkSubmission.findUnique({
    where: { id: submissionId },
    include: {
      course: { select: { title: true, slug: true } },
      lesson: { select: { title: true } },
      homework: { select: { title: true } },
    },
  });
}

export async function generateMetadata({ params }: { params: Promise<{ submissionId: string }> }): Promise<Metadata> {
  const { submissionId } = await params;
  const submission = await getSubmission(submissionId);

  if (!submission) {
    return { title: "作业提交" };
  }

  return {
    title: `${submission.homework.title}｜作业提交`,
    description: `${submission.course.title} ${submission.lesson.title} 的课后作业提交记录。`,
  };
}

export default async function HomeworkSubmissionPage({ params }: { params: Promise<{ submissionId: string }> }) {
  const { submissionId } = await params;
  const [settings, submission] = await Promise.all([getSiteSettings(), getSubmission(submissionId)]);

  if (!submission) {
    notFound();
  }

  const answers = asAnswers(submission.answers);
  const questions = asQuestions(submission.questionSnapshot);
  const gradingResult = parseHomeworkGradingResult(submission.gradingResult);
  const updatedAt = submission.updatedAt.toLocaleString("zh-CN");

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-2 font-semibold">
            <Image src={settings.global.logo} alt={settings.global.name} width={34} height={34} className="h-8 w-8 shrink-0 rounded-xl" />
            <span className="truncate">{settings.global.name}</span>
          </Link>
          <Link href={`/courses/${submission.course.slug}`} className="shrink-0 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">
            查看课程
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
          <p className="text-sm font-semibold text-cyan-700">课后作业提交</p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">{submission.homework.title}</h1>
          <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">课程</p>
              <p className="mt-1 font-medium text-slate-950">{submission.course.title}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">课时</p>
              <p className="mt-1 font-medium text-slate-950">{submission.lesson.title}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">更新时间</p>
              <p className="mt-1 font-medium text-slate-950">{updatedAt}</p>
            </div>
          </div>
        </section>

        <div className="mt-5">
          {gradingResult ? <HomeworkGradingSummary result={gradingResult} audience="parent" /> : <HomeworkGradingStatus status={submission.gradingStatus} />}
        </div>

        <section className="mt-5 grid gap-4">
          {questions.map((question) => {
            const isReflection = question.type === "reflection" || question.id === "reflection";
            const answer = isReflection ? submission.reflection : answers.find((item) => item.questionId === question.id)?.answer;

            return (
              <article key={question.id} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <h2 className="text-lg font-semibold text-slate-950">{question.title}</h2>
                  {question.minutes ? <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500">{question.minutes} 分钟</span> : null}
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-500">{question.prompt}</p>
                <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-slate-500">学生回答</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{answer || "未填写"}</p>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
}
