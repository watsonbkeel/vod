import Image from "next/image";
import Link from "next/link";
import type { StudentProjectType } from "@prisma/client";
import { PurchaseBox } from "@/components/purchase-box";
import type { CourseDetail } from "@/lib/courses";
import { projectTypeLabel } from "@/lib/showcase";
import type { SiteConfig } from "@/lib/site-settings";

type ShowcaseProject = {
  title: string;
  slug: string;
  type: StudentProjectType;
  summary: string;
  coverImage: string;
  student: {
    displayName: string;
  };
};

type MainCourseDetailProps = {
  course: CourseDetail;
  settings: SiteConfig;
  signedIn: boolean;
  purchased: boolean;
  showcaseProjects: ShowcaseProject[];
};

function formatHkd(amountCents: number) {
  return `HKD ${(amountCents / 100).toLocaleString("en-HK", { maximumFractionDigits: 0 })}`;
}

function firstLessonSentence(summary: string | null) {
  const first = summary?.split(/[；。]/u)[0]?.trim();
  return first || "推进本节项目任务，完成一个可以看见的阶段成果。";
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="max-w-3xl">
      {eyebrow ? <p className="text-sm font-medium text-emerald-700">{eyebrow}</p> : null}
      <h2 className="mt-2 text-2xl font-semibold text-slate-950 sm:text-3xl">{title}</h2>
      {description ? <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">{description}</p> : null}
    </div>
  );
}

function PriceFacts({ course, content }: { course: CourseDetail; content: SiteConfig["mainCourseDetail"] }) {
  const lessonCount = course.outlineLessons.length || 8;

  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-200 pt-4 text-sm">
      <div>
        <dt className="text-slate-500">{content.durationLabel}</dt>
        <dd className="mt-1 font-semibold text-slate-950">{lessonCount}节 × 40分钟</dd>
      </div>
      <div>
        <dt className="text-slate-500">{content.validityLabel}</dt>
        <dd className="mt-1 font-semibold text-slate-950">{course.validityDays}天有效</dd>
      </div>
      <div>
        <dt className="text-slate-500">{content.ageRangeLabel}</dt>
        <dd className="mt-1 font-semibold text-slate-950">9–15岁</dd>
      </div>
      <div>
        <dt className="text-slate-500">{content.learningModeLabel}</dt>
        <dd className="mt-1 font-semibold text-slate-950">{content.learningMode}</dd>
      </div>
    </dl>
  );
}

function PricePanel({
  course,
  settings,
  signedIn,
  purchased,
  compact = false,
}: Pick<MainCourseDetailProps, "course" | "settings" | "signedIn" | "purchased"> & { compact?: boolean }) {
  const salePrice = formatHkd(course.priceCents);
  const regularPrice = formatHkd(course.regularPriceCents);
  const content = settings.mainCourseDetail;
  const lessonCount = course.outlineLessons.length || 8;

  return (
    <div className={`${compact ? "border border-slate-200 bg-white p-4 shadow-sm" : "border border-slate-200 bg-white p-5 shadow-sm"} rounded-lg`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-orange-700">{content.saleLabel}</p>
          <p className="mt-1 text-3xl font-semibold text-slate-950">{salePrice}</p>
          <p className="mt-1 text-sm text-slate-500 line-through">{content.regularPriceLabel} {regularPrice}</p>
        </div>
        <span className="shrink-0 border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
          {lessonCount}{content.availabilityBadgeSuffix}
        </span>
      </div>
      <div className="mt-4">
        <PriceFacts course={course} content={content} />
      </div>
      {course.lessons.length === 0 ? (
        <div className="mt-4 border-l-2 border-amber-400 bg-amber-50 px-3 py-2.5 text-sm leading-6 text-amber-950">
          <span className="font-semibold">{content.availabilityTitle}</span>
          {content.availabilityDescription}
        </div>
      ) : null}
      {!compact ? (
        <PurchaseBox
          courseId={course.id}
          signedIn={signedIn}
          purchased={purchased}
          settings={settings.global}
          compact={compact}
          ctaLabel={purchased ? content.ownedCtaLabel : content.signupCtaLabel}
        />
      ) : null}
    </div>
  );
}

export function MainCourseDetail({
  course,
  settings,
  signedIn,
  purchased,
  showcaseProjects,
}: MainCourseDetailProps) {
  const lessonCount = course.outlineLessons.length || 8;
  const content = settings.mainCourseDetail;

  return (
    <main className="min-h-screen bg-slate-50 pb-24 lg:pb-0">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="flex min-w-0 flex-col">
            <div className="order-5 mt-6 relative aspect-[16/9] overflow-hidden rounded-lg bg-slate-100 lg:order-1 lg:mt-0">
              <Image
                src={course.coverUrl ?? settings.home.heroImage}
                alt={content.coverAlt}
                fill
                priority
                sizes="(min-width: 1024px) 66vw, 100vw"
                className="object-cover"
              />
            </div>
            <p className="order-1 text-sm font-medium text-emerald-700 lg:order-2 lg:mt-6">{content.eyebrow}</p>
            <h1 className="order-2 mt-3 max-w-3xl text-3xl font-semibold leading-tight text-slate-950 sm:text-5xl lg:order-3">
              {content.title}
              <span className="mt-2 block text-xl font-medium text-slate-700 sm:text-3xl">{content.subtitle}</span>
            </h1>
            <p className="order-3 mt-5 max-w-3xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8 lg:order-4">
              {content.description}
            </p>
            <div className="order-4 mt-6 lg:hidden">
              <PricePanel course={course} settings={settings} signedIn={signedIn} purchased={purchased} compact />
            </div>
            <div className="order-6 mt-5 flex flex-wrap gap-2 lg:order-5">
              {content.resultBadges.map((item) => (
                <span key={item} className="border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700">
                  {item}
                </span>
              ))}
            </div>
            <Link
              href="#student-work"
              className="order-7 mt-5 inline-flex w-fit border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-slate-950 hover:text-slate-950 lg:order-6"
            >
              {content.viewStudentWorksLabel}
            </Link>
          </div>
          <aside className="hidden lg:sticky lg:top-20 lg:block">
            <PricePanel course={course} settings={settings} signedIn={signedIn} purchased={purchased} />
          </aside>
        </div>
      </div>

      <section id="student-work" className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <SectionHeading
            eyebrow={content.studentWorksEyebrow}
            title={content.studentWorksTitle}
            description={content.studentWorksDescription}
          />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {showcaseProjects.map((project) => (
              <article key={project.slug} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <Link href={`/projects/${project.slug}`} className="relative block aspect-[4/3] bg-slate-100">
                  <Image
                    src={project.coverImage}
                    alt={`${project.student.displayName}的作品：${project.title}`}
                    fill
                    sizes="(min-width: 1024px) 32vw, (min-width: 640px) 50vw, 100vw"
                    className="object-contain"
                  />
                </Link>
                <div className="p-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="bg-cyan-50 px-2.5 py-1 font-medium text-cyan-800">{projectTypeLabel(project.type)}</span>
                    <span className="text-slate-500">{project.student.displayName}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-slate-950">{project.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{project.summary}</p>
                  <Link href={`/projects/${project.slug}`} className="mt-4 inline-flex text-sm font-medium text-slate-800 hover:text-cyan-800">
                    查看作品详情
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <SectionHeading title={content.parentTitle} description={content.parentDescription} />
          <div className="mt-8 grid divide-y divide-slate-200 border-y border-slate-200 md:grid-cols-5 md:divide-x md:divide-y-0">
            {content.parentMilestones.map((milestone) => (
              <div key={milestone.label} className="px-4 py-5 first:pl-0 md:first:pl-0 md:last:pr-0">
                <p className="text-sm font-semibold text-emerald-700">{milestone.label}</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">{milestone.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <SectionHeading
            title={content.tracksTitle}
            description={content.tracksDescription}
          />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {content.tracks.map((track, index) => (
              <article key={track.label} className={`rounded-lg border bg-white p-6 ${index === 0 ? "border-teal-200" : "border-amber-200"}`}>
                <p className={`text-sm font-medium ${index === 0 ? "text-teal-700" : "text-amber-700"}`}>{track.label}</p>
                <h3 className="mt-2 text-xl font-semibold text-slate-950">{track.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{track.description}</p>
                <p className="mt-4 border-t border-slate-100 pt-4 text-sm leading-6 text-slate-700">{track.focus}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="course-plan" className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <SectionHeading
            eyebrow={`${lessonCount}节 × 40分钟`}
            title={content.roadmapTitle}
            description={content.roadmapDescription}
          />
          <div className="mt-8 grid gap-3 md:grid-cols-2">
            {course.outlineLessons.map((lesson) => {
              const lessonDetail = content.lessonOutputs[lesson.sortOrder - 1] ?? content.lessonOutputs[content.lessonOutputs.length - 1];

              return (
                <article key={lesson.id} className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-[40px_1fr_auto] sm:items-start">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-semibold text-slate-700 ring-1 ring-slate-200">
                    {lesson.sortOrder}
                  </span>
                  <div>
                    <h3 className="font-semibold text-slate-950">{lesson.title.replace(/^第1项目月·/, "")}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      <span className="font-medium text-slate-700">{content.lessonTaskLabel}</span>
                      {firstLessonSentence(lesson.summary)}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      <span className="font-medium text-slate-700">{content.lessonOutputLabel}</span>
                      {lessonDetail.output}
                    </p>
                  </div>
                  <span className="w-fit border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600">{lessonDetail.skill}</span>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <SectionHeading title={content.creationSpaceTitle} />
          <div className="mt-8 grid overflow-hidden rounded-lg border border-slate-200 bg-white md:grid-cols-3">
            {content.creationBreakdown.map((item) => (
              <div key={item.percentage} className="border-b border-slate-200 p-6 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0">
                <p className="text-3xl font-semibold text-emerald-700">{item.percentage}</p>
                <h3 className="mt-2 text-lg font-semibold text-slate-950">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-medium text-emerald-700">{content.teacherEyebrow}</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950 sm:text-3xl">{content.teacherTitle}</h2>
          </div>
          <div>
            <p className="text-base leading-7 text-slate-600">
              {content.teacherIntro}
            </p>
            <ul className="mt-6 grid gap-3 text-sm leading-6 text-slate-700 sm:grid-cols-2">
              {content.teacherHighlights.map((item) => (
                <li key={item} className="border-l-2 border-emerald-500 pl-3">{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <SectionHeading title={content.includedTitle} description={content.includedDescription} />
          <div className="mt-8 grid gap-x-8 gap-y-3 border-y border-slate-200 py-5 text-sm leading-6 text-slate-700 sm:grid-cols-2">
            {content.includedItems.map((item) => (
              <div key={item} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                <span>{item}</span>
              </div>
            ))}
          </div>
          {course.lessons.length === 0 ? (
            <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
              <strong>{content.availabilityTitle}</strong> {content.includedAvailabilityPrefix}{lessonCount}{content.availabilityBadgeSuffix}；{content.availabilityDescription}
            </div>
          ) : null}
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-2">
          <ContentList title={content.audienceTitle} items={content.audience} />
          <ContentList title={content.notForTitle} items={content.notFor} muted />
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <SectionHeading title={content.requirementsTitle} />
          <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-600">{content.requirements}</p>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <SectionHeading title={content.faqTitle} />
          <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
            {content.faq.map((item) => (
              <article key={item.question} className="py-5">
                <h3 className="font-semibold text-slate-950">{item.question}</h3>
                <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">{item.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-2">
          <ContentList title={content.purchaseNotesTitle} items={content.purchaseNotes} />
          <div>
            <h2 className="text-2xl font-semibold text-slate-950">{content.refundTitle}</h2>
            <p className="mt-5 text-sm leading-7 text-slate-600">{content.refundPolicy}</p>
          </div>
        </div>
      </section>

      <section id="signup" className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 sm:py-14 md:grid-cols-[1fr_360px] md:items-center">
          <div>
            <p className="text-sm font-medium text-emerald-200">{content.closingEyebrow}</p>
            <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">{content.closingTitle}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">{content.closingDescription}</p>
          </div>
          <div className="rounded-lg bg-white p-4 text-slate-950">
            <p className="text-sm text-slate-600">{content.saleLabel}</p>
            <p className="mt-1 text-3xl font-semibold">{formatHkd(course.priceCents)}</p>
            <PurchaseBox
              courseId={course.id}
              signedIn={signedIn}
              purchased={purchased}
              settings={settings.global}
              ctaLabel={purchased ? content.ownedCtaLabel : content.signupCtaLabel}
            />
          </div>
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white p-3 shadow-[0_-8px_24px_rgba(15,23,42,0.12)] lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-500">{content.saleLabel}</p>
            <p className="whitespace-nowrap text-lg font-semibold text-slate-950">{formatHkd(course.priceCents)}</p>
          </div>
          <div className="w-36 shrink-0">
            <PurchaseBox
              courseId={course.id}
              signedIn={signedIn}
              purchased={purchased}
              settings={settings.global}
              compact
              ctaLabel={purchased ? content.ownedCtaLabel : content.signupCtaLabel}
            />
          </div>
        </div>
      </div>
    </main>
  );
}

function ContentList({ title, items, muted = false }: { title: string; items: readonly string[]; muted?: boolean }) {
  return (
    <div>
      <h2 className="text-2xl font-semibold text-slate-950">{title}</h2>
      <ul className="mt-5 grid gap-3">
        {items.map((item) => (
          <li key={item} className={`border-l-2 pl-3 text-sm leading-6 ${muted ? "border-slate-300 text-slate-600" : "border-emerald-500 text-slate-700"}`}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
