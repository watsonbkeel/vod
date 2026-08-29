import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MainCourseDetail } from "@/components/main-course-detail";
import { PurchaseBox } from "@/components/purchase-box";
import { SiteHeader } from "@/components/site-header";
import { getUserId } from "@/lib/auth/user";
import { getPublishedCourseBySlug } from "@/lib/courses";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { getPublicProjects } from "@/lib/showcase";
import { formatTemplate } from "@/lib/site-content";
import { getSiteSettings } from "@/lib/site-settings";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";

type CourseDetailPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ offering?: string; r?: string }>;
};

export default async function CourseDetailPage({ params, searchParams }: CourseDetailPageProps) {
  const { slug } = await params;
  const query = await searchParams;
  await connection();
  const [course, userId, settings] = await Promise.all([
    getPublishedCourseBySlug(slug),
    getUserId(),
    getSiteSettings(),
  ]);

  if (!course) {
    notFound();
  }

  const now = new Date();
  const entitlement = userId
    ? await prisma.courseEntitlement.findFirst({
        where: {
          userId,
          courseId: course.id,
          status: "active",
          startsAt: { lte: now },
          expiresAt: { gt: now },
        },
        select: { id: true },
      })
    : null;

  const detail = settings.courseDetail;
  const global = settings.global;
  const isMainCourse = course.slug === global.mainCourseSlug;
  const salePrice = formatMoney(course.priceCents, global.currencyPrefix);
  const regularPrice = formatMoney(course.regularPriceCents, global.currencyPrefix);
  const hasPromotion = course.regularPriceCents > course.priceCents;
  const serviceModel = isMainCourse ? "项目制学习" : global.serviceModel;
  const sidebarNote = isMainCourse
    ? detail.sidebarNote
    : "这里的课时数量按当前课程已上传并可播放的视频实时统计。支付成功后进入“我的课程”学习，售后邮箱：{supportEmail}";

  if (isMainCourse) {
    const publicProjects = await getPublicProjects();
    const selectedSlugs = ["class-diary", "ai-coding-tower-defense", "ai-warm-voice"];
    const selectedProjects = selectedSlugs
      .map((projectSlug) => publicProjects.find((project) => project.slug === projectSlug))
      .filter((project): project is (typeof publicProjects)[number] => Boolean(project));

    return (
      <>
        <SiteHeader />
        <MainCourseDetail
          course={course}
          settings={settings}
          signedIn={Boolean(userId)}
          purchased={Boolean(entitlement)}
          showcaseProjects={selectedProjects}
        />
      </>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <SiteHeader />
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
        <div className="min-w-0 space-y-6 sm:space-y-8">
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 sm:rounded-3xl">
            <div className="relative aspect-[16/9] bg-slate-900">
              <Image src={course.coverUrl ?? settings.home.heroImage} alt={formatTemplate(global.courseCoverAltText, { courseTitle: course.title })} fill priority sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover" />
            </div>
            <div className="p-5 sm:p-8">
            <p className="text-sm font-medium text-emerald-700">{detail.eyebrow}</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">{course.title}</h1>
            <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">{course.description}</p>
            <div className="mt-6 flex flex-wrap gap-2 text-sm">
              {detail.badges.map((item) => (
                <span key={item} className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">{item}</span>
              ))}
            </div>
            <Link href="/projects" className="mt-6 inline-flex border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-slate-950 hover:text-slate-950">
              查看学生作品案例
            </Link>
            </div>
          </div>
          {course.outlineLessons.length > 0 ? (
            <div id="course-plan" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:rounded-3xl sm:p-8">
              <h2 className="text-xl font-semibold text-slate-950 sm:text-2xl">{detail.outlineTitle}</h2>
              <div className="mt-6 grid gap-4">
                {course.outlineLessons.map((lesson) => (
                  <article key={lesson.title} className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
                    <div className="flex gap-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-sm font-semibold text-slate-600 ring-1 ring-slate-200">
                        {lesson.sortOrder}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-slate-950">{lesson.title}</h3>
                        {lesson.summary ? <p className="mt-2 text-sm leading-6 text-slate-600">{lesson.summary}</p> : null}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : null}
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:rounded-3xl sm:p-8">
            <h2 className="text-xl font-semibold text-slate-950 sm:text-2xl">{detail.playableOutlineTitle}</h2>
            <div className="mt-6 divide-y divide-slate-100">
              {course.lessons.map((lesson, index) => (
                <div key={lesson.id} className="flex items-center gap-4 py-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-600">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-medium text-slate-950">{lesson.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{lesson.summary ?? detail.emptyLessonSummary}</p>
                  </div>
                </div>
              ))}
              {course.lessons.length === 0 ? (
                <p className="py-4 text-sm leading-6 text-slate-500">{detail.emptyLessonSummary}</p>
              ) : null}
            </div>
          </div>
          {isMainCourse ? (
            <>
              <ContentSection title={detail.outcomesTitle} items={detail.outcomes} />
              <div className="grid gap-6 md:grid-cols-2">
                <ContentSection title={detail.audienceTitle} items={detail.audience} />
                <ContentSection title={detail.notForTitle} items={detail.notFor} />
              </div>
              <ContentSection title={detail.highlightsTitle} items={detail.highlights} />
              <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:rounded-3xl sm:p-8">
                <h2 className="text-xl font-semibold text-slate-950 sm:text-2xl">{detail.requirementsTitle}</h2>
                <p className="mt-4 leading-7 text-slate-600">{detail.requirements}</p>
              </div>
              <ContentSection title={detail.purchaseNotesTitle} items={detail.purchaseNotes} />
              <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:rounded-3xl sm:p-8">
                <h2 className="text-xl font-semibold text-slate-950 sm:text-2xl">{detail.refundTitle}</h2>
                <p className="mt-4 leading-7 text-slate-600">{detail.refundPolicy}</p>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:rounded-3xl sm:p-8">
                <h2 className="text-xl font-semibold text-slate-950 sm:text-2xl">{detail.faqTitle}</h2>
                <div className="mt-6 divide-y divide-slate-100">
                  {detail.faq.map((item) => (
                    <div key={item.question} className="py-5 first:pt-0 last:pb-0">
                      <h3 className="font-semibold text-slate-950">{item.question}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{item.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : null}
        </div>
        <aside className="h-fit rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:rounded-3xl sm:p-6 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-gradient-to-br from-slate-950 to-cyan-800 p-6 text-white">
            <p className="text-sm text-cyan-100">{course.promoLabel || detail.priceLabel}</p>
            <p className="mt-2 text-3xl font-bold sm:text-4xl">{salePrice}</p>
            {hasPromotion ? <p className="mt-2 text-sm text-slate-300 line-through">{detail.regularPriceLabel} {regularPrice}</p> : null}
            <p className="mt-3 text-sm text-slate-200">{detail.validityPrefix} {course.validity}</p>
          </div>
          <dl className="mt-6 space-y-3 text-sm text-slate-600">
            <div className="flex justify-between gap-4">
              <dt>{detail.lessonCountLabel}</dt>
              <dd className="font-medium text-slate-950">{course.lessonCount} {global.myCoursesPlayableLessonUnit}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>{detail.watchMethodLabel}</dt>
              <dd className="text-right font-medium text-slate-950">{detail.watchMethod}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>{detail.serviceModelLabel}</dt>
              <dd className="text-right font-medium text-slate-950">{serviceModel}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>{detail.ageRangeLabel}</dt>
              <dd className="text-right font-medium text-slate-950">{global.ageRange}</dd>
            </div>
          </dl>
          <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-xs leading-5 text-slate-500">
            {formatTemplate(sidebarNote, { supportEmail: global.supportEmail })}
          </div>
          <PurchaseBox
            courseId={course.id}
            offeringId={isChannelTrialEnabled() ? query.offering : undefined}
            registrationToken={isChannelTrialEnabled() ? query.r : undefined}
            signedIn={Boolean(userId)}
            purchased={Boolean(entitlement)}
            settings={settings.global}
          />
        </aside>
      </section>
    </main>
  );
}

function ContentSection({ title, items }: { title: string; items: readonly string[] }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:rounded-3xl sm:p-8">
      <h2 className="text-xl font-semibold text-slate-950 sm:text-2xl">{title}</h2>
      <ul className="mt-5 grid gap-3">
        {items.map((item) => (
          <li key={item} className="rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
