import Image from "next/image";
import Link from "next/link";
import type { StudentProject, StudentPortfolio } from "@prisma/client";
import { projectTypeLabel } from "@/lib/showcase";

type StudentCardData = Pick<StudentPortfolio, "slug" | "displayName" | "avatarUrl" | "ageRange" | "learningDuration" | "intro"> & {
  projects: Array<Pick<StudentProject, "id" | "slug" | "title" | "coverImage" | "type">>;
  _count: { projects: number };
};

function initials(name: string) {
  return name.replace(/（.*?）|\(.*?\)/g, "").trim().slice(0, 2) || "同学";
}

export function ShowcaseStudentCard({ student }: { student: StudentCardData }) {
  const projectTypes = [...new Set(student.projects.map((project) => projectTypeLabel(project.type)))].slice(0, 2);

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-cyan-300 hover:shadow-lg">
      <div className="flex items-start gap-4">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-cyan-100 text-center text-lg font-semibold leading-[3.5rem] text-cyan-800 ring-4 ring-slate-50">
          {student.avatarUrl ? (
            <Image src={student.avatarUrl} alt={student.displayName} fill sizes="56px" className="object-cover" />
          ) : (
            initials(student.displayName)
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-slate-950">
            <Link href={`/students/${student.slug}`} className="transition hover:text-cyan-800">
              {student.displayName}
            </Link>
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {[student.ageRange, student.learningDuration].filter(Boolean).join(" · ") || "学生作品展示"}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
          {student._count.projects} 个作品
        </span>
      </div>
      <p className="mt-4 line-clamp-2 min-h-12 text-sm leading-6 text-slate-600">
        {student.intro || "从一个想法开始，把学习过程变成可以展示、可以继续改进的作品。"}
      </p>
      {student.projects.length > 0 ? (
        <div className="mt-4 grid grid-cols-3 gap-2">
          {student.projects.map((project) => (
            <Link key={project.id} href={`/projects/${project.slug}`} className="relative aspect-square overflow-hidden rounded-lg bg-slate-100">
              <Image src={project.coverImage} alt={project.title} fill sizes="100px" className="object-contain" />
            </Link>
          ))}
        </div>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        {projectTypes.map((type) => (
          <span key={type} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
            {type}
          </span>
        ))}
      </div>
      <Link href={`/students/${student.slug}`} className="mt-5 text-sm font-medium text-slate-800 transition hover:text-cyan-800">
        查看成长作品
      </Link>
    </article>
  );
}
