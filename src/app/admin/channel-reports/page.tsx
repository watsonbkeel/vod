import { AdminReportActions } from "@/components/admin-report-actions";
import { AdminShell } from "@/components/admin-shell";
import { requireAdminSession } from "@/lib/auth/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { prisma } from "@/lib/db";

export default async function AdminChannelReportsPage() {
  await requireAdminSession();
  if (!isChannelTrialEnabled()) return <AdminShell title="渠道简报"><p className="rounded-2xl bg-white p-6 text-slate-600">试听功能已关闭。</p></AdminShell>;
  const sessions = await prisma.trialSession.findMany({ orderBy: [{ startAt: "desc" }, { createdAt: "desc" }], select: { id: true, title: true } });
  return <AdminShell title="渠道简报"><section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><p className="mb-5 text-sm text-slate-600">先生成预览，确认公开摘要不包含个人信息后，再发送到配置的 Watson 邮箱。</p><AdminReportActions sessions={sessions} /></section></AdminShell>;
}
