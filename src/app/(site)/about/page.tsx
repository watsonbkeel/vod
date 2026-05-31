import Image from "next/image";
import { connection } from "next/server";
import { SiteHeader } from "@/components/site-header";
import { getSiteSettings } from "@/lib/site-settings";

export default async function AboutPage() {
  await connection();
  const settings = await getSiteSettings();
  const about = settings.about;
  return (
    <main className="min-h-screen bg-slate-50">
      <SiteHeader />
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:rounded-3xl">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-slate-100">
              <Image src={about.avatarImage} alt={about.avatarAlt} fill priority sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
            </div>
          </div>
          <div className="rounded-2xl bg-slate-950 p-5 text-white sm:rounded-3xl sm:p-6">
            <p className="text-sm text-emerald-200">{about.certificateEyebrow}</p>
            <h2 className="mt-2 text-xl font-semibold">{about.certificateTitle}</h2>
            <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-2xl bg-white">
              <Image src={about.certificateImage} alt={about.certificateAlt} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:rounded-3xl sm:p-12">
          <p className="text-sm font-medium text-emerald-700">{about.eyebrow}</p>
          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">{about.title}</h1>
          <p className="mt-6 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            {about.content}
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {about.cards.map((card) => (
              <div key={card.title} className="rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-100">
                <h2 className="font-semibold text-slate-950">{card.title}</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">{card.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-2xl bg-emerald-50 p-5 ring-1 ring-emerald-100 sm:mt-10 sm:rounded-3xl sm:p-6">
            <p className="text-sm font-medium text-emerald-800">{about.achievementsLabel}</p>
            <ul className="mt-4 grid gap-3 text-sm leading-6 text-slate-700">
              {about.achievements.map((item) => (
                <li key={item} className="rounded-2xl bg-white p-4">{item}</li>
              ))}
            </ul>
          </div>
          <div className="mt-8 rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-100 sm:mt-10 sm:rounded-3xl sm:p-6">
            <p className="text-sm font-medium text-cyan-700">{about.mediaLabel}</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">{about.mediaTitle}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">{about.mediaIntro}</p>
            <div className="mt-5 grid gap-4">
              {about.mediaReports.map((report) => (
                <article key={report.url} className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                    <span className="rounded-full bg-cyan-50 px-3 py-1 text-cyan-700">{report.source}</span>
                    <span>{report.publishedAt}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold leading-7 text-slate-950">{report.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{report.summary}</p>
                  <a href={report.url} target="_blank" rel="noreferrer" className="mt-4 inline-flex rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800">
                    查看原文
                  </a>
                </article>
              ))}
            </div>
          </div>
          <div className="mt-8 rounded-2xl bg-slate-950 p-5 text-white sm:mt-10 sm:rounded-3xl sm:p-6">
            <p className="text-sm text-emerald-200">{about.serviceLabel}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {about.serviceSteps.map((item) => (
                <div key={item} className="rounded-2xl bg-white/10 p-4 text-sm text-slate-100">{item}</div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
