import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const submissionId = process.argv[2];

if (!submissionId) {
  console.error("Usage: npx tsx scripts/grade-homework-submission.ts <submissionId>");
  process.exit(1);
}

async function main() {
  const { gradeHomeworkSubmission } = await import("../src/lib/homework/grading");
  const { prisma } = await import("../src/lib/db");

  try {
    const submission = await gradeHomeworkSubmission(submissionId);

    console.log(
      JSON.stringify(
        {
          submissionId: submission.id,
          gradingStatus: submission.gradingStatus,
          gradingError: submission.gradingError,
          gradedAt: submission.gradedAt,
        },
        null,
        2,
      ),
    );
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void main();

