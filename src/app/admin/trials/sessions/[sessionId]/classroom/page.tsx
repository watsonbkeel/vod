import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminClassroomBoard } from "@/components/admin-classroom-board";
import { AdminShell } from "@/components/admin-shell";
import { requireAdminSession } from "@/lib/auth/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { prisma } from "@/lib/db";

export default async function AdminClassroomPage({ params }: { params: Promise<{ sessionId: string }> }) {
  await requireAdminSession();
  if (!isChannelTrialEnabled()) notFound();
  const { sessionId } = await params;
  const session = await prisma.trialSession.findUnique({
    where: { id: sessionId },
    include: {
      theme: { select: { title: true } },
      registrations: {
        where: { status: { not: "cancelled" } },
        orderBy: { createdAt: "asc" },
        select: { id: true, childName: true, childAge: true, childGrade: true, interests: true, desiredProject: true, attendanceStatus: true, observation: { select: { spoke: true, expressedIdea: true, published: true, formedDirection: true } } },
      },
    },
  });
  if (!session) notFound();
  return (
    <AdminShell title={`课堂互动 · ${session.title}`}>
      <div className="mb-5 flex items-center justify-between gap-3"><p className="text-sm text-slate-600">{session.theme.title} · 一屏记录四个互动节点；尚未开口的孩子会高亮。</p><Link href="/admin/trials" className="text-sm text-cyan-700">返回试听管理</Link></div>
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><AdminClassroomBoard sessionId={session.id} initialChildren={session.registrations} /></section>
    </AdminShell>
  );
}
