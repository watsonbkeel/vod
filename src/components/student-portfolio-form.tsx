import type { StudentPortfolio } from "@prisma/client";

export function StudentPortfolioForm({
  action,
  student,
  submitLabel,
}: {
  action: (formData: FormData) => void | Promise<void>;
  student?: StudentPortfolio;
  submitLabel: string;
}) {
  return (
    <form action={action} className="grid gap-5 border border-slate-200 bg-white p-6 shadow-sm">
      <div className="rounded-lg border border-cyan-100 bg-cyan-50 p-4 text-sm leading-6 text-cyan-950">
        仅填写昵称或化名。请不要录入真实姓名、学校、班级、联系电话等可识别学生身份的信息。
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          学生昵称/化名
          <input name="displayName" defaultValue={student?.displayName} className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" required />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          URL Slug
          <input name="slug" defaultValue={student?.slug} placeholder="xiaoming-case" className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" required />
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block text-sm font-medium text-slate-700">
          年龄段
          <input name="ageRange" defaultValue={student?.ageRange ?? ""} placeholder="9-11岁" className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          学习时长
          <input name="learningDuration" defaultValue={student?.learningDuration ?? ""} placeholder="完成项目学习" className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          完成课程数
          <input name="completedCourses" type="number" min="0" defaultValue={student?.completedCourses ?? 0} className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" />
        </label>
      </div>
      <label className="block text-sm font-medium text-slate-700">
        头像图片路径（可选）
        <input name="avatarUrl" defaultValue={student?.avatarUrl ?? ""} placeholder="/assets/images/student-works/avatar.png" className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" />
        <span className="mt-1 block text-xs leading-5 text-slate-400">建议使用卡通头像或已获授权的非识别性头像；留空时前台使用昵称缩写。</span>
      </label>
      <label className="block text-sm font-medium text-slate-700">
        学生介绍
        <textarea name="intro" rows={5} defaultValue={student?.intro ?? ""} className="mt-2 w-full border border-slate-200 px-4 py-3 outline-none focus:border-cyan-700" placeholder="介绍孩子的创作兴趣、学习过程或作品方向。" />
      </label>
      <div className="flex flex-wrap gap-5 text-sm text-slate-700">
        <label className="inline-flex items-center gap-2">
          <input name="published" type="checkbox" defaultChecked={student?.published ?? false} />
          前台公开
        </label>
        <label className="inline-flex items-center gap-2">
          <input name="featured" type="checkbox" defaultChecked={student?.featured ?? false} />
          设为精选学生
        </label>
        <label className="inline-flex items-center gap-2">
          排序
          <input name="sortOrder" type="number" defaultValue={student?.sortOrder ?? 0} className="w-20 border border-slate-200 px-2 py-1.5 outline-none focus:border-cyan-700" />
        </label>
      </div>
      <button className="w-fit bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">{submitLabel}</button>
    </form>
  );
}
