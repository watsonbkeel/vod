import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { StudentProjectForm } from "@/components/student-project-form";
import { requireAdminSession } from "@/lib/auth/admin";
import { prisma } from "@/lib/db";
import { updateProject } from "../../../actions";

type ProjectEditPageProps = {
  params: Promise<{ projectId: string }>;
};

export default async function EditStudentProjectPage({ params }: ProjectEditPageProps) {
  await requireAdminSession();
  const { projectId } = await params;
  const [project, students] = await Promise.all([
    prisma.studentProject.findUnique({ where: { id: projectId } }),
    prisma.studentPortfolio.findMany({
      select: { id: true, displayName: true },
      orderBy: { displayName: "asc" },
    }),
  ]);

  if (!project) notFound();

  return (
    <AdminShell title={`编辑作品：${project.title}`}>
      <StudentProjectForm action={updateProject.bind(null, project.id)} project={project} students={students} submitLabel="保存作品" />
    </AdminShell>
  );
}
