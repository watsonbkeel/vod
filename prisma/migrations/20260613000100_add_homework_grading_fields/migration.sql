ALTER TABLE "LessonHomeworkSubmission"
ADD COLUMN "gradingStatus" TEXT NOT NULL DEFAULT 'pending',
ADD COLUMN "gradingResult" JSONB,
ADD COLUMN "gradingError" TEXT,
ADD COLUMN "gradedAt" TIMESTAMP(3);

CREATE INDEX "LessonHomeworkSubmission_gradingStatus_idx" ON "LessonHomeworkSubmission"("gradingStatus");
