import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { ShowcaseCta } from "@/components/showcase-cta";
import { ShowcaseProjectCard } from "@/components/showcase-project-card";
import {
  formatPublishedDate,
  getPublicProjectBySlug,
  getRelatedProjects,
  projectTypeLabel,
  stringArray,
} from "@/lib/showcase";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);

  if (!project) return { title: "学生作品" };

  const description = `${project.summary}${project.student.ageRange ? ` · ${project.student.ageRange}学生作品案例` : ""}`;

  return {
    title: `${project.title} - ${project.student.displayName}的作品`,
    description,
    openGraph: {
      title: `${project.title} - ${project.student.displayName}的作品`,
      description,
      images: [{ url: project.coverImage, alt: project.title }],
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);

  if (!project) notFound();

  const [relatedProjects] = await Promise.all([
    getRelatedProjects({ projectId: project.id, studentId: project.studentId, type: project.type }),
    prismaIncrementProjectView(project.id),
  ]);
  const images = stringArray(project.images);
  const highlights = stringArray(project.highlights);
  const technologies = stringArray(project.techStack);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.summary,
    image: [project.coverImage, ...images],
    dateCreated: project.publishedAt?.toISOString(),
    author: {
      "@type": "Person",
      name: project.student.displayName,
      url: `/students/${project.student.slug}`,
    },
    url: `/projects/${project.slug}`,
    genre: projectTypeLabel(project.type),
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <Link href="/projects" className="text-sm font-medium text-slate-600 transition hover:text-slate-950">返回作品库</Link>
        <div className="mt-5 grid gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">
          <article className="min-w-0 space-y-7">
            <header className="border border-slate-200 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-cyan-50 px-2.5 py-1 font-medium text-cyan-800">{projectTypeLabel(project.type)}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{formatPublishedDate(project.publishedAt)}</span>
              </div>
              <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{project.title}</h1>
              <p className="mt-4 text-base leading-7 text-slate-600">{project.summary}</p>
              <p className="mt-5 text-sm text-slate-500">
                学生：
                <Link href={`/students/${project.student.slug}`} className="ml-1 font-medium text-slate-800 hover:text-cyan-800">
                  {project.student.displayName}
                </Link>
                {project.student.ageRange ? ` · ${project.student.ageRange}` : ""}
              </p>
            </header>

            <div className="overflow-hidden border border-slate-200 bg-white">
              <div className="relative aspect-[4/3] bg-slate-100">
                <Image src={project.coverImage} alt={project.title} fill priority sizes="(min-width: 1024px) 66vw, 100vw" className="object-contain" />
              </div>
            </div>

            <section className="border border-slate-200 bg-white p-6 sm:p-8">
              <h2 className="text-2xl font-semibold">作品介绍</h2>
              <div className="mt-4 whitespace-pre-line leading-8 text-slate-600">{project.content}</div>
              {highlights.length > 0 ? (
                <>
                  <h3 className="mt-8 text-lg font-semibold text-slate-950">核心亮点</h3>
                  <ul className="mt-4 grid gap-3">
                    {highlights.map((highlight) => <li key={highlight} className="border-l-2 border-cyan-600 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-700">{highlight}</li>)}
                  </ul>
                </>
              ) : null}
            </section>

            {images.length > 0 ? (
              <section className="border border-slate-200 bg-white p-6 sm:p-8">
                <h2 className="text-2xl font-semibold">作品展示</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {images.map((image, index) => (
                    <div key={image} className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                      <Image src={image} alt={`${project.title}展示图 ${index + 1}`} fill sizes="(min-width: 640px) 33vw, 100vw" className="object-contain" />
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {project.studentThoughts ? (
              <section className="border border-cyan-100 bg-cyan-50 p-6 sm:p-8">
                <p className="text-sm font-medium text-cyan-800">学生说</p>
                <blockquote className="mt-3 text-lg leading-8 text-slate-700">“{project.studentThoughts}”</blockquote>
              </section>
            ) : null}

            {relatedProjects.length > 0 ? (
              <section>
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-cyan-700">继续看看</p>
                    <h2 className="mt-2 text-2xl font-semibold">相关作品</h2>
                  </div>
                  <Link href="/projects" className="text-sm font-medium text-slate-600 hover:text-slate-950">全部作品</Link>
                </div>
                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {relatedProjects.map((relatedProject) => <ShowcaseProjectCard key={relatedProject.id} project={relatedProject} student={relatedProject.student} />)}
                </div>
              </section>
            ) : null}
          </article>

          <aside className="h-fit border border-slate-200 bg-white p-5 lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold">作品信息</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="text-slate-500">作品类型</dt>
                <dd className="mt-1 font-medium text-slate-950">{projectTypeLabel(project.type)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">完成时间</dt>
                <dd className="mt-1 font-medium text-slate-950">{formatPublishedDate(project.publishedAt)}</dd>
              </div>
              {technologies.length > 0 ? (
                <div>
                  <dt className="text-slate-500">使用工具与技术</dt>
                  <dd className="mt-2 flex flex-wrap gap-2">
                    {technologies.map((technology) => <span key={technology} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">{technology}</span>)}
                  </dd>
                </div>
              ) : null}
            </dl>
            {project.qrCodeUrl ? (
              <div className="mt-7 border-t border-slate-100 pt-5">
                <p className="text-sm font-medium text-slate-700">扫码体验作品</p>
                <div className="relative mt-3 aspect-square max-w-48 bg-slate-100">
                  <Image src={project.qrCodeUrl} alt={`${project.title}体验二维码`} fill sizes="192px" className="object-contain" />
                </div>
              </div>
            ) : null}
            {project.demoUrl || project.videoUrl ? (
              <div className="mt-5 grid gap-3">
                {project.demoUrl ? <a href={project.demoUrl} target="_blank" rel="noreferrer" className="border border-slate-300 px-4 py-2.5 text-center text-sm font-medium text-slate-700 hover:border-slate-950">在线预览</a> : null}
                {project.videoUrl ? <a href={project.videoUrl} target="_blank" rel="noreferrer" className="border border-slate-300 px-4 py-2.5 text-center text-sm font-medium text-slate-700 hover:border-slate-950">查看演示视频</a> : null}
              </div>
            ) : null}
          </aside>
        </div>
      </section>
      <ShowcaseCta />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </main>
  );
}

async function prismaIncrementProjectView(projectId: string) {
  const { prisma } = await import("@/lib/db");
  try {
    await prisma.studentProject.update({
      where: { id: projectId },
      data: { viewCount: { increment: 1 } },
    });
  } catch {
    // A statistics update must never make a public work page unavailable.
  }
}
