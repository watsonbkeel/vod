import Link from "next/link";

export function ShowcaseCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <div className="grid gap-5 border border-slate-800 bg-slate-950 p-6 text-white sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
        <div>
          <p className="text-sm font-medium text-cyan-200">从想法到真实作品</p>
          <h2 className="mt-2 text-2xl font-semibold">想让孩子也做出能展示的作品？</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
            课程从产品思考、AI 协作到项目表达，陪孩子把学习过程变成看得见的成果。
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:min-w-36">
          <Link href="/courses" className="bg-white px-5 py-3 text-center text-sm font-semibold text-slate-950 transition hover:bg-cyan-50">
            查看课程详情
          </Link>
          <Link href="/courses" className="border border-slate-600 px-5 py-3 text-center text-sm font-medium text-slate-100 transition hover:border-slate-300">
            了解学习方式
          </Link>
        </div>
      </div>
    </section>
  );
}
