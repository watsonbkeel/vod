import Image from "next/image";
import Link from "next/link";
import type { StudentProject, StudentPortfolio } from "@prisma/client";
import { projectTypeLabel, stringArray } from "@/lib/showcase";

type ProjectCardProject = Pick<
  StudentProject,
  "title" | "slug" | "type" | "summary" | "coverImage" | "techStack" | "publishedAt"
>;

type ProjectCardStudent = Pick<StudentPortfolio, "displayName" | "slug">;

export function ShowcaseProjectCard({
  project,
  student,
  priority = false,
}: {
  project: ProjectCardProject;
  student: ProjectCardStudent;
  priority?: boolean;
}) {
  const technologies = stringArray(project.techStack).slice(0, 3);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-cyan-300 hover:shadow-lg">
      <Link href={`/projects/${project.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
        <Image
          src={project.coverImage}
          alt={`${student.displayName}的作品：${project.title}`}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-contain transition duration-300 group-hover:scale-[1.03]"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-cyan-50 px-2.5 py-1 font-medium text-cyan-800">{projectTypeLabel(project.type)}</span>
          <Link href={`/students/${student.slug}`} className="text-slate-500 transition hover:text-slate-950">
            {student.displayName}
          </Link>
        </div>
        <h3 className="mt-3 text-lg font-semibold text-slate-950">
          <Link href={`/projects/${project.slug}`} className="transition hover:text-cyan-800">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{project.summary}</p>
        {technologies.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {technologies.map((technology) => (
              <span key={technology} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                {technology}
              </span>
            ))}
          </div>
        ) : null}
        <Link href={`/projects/${project.slug}`} className="mt-5 text-sm font-medium text-slate-800 transition hover:text-cyan-800">
          查看作品详情
        </Link>
      </div>
    </article>
  );
}
