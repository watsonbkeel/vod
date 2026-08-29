import { notFound } from "next/navigation";
import { TrialRegistrationForm } from "@/components/trial-registration-form";
import { isChannelTrialPublicEnabled } from "@/lib/channel-trial/feature-flags";
import { prisma } from "@/lib/db";

export default async function TrialThemePage({
  params,
  searchParams,
}: {
  params: Promise<{ themeSlug: string }>;
  searchParams: Promise<{ source?: string }>;
}) {
  if (!isChannelTrialPublicEnabled()) notFound();
  const { themeSlug } = await params;
  const { source } = await searchParams;
  const theme = await prisma.trialTheme.findFirst({
    where: { slug: themeSlug, status: "published" },
    include: {
      sessions: { where: { status: "published" }, orderBy: { startAt: "asc" } },
    },
  });
  if (!theme) notFound();

  const invite = source
    ? await prisma.inviteLink.findFirst({
        where: { shortCode: source, status: "active" },
        select: { id: true, themeId: true },
      })
    : null;
  const inviteLinkId = invite?.themeId === theme.id ? invite.id : undefined;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-950 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
          <p className="text-sm font-medium text-cyan-700">少年 AI 创造主题试听</p>
          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">{theme.title}</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">{theme.summary}</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div>
              <h2 className="text-lg font-semibold">这次试听会发生什么</h2>
              <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-600">{theme.description}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <h2 className="font-semibold">报名说明</h2>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                <li>小班互动，老师会邀请每个孩子表达。</li>
                <li>试听不承诺当场完成作品，重点是找到想继续做的方向。</li>
                <li>报名无需注册，提交后会获得安全报名链接。</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
          <h2 className="text-2xl font-semibold">预约试听</h2>
          {theme.sessions.length ? (
            <div className="mt-6">
              <TrialRegistrationForm
                themeId={theme.id}
                inviteLinkId={inviteLinkId}
                sessions={theme.sessions.map((session) => ({
                  id: session.id,
                  title: session.title,
                  startAt: session.startAt?.toISOString() ?? null,
                  endAt: session.endAt?.toISOString() ?? null,
                }))}
              />
            </div>
          ) : <p className="mt-4 text-slate-600">新的试听场次正在准备中，请稍后再来查看。</p>}
        </section>
      </div>
    </main>
  );
}
