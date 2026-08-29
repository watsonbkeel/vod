import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { ShowcaseCta } from "@/components/showcase-cta";
import { ShowcaseProjectCard } from "@/components/showcase-project-card";
import { getPublicStudentBySlug } from "@/lib/showcase";

type StudentPageProps = {
  params: Promise<{ slug: string }>;
};

function initials(name: string) {
  return name.replace(/（.*?）|\(.*?\)/g, "").trim().slice(0, 2) || "同学";
}

export async function generateMetadata({ params }: StudentPageProps): Promise<Metadata> {
  const { slug } = await params;
  const student = await getPublicStudentBySlug(slug);

  if (!student) return { title: "学生作品" };

  const description = `${student.displayName}已展示 ${student.projects.length} 个学习作品。${student.intro ?? "查看孩子从想法到真实作品的学习成长记录。"}`;
  const image = student.projects[0]?.coverImage;

  return {
    title: `${student.displayName}的学生作品`,
    description,
    openGraph: {
      title: `${student.displayName}的学生作品`,
      description,
      images: image ? [{ url: image, alt: `${student.displayName}的作品展示` }] : undefined,
    },
  };
}

export default async function StudentDetailPage({ params }: StudentPageProps) {
  const { slug } = await params;
  const student = await getPublicStudentBySlug(slug);

  if (!student) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: student.displayName,
    description: student.intro ?? "学生作品展示",
    url: `/students/${student.slug}`,
    subjectOf: student.projects.map((project) => ({
      "@type": "CreativeWork",
      name: project.title,
      url: `/projects/${project.slug}`,
    })),
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <Link href="/students" className="text-sm font-medium text-slate-600 transition hover:text-slate-950">返回学生作品</Link>
        <div className="mt-5 border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-cyan-100 text-2xl font-semibold text-cyan-800 ring-4 ring-slate-100">
              {student.avatarUrl ? (
                <Image src={student.avatarUrl} alt={student.displayName} fill sizes="96px" className="object-cover" />
              ) : (
                initials(student.displayName)
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-cyan-700">学生作品成长册</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight">{student.displayName}</h1>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                {[student.ageRange, student.learningDuration, `已展示 ${student.projects.length} 个作品`, student.completedCourses > 0 ? `完成 ${student.completedCourses} 门课程` : null]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {student.intro ? <p className="mt-5 max-w-3xl leading-7 text-slate-600">{student.intro}</p> : null}
            </div>
          </div>
        </div>

        <div className="mt-10 flex items-baseline justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-cyan-700">从想法到实现</p>
            <h2 className="mt-2 text-2xl font-semibold">TA 的作品</h2>
          </div>
          <span className="text-sm text-slate-500">{student.projects.length} 个作品</span>
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {student.projects.map((project, index) => (
            <ShowcaseProjectCard key={project.id} project={project} student={student} priority={index === 0} />
          ))}
        </div>
      </section>
      <ShowcaseCta />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </main>
  );
}
