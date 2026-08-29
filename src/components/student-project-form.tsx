import type { StudentProject, StudentPortfolio } from "@prisma/client";
import { PROJECT_TYPE_OPTIONS, stringArray } from "@/lib/showcase";

export function StudentProjectForm({
  action,
  project,
  students,
  submitLabel,
}: {
  action: (formData: FormData) => void | Promise<void>;
  project?: StudentProject;
  students: Array<Pick<StudentPortfolio, "id" | "displayName">>;
  submitLabel: string;
}) {
  const images = project ? stringArray(project.images).join("\n") : "";
  const technologies = project ? stringArray(project.techStack).join("\n") : "";
  const highlights = project ? stringArray(project.highlights).join("\n") : "";

  return (
    <form action={action} className="grid gap-5 border border-slate-200 bg-white p-6 shadow-sm">
      <div className="rounded-lg border border-cyan-100 bg-cyan-50 p-4 text-sm leading-6 text-cyan-950">
        仅发布已获家长授权的作品。作品介绍、截图和链接中不要包含真实姓名、学校、班级、手机号、账号等个人信息。
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          所属学生
          <select name="studentId" defaultValue={project?.studentId ?? ""} className="mt-2 w-full border border-slate-200 bg-white px-4 py-3 outline-none focus:border-cyan-700" required>
            <option value="" disabled>请选择学生</option>
            {students.map((student) => <option key={student.id} value={student.id}>{student.displayName}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">
          作品类型
          <select name="type" defaultValue={project?.type ?? "miniprogram"} className="mt-2 w-full border border-slate-200 bg-white px-4 py-3 outline-none focus:border-cyan-700">
            {PROJECT_TYPE_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">
          作品名称
          <input name="title" defaultValue={project?.title} className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" required />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          URL Slug
          <input name="slug" defaultValue={project?.slug} placeholder="class-diary" className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" required />
        </label>
      </div>
      <label className="block text-sm font-medium text-slate-700">
        作品简介
        <textarea name="summary" rows={3} defaultValue={project?.summary} className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" required />
        <span className="mt-1 block text-xs leading-5 text-slate-400">用于作品卡片和搜索摘要，建议 60-100 字。</span>
      </label>
      <label className="block text-sm font-medium text-slate-700">
        作品详细介绍
        <textarea name="content" rows={8} defaultValue={project?.content} className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" required />
        <span className="mt-1 block text-xs leading-5 text-slate-400">可按段落填写作品面向的场景、功能设计、实现过程和下一步计划。</span>
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          封面图路径
          <input name="coverImage" defaultValue={project?.coverImage} placeholder="/assets/images/student-works/example.png" className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" required />
          <span className="mt-1 block text-xs leading-5 text-slate-400">建议 4:3 横图或完整作品截图；public 图片使用 `/assets/...` 路径。</span>
        </label>
        <label className="block text-sm font-medium text-slate-700">
          小程序二维码路径（可选）
          <input name="qrCodeUrl" defaultValue={project?.qrCodeUrl ?? ""} placeholder="/assets/images/student-works/example-qr.png" className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" />
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          在线预览链接（可选）
          <input name="demoUrl" type="url" defaultValue={project?.demoUrl ?? ""} placeholder="https://..." className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          演示视频链接（可选）
          <input name="videoUrl" type="url" defaultValue={project?.videoUrl ?? ""} placeholder="https://..." className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" />
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block text-sm font-medium text-slate-700">
          作品截图（每行一个路径）
          <textarea name="images" rows={5} defaultValue={images} className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          技术与工具（每行一个）
          <textarea name="techStack" rows={5} defaultValue={technologies} className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          核心亮点（每行一个）
          <textarea name="highlights" rows={5} defaultValue={highlights} className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" />
        </label>
      </div>
      <label className="block text-sm font-medium text-slate-700">
        学生说（可选）
        <textarea name="studentThoughts" rows={4} defaultValue={project?.studentThoughts ?? ""} className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" placeholder="用学生自己的话，记录做作品时的收获或下一步想法。" />
      </label>
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block text-sm font-medium text-slate-700">
          完成/发布日期
          <input name="publishedAt" type="date" defaultValue={project?.publishedAt ? project.publishedAt.toISOString().slice(0, 10) : ""} className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          排序
          <input name="sortOrder" type="number" defaultValue={project?.sortOrder ?? 0} className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" />
        </label>
        <div className="flex flex-wrap content-end gap-5 pb-3 text-sm text-slate-700">
          <label className="inline-flex items-center gap-2">
            <input name="published" type="checkbox" defaultChecked={project?.published ?? false} />
            前台公开
          </label>
          <label className="inline-flex items-center gap-2">
            <input name="featured" type="checkbox" defaultChecked={project?.featured ?? false} />
            首页精选
          </label>
        </div>
      </div>
      <button className="w-fit bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">{submitLabel}</button>
    </form>
  );
}
