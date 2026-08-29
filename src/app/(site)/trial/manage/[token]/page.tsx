import { notFound } from "next/navigation";
import { TrialManageActions } from "@/components/trial-manage-actions";
import { isChannelTrialPublicEnabled } from "@/lib/channel-trial/feature-flags";
import { getTrialRegistrationByToken } from "@/lib/channel-trial/registrations";
import { prisma } from "@/lib/db";

export default async function TrialManagePage({ params }: { params: Promise<{ token: string }> }) {
  if (!isChannelTrialPublicEnabled()) notFound();
  const { token } = await params;
  const registration = await getTrialRegistrationByToken(prisma, token);
  if (!registration) notFound();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <section className="mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
        <h1 className="text-2xl font-bold">管理试听报名</h1>
        <p className="mt-3 text-slate-600">{registration.childName} · {registration.session.title}</p>
        <p className="mt-2 text-sm text-slate-500">报名编号：{registration.confirmationCode}</p>
        <TrialManageActions token={token} status={registration.status} />
      </section>
    </main>
  );
}
