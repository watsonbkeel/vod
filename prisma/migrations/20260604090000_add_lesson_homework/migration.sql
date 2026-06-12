CREATE TABLE "LessonHomework" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "rawMarkdown" TEXT NOT NULL,
    "questions" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LessonHomework_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "LessonHomeworkSubmission" (
    "id" TEXT NOT NULL,
    "homeworkId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "reflection" TEXT NOT NULL,
    "questionSnapshot" JSONB NOT NULL,
    "homeworkVersion" INTEGER NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LessonHomeworkSubmission_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LessonHomework_lessonId_key" ON "LessonHomework"("lessonId");
CREATE INDEX "LessonHomework_status_idx" ON "LessonHomework"("status");
CREATE INDEX "LessonHomework_updatedAt_idx" ON "LessonHomework"("updatedAt");
CREATE UNIQUE INDEX "LessonHomeworkSubmission_homeworkId_userId_key" ON "LessonHomeworkSubmission"("homeworkId", "userId");
CREATE INDEX "LessonHomeworkSubmission_userId_updatedAt_idx" ON "LessonHomeworkSubmission"("userId", "updatedAt");
CREATE INDEX "LessonHomeworkSubmission_courseId_idx" ON "LessonHomeworkSubmission"("courseId");
CREATE INDEX "LessonHomeworkSubmission_lessonId_idx" ON "LessonHomeworkSubmission"("lessonId");

ALTER TABLE "LessonHomework" ADD CONSTRAINT "LessonHomework_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonHomeworkSubmission" ADD CONSTRAINT "LessonHomeworkSubmission_homeworkId_fkey" FOREIGN KEY ("homeworkId") REFERENCES "LessonHomework"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LessonHomeworkSubmission" ADD CONSTRAINT "LessonHomeworkSubmission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LessonHomeworkSubmission" ADD CONSTRAINT "LessonHomeworkSubmission_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LessonHomeworkSubmission" ADD CONSTRAINT "LessonHomeworkSubmission_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
