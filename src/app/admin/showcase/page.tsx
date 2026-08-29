import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { requireAdminSession } from "@/lib/auth/admin";
import { prisma } from "@/lib/db";
import { projectTypeLabel } from "@/lib/showcase";
import { deleteProject, deleteStudent } from "./actions";

export default async function AdminShowcasePage() {
  await requireAdminSession();

  const [students, projects] = await Promise.all([
    prisma.studentPortfolio.findMany({
      include: { _count: { select: { projects: true } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.studentProject.findMany({
      include: { student: { select: { displayName: true } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  return (
    <AdminShell title="学生作品">
      <div className="grid gap-6">
        <section className="border border-cyan-100 bg-cyan-50 p-5 text-sm leading-6 text-cyan-950">
          发布前请确认已获得作品展示授权。前台只应使用昵称/化名，避免真实姓名、学校、班级、联系方式和账号信息。
        </section>
        <section className="grid gap-4 border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="text-sm font-medium text-cyan-700">作品内容库</p>
            <h3 className="mt-1 text-xl font-semibold text-slate-950">学生资料与作品独立维护</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">学生公开后仍需至少有一件公开作品，才会在前台列表展示。</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/admin/showcase/students/new" className="border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-slate-950">新增学生</Link>
            <Link href="/admin/showcase/projects/new" className="bg-slate-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800">新增作品</Link>
          </div>
        </section>

        <section className="border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-950">学生资料</h3>
            <span className="text-sm text-slate-500">{students.length} 位学生</span>
          </div>
          <div className="mt-5 divide-y divide-slate-100">
            {students.length > 0 ? students.map((student) => (
              <div key={student.id} className="flex flex-col justify-between gap-4 py-4 md:flex-row md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-medium text-slate-950">{student.displayName}</h4>
                    <span className={`px-2 py-1 text-xs ${student.published ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{student.published ? "已公开" : "草稿"}</span>
                    {student.featured ? <span className="bg-cyan-50 px-2 py-1 text-xs text-cyan-800">精选</span> : null}
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{student.slug} · {student._count.projects} 个作品 · {student.ageRange ?? "未填写年龄段"}</p>
                </div>
                <div className="flex gap-2">
                  <Link href={`/admin/showcase/students/${student.id}/edit`} className="border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:border-slate-950">编辑</Link>
                  <form action={deleteStudent}>
                    <input type="hidden" name="studentId" value={student.id} />
                    <button className="border border-red-200 px-3 py-2 text-sm text-red-700 hover:border-red-500">删除</button>
                  </form>
                </div>
              </div>
            )) : <p className="py-10 text-center text-sm text-slate-500">还没有学生资料。</p>}
          </div>
        </section>

        <section className="border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-950">作品列表</h3>
            <span className="text-sm text-slate-500">{projects.length} 个作品</span>
          </div>
          <div className="mt-5 divide-y divide-slate-100">
            {projects.length > 0 ? projects.map((project) => (
              <div key={project.id} className="flex flex-col justify-between gap-4 py-4 md:flex-row md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-medium text-slate-950">{project.title}</h4>
                    <span className={`px-2 py-1 text-xs ${project.published ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{project.published ? "已公开" : "草稿"}</span>
                    {project.featured ? <span className="bg-cyan-50 px-2 py-1 text-xs text-cyan-800">首页精选</span> : null}
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{project.student.displayName} · {projectTypeLabel(project.type)} · {project.slug} · {project.viewCount} 次查看</p>
                </div>
                <div className="flex gap-2">
                  <Link href={`/admin/showcase/projects/${project.id}/edit`} className="border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:border-slate-950">编辑</Link>
                  <form action={deleteProject}>
                    <input type="hidden" name="projectId" value={project.id} />
                    <button className="border border-red-200 px-3 py-2 text-sm text-red-700 hover:border-red-500">删除</button>
                  </form>
                </div>
              </div>
            )) : <p className="py-10 text-center text-sm text-slate-500">还没有作品。先录入一位学生和一件作品。</p>}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
