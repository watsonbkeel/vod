import { after } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { getUserId } from "@/lib/auth/user";
import { prisma } from "@/lib/db";
import { getAuthorizedLessonForUser } from "@/lib/homework/access";
import { scheduleHomeworkGrading } from "@/lib/homework/grading";

const answerSchema = z.object({
  questionId: z.string().trim().min(1),
  answer: z.string().trim().max(5000),
});

const submissionSchema = z.object({
  homeworkId: z.string().trim().min(1),
  answers: z.array(answerSchema).default([]),
  reflection: z.string().trim().min(1, "请填写学习心得与思考").max(5000),
});

function serializeHomework(homework: NonNullable<Awaited<ReturnType<typeof prisma.lessonHomework.findUnique>>>, submission?: {
  id: string;
  answers: unknown;
  reflection: string;
  gradingStatus: string;
  gradingResult: unknown;
  gradingError: string | null;
  gradedAt: Date | null;
  submittedAt: Date;
  updatedAt: Date;
} | null) {
  return {
    id: homework.id,
    title: homework.title,
    version: homework.version,
    questions: homework.questions,
    submission: submission
      ? {
          id: submission.id,
          answers: submission.answers,
          reflection: submission.reflection,
          gradingStatus: submission.gradingStatus,
          gradingResult: submission.gradingResult,
          gradingError: submission.gradingError,
          gradedAt: submission.gradedAt,
          submittedAt: submission.submittedAt,
          updatedAt: submission.updatedAt,
        }
      : null,
  };
}

function jsonClone(value: unknown) {
  return JSON.parse(JSON.stringify(value));
}

export async function GET(_request: Request, { params }: { params: Promise<{ lessonId: string }> }) {
  const userId = await getUserId();

  if (!userId) {
    return jsonError("请先登录后再查看作业", 401);
  }

  const { lessonId } = await params;
  const lesson = await getAuthorizedLessonForUser(userId, lessonId);

  if (!lesson) {
    return jsonError("你还没有该课时的有效学习权限", 403);
  }

  const homework = await prisma.lessonHomework.findUnique({
    where: { lessonId },
    include: { submissions: { where: { userId }, take: 1 } },
  });

  if (!homework || homework.status !== "published") {
    return jsonOk({ homework: null });
  }

  return jsonOk({ homework: serializeHomework(homework, homework.submissions[0]) });
}

export async function POST(request: Request, { params }: { params: Promise<{ lessonId: string }> }) {
  const userId = await getUserId();

  if (!userId) {
    return jsonError("请先登录后再提交作业", 401);
  }

  const { lessonId } = await params;
  const lesson = await getAuthorizedLessonForUser(userId, lessonId);

  if (!lesson) {
    return jsonError("你还没有该课时的有效学习权限", 403);
  }

  const body = submissionSchema.parse(await request.json());
  const homework = await prisma.lessonHomework.findUnique({ where: { id: body.homeworkId } });

  if (!homework || homework.lessonId !== lessonId || homework.status !== "published") {
    return jsonError("作业不存在或尚未发布", 404);
  }

  const submission = await prisma.lessonHomeworkSubmission.upsert({
    where: { homeworkId_userId: { homeworkId: homework.id, userId } },
    update: {
      answers: body.answers,
      reflection: body.reflection,
      questionSnapshot: jsonClone(homework.questions),
      homeworkVersion: homework.version,
      gradingStatus: "pending",
      gradingResult: Prisma.JsonNull,
      gradingError: null,
      gradedAt: null,
      submittedAt: new Date(),
    },
    create: {
      homeworkId: homework.id,
      userId,
      courseId: lesson.courseId,
      lessonId,
      answers: body.answers,
      reflection: body.reflection,
      questionSnapshot: jsonClone(homework.questions),
      homeworkVersion: homework.version,
      gradingStatus: "pending",
    },
  });

  after(async () => {
    await scheduleHomeworkGrading(submission.id).catch((err) => {
      console.error("[homework] grading failed", err instanceof Error ? err.message : err);
    });
  });

  return jsonOk({ homework: serializeHomework(homework, submission) });
}
