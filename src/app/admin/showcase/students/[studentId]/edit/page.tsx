import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { StudentPortfolioForm } from "@/components/student-portfolio-form";
import { requireAdminSession } from "@/lib/auth/admin";
import { prisma } from "@/lib/db";
import { updateStudent } from "../../../actions";

type StudentEditPageProps = {
  params: Promise<{ studentId: string }>;
};

export default async function EditStudentShowcasePage({ params }: StudentEditPageProps) {
  await requireAdminSession();
  const { studentId } = await params;
  const student = await prisma.studentPortfolio.findUnique({ where: { id: studentId } });

  if (!student) notFound();

  return (
    <AdminShell title={`编辑学生：${student.displayName}`}>
      <StudentPortfolioForm action={updateStudent.bind(null, student.id)} student={student} submitLabel="保存学生资料" />
    </AdminShell>
  );
}
