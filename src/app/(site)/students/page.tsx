import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { ShowcaseCta } from "@/components/showcase-cta";
import { ShowcaseStudentCard } from "@/components/showcase-student-card";
import {
  getPublicStudents,
  getShowcaseStats,
  getStudentFilterOptions,
  PROJECT_TYPE_OPTIONS,
} from "@/lib/showcase";

type StudentsPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    age?: string | string[];
    type?: string | string[];
    works?: string | string[];
  }>;
};

function queryValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

export default async function StudentsPage({ searchParams }: StudentsPageProps) {
  const query = await searchParams;
  const filters = {
    query: queryValue(query.q),
    ageRange: queryValue(query.age),
    type: queryValue(query.type),
    minProjects: queryValue(query.works),
  };
  const [students, stats, ageRanges] = await Promise.all([
    getPublicStudents(filters),
    getShowcaseStats(),
    getStudentFilterOptions(),
  ]);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <SiteHeader />
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 text-center sm:px-6 sm:py-16">
          <p className="text-sm font-medium text-cyan-700">真实学习成果</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">他们都做出了真实作品</h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600">
            这里展示经过隐私处理的学生作品案例。每一个作品，都从一个想法和一次认真尝试开始。
          </p>
          <div className="mt-7 flex justify-center gap-5 text-sm text-slate-600">
            <span><strong className="text-2xl text-slate-950">{stats.studentCount}</strong> 位学生</span>
            <span className="text-slate-300">·</span>
            <span><strong className="text-2xl text-slate-950">{stats.projectCount}</strong> 个作品</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap gap-3 border-b border-slate-200 pb-6">
          <Link href="/students" className="bg-slate-950 px-4 py-2 text-sm font-medium text-white">
            按学生查看
          </Link>
          <Link href="/projects" className="border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-950">
            按作品类型查看
          </Link>
        </div>

        <form className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_0.8fr_0.8fr_auto]">
          <label className="sr-only" htmlFor="student-query">搜索学生昵称</label>
          <input
            id="student-query"
            name="q"
            defaultValue={filters.query}
            placeholder="搜索学生昵称"
            className="min-w-0 border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-cyan-700"
          />
          <select name="age" defaultValue={filters.ageRange ?? ""} className="border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-700">
            <option value="">全部年龄段</option>
            {ageRanges.map((ageRange) => <option key={ageRange} value={ageRange}>{ageRange}</option>)}
          </select>
          <select name="type" defaultValue={filters.type ?? ""} className="border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-700">
            <option value="">全部作品类型</option>
            {PROJECT_TYPE_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <select name="works" defaultValue={filters.minProjects ?? ""} className="border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-700">
            <option value="">全部作品数量</option>
            <option value="1">至少 1 个作品</option>
            <option value="2">至少 2 个作品</option>
            <option value="3">至少 3 个作品</option>
          </select>
          <button className="bg-cyan-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-cyan-800">筛选</button>
        </form>

        <div className="mt-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold">学生作品成长册</h2>
            <p className="text-sm text-slate-500">共 {students.length} 位学生</p>
          </div>
          {students.length > 0 ? (
            <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {students.map((student) => <ShowcaseStudentCard key={student.id} student={student} />)}
            </div>
          ) : (
            <div className="mt-5 border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-sm leading-6 text-slate-500">
              没有找到符合条件的学生作品。可以清除筛选条件后再试。
            </div>
          )}
        </div>
      </section>
      <ShowcaseCta />
    </main>
  );
}
