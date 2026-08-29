import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { DEFAULT_SITE_CONFIG, mergeSiteConfigWithDefaults } from "../src/lib/site-content";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const SOURCE_COURSE_SLUG = "little-product-manager-ai-creation-48";
const MONTHLY_PRICE_CENTS = 373000;
const COURSE_VALIDITY_DAYS = 365;
const WIDE_COVER_URL = "/assets/images/courses/shenzhen-ai-creation-long-program-wide.png";
const SQUARE_COVER_URL = "/assets/images/courses/shenzhen-ai-creation-long-program-square.png";

const MONTHS = [
  {
    month: 9,
    slug: "little-product-manager-ai-creation-september",
    title: "小产品经理·AI创造长训营｜9月：历史主题网页游戏",
    shortTitle: "9月：历史主题网页游戏",
    summary: "完成一款以抗战历史为主题、可以在线试玩和演示的网页游戏，练习史实核对、规则设计、AI协作和测试迭代。",
  },
  {
    month: 10,
    slug: "little-product-manager-ai-creation-october",
    title: "小产品经理·AI创造长训营｜10月：小派AI对话机器人",
    shortTitle: "10月：小派AI对话机器人",
    summary: "使用树莓派、麦克风和扬声器制作小派 AI 对话机器人，探索受控长期记忆、英语陪练和真实硬件协作。",
  },
  {
    month: 11,
    slug: "little-product-manager-ai-creation-november",
    title: "小产品经理·AI创造长训营｜11月：小派视觉定位",
    shortTitle: "11月：小派视觉定位",
    summary: "为小派增加摄像头和空间感知能力，让它完成指定目标的识别、方位判断和距离估算，形成可视化雷达反馈。",
  },
  {
    month: 12,
    slug: "little-product-manager-ai-creation-december",
    title: "小产品经理·AI创造长训营｜12月：小派云台指向",
    shortTitle: "12月：小派云台指向",
    summary: "在视觉定位基础上加入舵机云台和安全固定靶标反馈，理解 AI 如何连接感知、定位、控制与设备反馈。",
  },
] as const;

function cloneConfig<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function buildDescription(month: (typeof MONTHS)[number]) {
  return `这是“小产品经理·AI创造长训营”的 ${month.month} 月项目课，深圳线下授课，每周末半天连续学习 3 节课，每节约 40 分钟，共 12 节。${month.summary}本月课程会结合学生的基础、兴趣、家长意见、设备条件与课堂安全要求，在老师提供的基础工程、素材和任务模板上完成一个可运行、可体验、可展示的项目。学生负责选题、需求拆解、产品或玩法设计、AI协作、测试、修改和项目表达，不把 AI 当作一键生成工具。`;
}

async function main() {
  const sourceCourse = await prisma.course.findUnique({
    where: { slug: SOURCE_COURSE_SLUG },
    select: {
      id: true,
      lessons: {
        where: { status: { not: "hidden" } },
        orderBy: { sortOrder: "asc" },
        select: { title: true, summary: true, sortOrder: true, durationSec: true },
      },
    },
  });

  if (!sourceCourse) {
    throw new Error(`Source course not found: ${SOURCE_COURSE_SLUG}`);
  }

  if (sourceCourse.lessons.length !== 48) {
    throw new Error(`Expected 48 source lessons, received ${sourceCourse.lessons.length}.`);
  }

  const siteContent = await prisma.siteContent.findUnique({
    where: { key: "site-config" },
    select: { metadata: true },
  });
  const siteConfig = mergeSiteConfigWithDefaults(
    cloneConfig(DEFAULT_SITE_CONFIG),
    siteContent?.metadata ?? null,
  ) as typeof DEFAULT_SITE_CONFIG;

  await prisma.$transaction(async (tx) => {
    for (const [monthIndex, month] of MONTHS.entries()) {
      const monthLessons = sourceCourse.lessons.slice(monthIndex * 12, monthIndex * 12 + 12);
      const course = await tx.course.upsert({
        where: { slug: month.slug },
        update: {
          title: month.title,
          coverUrl: WIDE_COVER_URL,
          listCoverUrl: SQUARE_COVER_URL,
          summary: month.summary,
          description: buildDescription(month),
          priceCents: MONTHLY_PRICE_CENTS,
          regularPriceCents: MONTHLY_PRICE_CENTS,
          promoLabel: "月度课程价",
          validityDays: COURSE_VALIDITY_DAYS,
          status: "published",
          sortOrder: -100 + monthIndex,
        },
        create: {
          title: month.title,
          slug: month.slug,
          coverUrl: WIDE_COVER_URL,
          listCoverUrl: SQUARE_COVER_URL,
          summary: month.summary,
          description: buildDescription(month),
          priceCents: MONTHLY_PRICE_CENTS,
          regularPriceCents: MONTHLY_PRICE_CENTS,
          promoLabel: "月度课程价",
          validityDays: COURSE_VALIDITY_DAYS,
          status: "published",
          sortOrder: -100 + monthIndex,
        },
        select: { id: true },
      });

      for (const [lessonIndex, sourceLesson] of monthLessons.entries()) {
        const sortOrder = lessonIndex + 1;
        const existingLesson = await tx.lesson.findFirst({
          where: { courseId: course.id, sortOrder },
          select: { id: true },
        });

        if (existingLesson) {
          await tx.lesson.update({
            where: { id: existingLesson.id },
            data: {
              title: sourceLesson.title,
              summary: sourceLesson.summary,
              durationSec: sourceLesson.durationSec,
            },
          });
        } else {
          await tx.lesson.create({
            data: {
              courseId: course.id,
              title: sourceLesson.title,
              summary: sourceLesson.summary,
              sortOrder,
              durationSec: sourceLesson.durationSec,
              status: "draft",
            },
          });
        }
      }
    }

    await tx.course.update({
      where: { id: sourceCourse.id },
      data: { status: "archived" },
    });

    await tx.siteContent.update({
      where: { key: "site-config" },
      data: {
        metadata: {
          ...siteConfig,
          global: {
            ...siteConfig.global,
            mainCourseSlug: "little-product-manager-ai-creation-8",
            featuredCourseSlug: MONTHS[0].slug,
          },
          home: {
            ...siteConfig.home,
            primaryCtaHref: `/courses/${MONTHS[0].slug}`,
            heroImage: SQUARE_COVER_URL,
            heroImageAlt: `${MONTHS[0].title}课程封面`,
          },
          courses: {
            ...siteConfig.courses,
            promoEyebrow: "当前主推",
            promoTitle: MONTHS[0].title,
            promoText: `{promoLabel} {price}。本月完成${MONTHS[0].shortTitle}，共12节项目课。`,
            promoServiceText: "深圳线下授课，每周末半天连续3节；具体项目会结合学生基础、兴趣和家长意见在开课前确认。",
          },
        },
      },
    });
  });

  console.log(
    `Published ${MONTHS.length} monthly courses at HKD ${(MONTHLY_PRICE_CENTS / 100).toFixed(2)} each; archived ${SOURCE_COURSE_SLUG}.`,
  );
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Failed to split Shenzhen AI creation course.");
    process.exit(1);
  });
