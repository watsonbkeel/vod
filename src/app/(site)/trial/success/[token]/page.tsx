import Link from "next/link";
import { notFound } from "next/navigation";
import { isChannelTrialPublicEnabled } from "@/lib/channel-trial/feature-flags";
import { getTrialRegistrationByToken } from "@/lib/channel-trial/registrations";
import { prisma } from "@/lib/db";

export default async function TrialSuccessPage({ params }: { params: Promise<{ token: string }> }) {
  if (!isChannelTrialPublicEnabled()) notFound();
  const { token } = await params;
  const registration = await getTrialRegistrationByToken(prisma, token);
  if (!registration) notFound();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <section className="mx-auto max-w-2xl rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
        <p className="text-sm font-medium text-emerald-700">报名已提交</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-950">请保存这份试听信息</h1>
        <div className="mt-6 space-y-3 rounded-2xl bg-slate-50 p-5 text-slate-700">
          <p>报名编号：<strong className="text-slate-950">{registration.confirmationCode}</strong></p>
          <p>孩子：{registration.childName}</p>
          <p>主题：{registration.theme.title}</p>
          <p>场次：{registration.session.title}</p>
          {registration.session.startAt ? <p>时间：{registration.session.startAt.toLocaleString("zh-CN")}</p> : null}
          {registration.session.venue ? <p>地点：{registration.session.venue}</p> : null}
          {registration.session.venueDetails ? <p>到场说明：{registration.session.venueDetails}</p> : null}
        </div>
        <p className="mt-6 text-sm leading-6 text-slate-600">后续如需取消或申请改期，请使用下面的安全管理链接。请不要把链接公开转发。</p>
        {process.env.NEXT_PUBLIC_WATSON_WECHAT_ID || process.env.NEXT_PUBLIC_WATSON_WECHAT_QR_URL ? (
          <div className="mt-6 rounded-2xl bg-cyan-50 p-5 text-sm text-cyan-900">
            <p className="font-semibold">课前联系老师</p>
            {process.env.NEXT_PUBLIC_WATSON_WECHAT_ID ? <p className="mt-2">微信号：{process.env.NEXT_PUBLIC_WATSON_WECHAT_ID}</p> : null}
            {process.env.NEXT_PUBLIC_WATSON_WECHAT_QR_URL ? (
              // The QR URL is an operator-provided external asset and may not be in next/image remotePatterns.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={process.env.NEXT_PUBLIC_WATSON_WECHAT_QR_URL} alt="Watson 老师微信二维码" className="mt-4 h-40 w-40 rounded-xl bg-white object-contain p-2" />
            ) : null}
          </div>
        ) : null}
        <Link href={`/trial/manage/${token}`} className="mt-5 inline-block rounded-xl bg-slate-950 px-5 py-3 font-medium text-white">管理报名</Link>
      </section>
    </main>
  );
}
