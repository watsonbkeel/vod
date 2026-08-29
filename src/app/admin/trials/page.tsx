import { AdminTrialSetupForm } from "@/components/admin-channel-trial-forms";
import { AdminShell } from "@/components/admin-shell";
import { requireAdminSession } from "@/lib/auth/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { prisma } from "@/lib/db";

export default async function AdminTrialsPage() {
  await requireAdminSession();
  if (!isChannelTrialEnabled()) return <AdminShell title="试听与报名"><p className="rounded-2xl bg-white p-6 text-slate-600">试听功能已关闭。</p></AdminShell>;
  const [courses, themes, sessions, registrations] = await Promise.all([
    prisma.course.findMany({ where: { status: "published" }, select: { id: true, title: true } }),
    prisma.trialTheme.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, title: true, slug: true, status: true } }),
    prisma.trialSession.findMany({ orderBy: [{ startAt: "asc" }, { createdAt: "desc" }], include: { theme: { select: { title: true } }, _count: { select: { registrations: true } } } }),
    prisma.trialRegistration.findMany({ orderBy: { createdAt: "desc" }, take: 50, include: { session: { select: { title: true } }, inviteLink: { include: { channel: { select: { name: true } } } }, observation: true } }),
  ]);
  return (
    <AdminShell title="试听与报名">
      <div className="grid gap-6 xl:grid-cols-[460px_1fr]">
        <AdminTrialSetupForm courses={courses} />
        <div className="space-y-6">
          <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><h3 className="text-lg font-semibold">试听主题与场次</h3><div className="mt-4 space-y-3">{themes.map((theme) => <div key={theme.id} className="rounded-2xl bg-slate-50 p-4"><strong>{theme.title}</strong><span className="ml-3 text-xs text-slate-500">{theme.status} · {theme.slug}</span>{sessions.filter((session) => session.themeId === theme.id).map((session) => <p key={session.id} className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600"><span>{session.title} · {session.status} · {session._count.registrations} 人</span><a href={`/admin/trials/sessions/${session.id}/classroom`} className="text-cyan-700">课堂互动</a></p>)}</div>)}</div></section>
          <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><div className="flex items-center justify-between"><h3 className="text-lg font-semibold">最近报名</h3><span className="text-xs text-slate-500">{registrations.length} 条</span></div><div className="mt-4 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="text-slate-500"><tr><th className="px-2 py-2">孩子</th><th className="px-2 py-2">场次</th><th className="px-2 py-2">来源</th><th className="px-2 py-2">到课</th><th className="px-2 py-2">方向</th></tr></thead><tbody>{registrations.map((registration) => <tr key={registration.id} className="border-t border-slate-100"><td className="px-2 py-3">{registration.childName}</td><td className="px-2 py-3">{registration.session.title}</td><td className="px-2 py-3">{registration.inviteLink?.channel.name ?? "未知来源"}</td><td className="px-2 py-3">{registration.attendanceStatus}</td><td className="px-2 py-3">{registration.observation?.formedDirection ? "已形成" : "待记录"}</td></tr>)}</tbody></table></div></section>
        </div>
      </div>
    </AdminShell>
  );
}
