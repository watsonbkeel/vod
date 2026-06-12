import { prisma } from "@/lib/db";

export async function getAuthorizedLessonForUser(userId: string, lessonId: string) {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: { id: true, courseId: true, title: true },
  });

  if (!lesson) return null;

  const entitlement = await prisma.courseEntitlement.findFirst({
    where: {
      userId,
      courseId: lesson.courseId,
      status: "active",
      startsAt: { lte: new Date() },
      expiresAt: { gt: new Date() },
    },
    select: { id: true },
  });

  return entitlement ? lesson : null;
}
