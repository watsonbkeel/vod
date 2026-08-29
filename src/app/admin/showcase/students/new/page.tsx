import { AdminShell } from "@/components/admin-shell";
import { StudentPortfolioForm } from "@/components/student-portfolio-form";
import { requireAdminSession } from "@/lib/auth/admin";
import { createStudent } from "../../actions";

export default async function NewStudentShowcasePage() {
  await requireAdminSession();

  return (
    <AdminShell title="新增学生资料">
      <StudentPortfolioForm action={createStudent} submitLabel="创建学生资料" />
    </AdminShell>
  );
}
