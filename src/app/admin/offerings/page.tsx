import { AdminOfferingForm } from "@/components/admin-channel-trial-forms";
import { AdminShell } from "@/components/admin-shell";
import { requireAdminSession } from "@/lib/auth/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { prisma } from "@/lib/db";

export default async function AdminOfferingsPage() {
  await requireAdminSession();
  if (!isChannelTrialEnabled()) return <AdminShell title="正式班级"><p className="rounded-2xl bg-white p-6 text-slate-600">试听功能已关闭。</p></AdminShell>;
  const [courses, offerings] = await Promise.all([
    prisma.course.findMany({ where: { status: "published" }, select: { id: true, title: true }, orderBy: { title: "asc" } }),
    prisma.courseOffering.findMany({ orderBy: [{ startAt: "asc" }, { createdAt: "desc" }], include: { course: { select: { title: true } }, _count: { select: { enrollments: true } } } }),
  ]);
  return (
    <AdminShell title="正式班级">
      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <AdminOfferingForm courses={courses} />
        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h3 className="text-lg font-semibold">已配置班级</h3>
          <div className="mt-4 space-y-3">{offerings.length ? offerings.map((offering) => <div key={offering.id} className="rounded-2xl bg-slate-50 p-4"><div className="flex items-center justify-between gap-3"><strong>{offering.title}</strong><span className="text-xs text-slate-500">{offering.status}</span></div><p className="mt-2 text-sm text-slate-600">{offering.course.title} · {offering.code} · {offering._count.enrollments}/{offering.capacity} 人</p><p className="mt-1 text-xs text-slate-500">{offering.venue || "地点待配置"} · {offering.weeklySchedule || "时间待配置"}</p></div>) : <p className="text-sm text-slate-500">暂无班级。</p>}</div>
        </section>
      </div>
    </AdminShell>
  );
}
