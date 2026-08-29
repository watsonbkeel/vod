import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { StudentProjectForm } from "@/components/student-project-form";
import { requireAdminSession } from "@/lib/auth/admin";
import { prisma } from "@/lib/db";
import { createProject } from "../../actions";

export default async function NewStudentProjectPage() {
  await requireAdminSession();
  const students = await prisma.studentPortfolio.findMany({
    select: { id: true, displayName: true },
    orderBy: { displayName: "asc" },
  });

  if (students.length === 0) redirect("/admin/showcase/students/new");

  return (
    <AdminShell title="新增作品">
      <StudentProjectForm action={createProject} students={students} submitLabel="创建作品" />
    </AdminShell>
  );
}
