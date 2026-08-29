import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { ShowcaseCta } from "@/components/showcase-cta";
import { ShowcaseProjectCard } from "@/components/showcase-project-card";
import { getPublicProjects, getShowcaseStats, PROJECT_TYPE_OPTIONS } from "@/lib/showcase";

type ProjectsPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    type?: string | string[];
    student?: string | string[];
  }>;
};

function queryValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const query = await searchParams;
  const filters = {
    query: queryValue(query.q),
    type: queryValue(query.type),
    student: queryValue(query.student),
  };
  const [projects, stats] = await Promise.all([getPublicProjects(filters), getShowcaseStats()]);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <SiteHeader />
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="text-sm font-medium text-cyan-700">学生作品库</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">按作品类型，发现孩子的创造力</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            小程序、游戏、工具和网站，每一个作品都记录着孩子观察问题、动手实现和持续改进的过程。
          </p>
          <p className="mt-6 text-sm text-slate-500">已展示 {stats.projectCount} 个作品，来自 {stats.studentCount} 位学生。</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap gap-3 border-b border-slate-200 pb-6">
          <Link href="/students" className="border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-950">
            按学生查看
          </Link>
          <Link href="/projects" className="bg-slate-950 px-4 py-2 text-sm font-medium text-white">
            按作品类型查看
          </Link>
        </div>
        <form className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_220px_auto]">
          <label className="sr-only" htmlFor="project-query">搜索作品或学生</label>
          <input
            id="project-query"
            name="q"
            defaultValue={filters.query}
            placeholder="搜索作品名称或学生昵称"
            className="min-w-0 border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-cyan-700"
          />
          <select name="type" defaultValue={filters.type ?? ""} className="border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-700">
            <option value="">全部作品类型</option>
            {PROJECT_TYPE_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <button className="bg-cyan-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-cyan-800">筛选</button>
        </form>

        <div className="mt-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold">全部作品</h2>
            <p className="text-sm text-slate-500">共 {projects.length} 个作品</p>
          </div>
          {projects.length > 0 ? (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {projects.map((project, index) => <ShowcaseProjectCard key={project.id} project={project} student={project.student} priority={index < 4} />)}
            </div>
          ) : (
            <div className="mt-5 border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-sm leading-6 text-slate-500">
              没有找到符合条件的作品。可以调整关键词或作品类型后再试。
            </div>
          )}
        </div>
      </section>
      <ShowcaseCta />
    </main>
  );
}
