import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "@prisma/client";
import { DEFAULT_SITE_CONFIG, mergeSiteConfigWithDefaults } from "../src/lib/site-content";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const COURSE_SLUG = "little-product-manager-ai-creation-8";
const COVER_URL = "/assets/images/courses/little-product-manager-ai-creation-starter-cover.png";

function cloneConfig<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function getActivatedConfig(existingMetadata: Prisma.JsonValue | null) {
  const config = mergeSiteConfigWithDefaults(cloneConfig(DEFAULT_SITE_CONFIG), existingMetadata) as typeof DEFAULT_SITE_CONFIG;

  return {
    ...config,
    global: {
      ...config.global,
      mainCourseSlug: COURSE_SLUG,
      regularPriceCents: 160000,
      slogan: "像产品经理一样，用 AI 把创意变成数字产品",
      siteTitle: "跟我练-AI创造｜小小产品经理·AI产品创造训练营",
      siteDescription:
        "面向 9-15 岁学生的少年产品经理训练营。孩子从发现问题开始，练习需求分析、产品规划、原型设计、AI 协作实现、测试迭代和作品表达，完成可演示的数字产品。",
      ogTitle: "小小产品经理·AI产品创造训练营｜用AI实现你的产品创意",
      ogDescription: "培养产品思维，用 AI 把创意变成可演示的数字产品。",
    },
    home: {
      ...config.home,
      eyebrow: "少年产品经理训练营 · 用AI实现产品创意",
      title: "像真正的产品经理一样，把想法做成数字产品",
      content:
        "孩子从发现问题开始，学习理解用户或玩家、分析需求、规划功能、设计原型、协作 AI 实现、测试迭代和发布复盘。每月完成一件可运行、可体验、可演示的数字产品；新生可获得工具、账号、项目框架与原型准备支持。",
      primaryCtaLabel: "查看训练营详情",
      primaryCtaHref: `/courses/${COURSE_SLUG}`,
      heroImage: COVER_URL,
      heroImageAlt: "小小产品经理AI产品创造训练营课程封面",
      trustBadges: ["9-15岁", "完整产品经理工作流", "新生入门准备支持", "工具与游戏双主线"],
      features: [
        {
          title: "产品经理工作流",
          description: "从问题发现、需求分析、产品规划、原型设计，到协作实现、测试迭代和发布复盘，完整走一遍真实项目流程。",
        },
        {
          title: "AI是你的开发协作团队",
          description: "孩子提出需求、做产品判断、检查结果并验收体验；AI 协助完成原型、内容和功能实现，重点培养判断力而非记忆语法。",
        },
        {
          title: "月月有作品",
          description: "每月完成一件可演示的数字产品，季度形成代表作，长期积累为年度毕业产品和个人作品集。",
        },
      ],
      trialNoticeTitle: "先看看孩子会怎样完成一个产品",
      trialNoticeText: "课程重视孩子如何发现问题、做选择、协作 AI 和验证结果，而不只是最终画面。可以先查看训练营详情和学生作品。",
      trialNoticeCtaLabel: "查看首个训练项目",
      trialNoticeCtaHref: `/courses/${COURSE_SLUG}#course-plan`,
      studentWorksCtaLabel: "查看学生作品案例",
      studentWorksCtaHref: "/projects",
      audienceLabel: "适合谁",
      audienceTitle: "适合想培养产品思维与创造能力的孩子",
      audience:
        "适合 9-15 岁、愿意观察生活问题、表达创意、规划方案并把想法做成数字产品的孩子。零基础可以开始；低龄新生可获得设备、账号和工具准备支持。",
      notAudience:
        "不适合只希望一键生成结果、完全不愿意参与测试和修改，或期待短期掌握全部技术工具的学习目标。课程重视持续创作、独立判断和作品表达。",
      coursesEyebrow: "长期成长课程",
      coursesTitle: "从一个产品项目开始，持续建立作品集",
    },
    courses: {
      ...config.courses,
      eyebrow: "课程中心",
      title: "用产品经理思维，把创意变成数字产品",
      content:
        "课程不是单纯学习技术工具，而是让孩子在一个个真实项目里练习发现问题、理解用户或玩家、规划功能或规则、协作 AI 实现、测试迭代和项目表达。",
      promoEyebrow: "当前主推",
      promoTitle: "小小产品经理·AI产品创造训练营",
      promoText: "{promoLabel} {price}，原价 {regularPrice}。首个训练项目完成 1 件可运行、可体验、可演示的数字产品。",
      promoServiceText: "新生可获得工具、账号、项目框架与原型准备支持，课程以项目制学习为主。",
    },
    courseDetail: {
      ...config.courseDetail,
      eyebrow: "少年产品经理训练营 · 用AI实现产品创意",
      badges: ["9-15岁", "产品经理工作流", "工具/游戏双主线", "项目制学习"],
      playableOutlineTitle: "当前可播放课时",
      outlineTitle: "课程安排",
      outlineIntro: "",
      outcomesTitle: "完成首个训练项目后，你将获得",
      outcomes: [
        "一件可以运行、体验或试玩，并能向同学和家长演示的 MVP 数字产品。",
        "一张项目立项卡和一张产品结构图或游戏规则图，练习把想法讲清楚。",
        "一次从问题或玩法出发，做需求分析、功能取舍和个性化设计的真实经历。",
        "一份 AI 协作记录，能说明如何提出需求、检查结果、发现问题和完成修改。",
        "一次邀请体验者、收集反馈、测试并迭代产品的实践。",
        "一份作品封面、演示和项目复盘记录，作为个人产品作品集的开始。",
      ],
      audienceTitle: "适合人群",
      audience: [
        "9-15岁，对生活工具、小游戏、AI 或数字产品创作感兴趣的孩子。",
        "零基础也可以开始，希望从真实项目中学习产品思维的孩子。",
        "希望孩子练习需求分析、用户体验、项目管理、AI协作与表达展示的家庭。",
        "愿意长期积累作品，而不是只完成一次性模板练习的学生。",
      ],
      notForTitle: "不适合人群",
      notFor: [
        "只希望 AI 一键生成、自己不愿意参与判断、测试和修改的学习目标。",
        "完全不愿意动手操作，或只想短期拿证书的学习目标。",
        "期待 8 节课完成复杂商业软件或高难度完整游戏的预期。",
        "无法准备电脑，或无法在首月安排基础工具与账号配置的家庭。",
      ],
      highlightsTitle: "课程特色",
      highlights: [
        "产品经理工作流：从问题发现、需求分析、产品规划、原型设计，到协作实现、测试迭代和发布复盘，完整走一遍真实项目流程。",
        "AI是你的开发协作团队：孩子提需求、做判断、检查并验收成果，AI 协助完成原型、内容和功能实现，重点培养产品判断力而不是记忆语法。",
        "不是套模板改颜色：每个项目按 50% 基础项目框架、30% 个性化设计、20% 自主挑战推进。",
        "月月有作品：每月完成可演示产品，季度形成代表作，年度形成毕业产品和个人数字作品集。",
      ],
      requirementsTitle: "学习前准备",
      requirements:
        "零基础可以开始。新生入门阶段会完成电脑、账号、工具、基础项目框架和产品创作流程准备。需要一台可联网的 Windows 或 Mac 电脑；9-11 岁学生建议家长协助完成前期设备和账号配置。",
      purchaseNotesTitle: "购买须知",
      purchaseNotes: [
        "8 节构成 1 个完整训练项目，交付目标是可运行、可体验、可演示的 MVP 数字产品。",
        "学生可在项目月开始选择工具产品线或数字游戏创造线；建议完成当月作品后再切换主线。",
        "老师提供基础项目框架、素材与任务模板，学生需要完成选题、需求、结构、个性化设计和至少一个自主挑战。",
        "课程重视孩子的创意、产品判断、测试和表达，不承诺竞赛获奖、升学录取或达到某一技术等级。",
        "课程有效期为365天，自支付成功并开通课程权益之日起计算。",
      ],
      refundTitle: "退款规则",
      refundPolicy:
        "课程包含数字内容和新生支持安排。购买后如未开始观看任何付费课时、未使用新生支持服务，可在购买后7日内申请退款；如已开始观看付费课时或已使用新生支持服务，原则上不支持无理由退款。重复支付或系统故障导致权益未开通等问题，经核实后可退款或补开权益。",
      faqTitle: "常见问题",
      faq: [
        {
          question: "这门课主要培养孩子什么能力？",
          answer: "课程重点培养产品思维、问题发现、需求分析、用户体验设计、AI协作、项目管理、测试迭代和项目表达能力。孩子会在真实项目中练习如何把一个想法变成可体验的数字产品。",
        },
        {
          question: "孩子不会编程，可以学吗？",
          answer: "完全可以。就像产品经理不需要独自完成全部技术实现一样，孩子主要学习如何发现问题、规划产品、表达需求、协作 AI、检查结果和改进体验。技术工具是实现创意的工具，不是入门门槛。",
        },
        {
          question: "和普通编程课有什么区别？",
          answer: "编程课通常重点学习语法、工具或算法；这门训练营重点学习怎样把想法变成产品，包括做什么、给谁用、如何设计、怎样测试、怎样迭代，以及如何借助 AI 完成协作实现。",
        },
        {
          question: "8节课能完成什么？",
          answer: "8节课的目标是一件可运行、可体验、可演示的 MVP 数字产品。老师提供基础项目框架和素材，孩子负责选题、需求、结构、个性化设计、测试和至少一个自主挑战。",
        },
        {
          question: "家长每月能看到什么？",
          answer: "家长会看到作品链接或二维码、封面、演示、项目复盘，以及孩子本月在问题发现、产品设计、AI协作、测试改进和表达上的成长记录，而不只是一个最终截图。",
        },
      ],
      sidebarNote:
        "本训练项目共8节，每节40分钟。课程安排和课时介绍以当前课程目录为准。支付成功后进入“我的课程”学习，售后邮箱：{supportEmail}",
    },
  };
}

async function main() {
  const course = await prisma.course.findUnique({
    where: { slug: COURSE_SLUG },
    select: { id: true, title: true },
  });

  if (!course) {
    throw new Error(`Course not found: ${COURSE_SLUG}`);
  }

  const existingSiteConfig = await prisma.siteContent.findUnique({
    where: { key: "site-config" },
    select: { metadata: true },
  });
  const config = getActivatedConfig(existingSiteConfig?.metadata ?? null);

  await prisma.$transaction([
    prisma.course.update({
      where: { id: course.id },
      data: {
        status: "published",
        sortOrder: 0,
        coverUrl: COVER_URL,
        validityDays: 365,
      },
    }),
    prisma.siteContent.upsert({
      where: { key: "site-config" },
      update: {
        title: config.global.siteTitle,
        content: config.global.siteDescription,
        metadata: config as Prisma.InputJsonValue,
      },
      create: {
        key: "site-config",
        title: config.global.siteTitle,
        content: config.global.siteDescription,
        metadata: config as Prisma.InputJsonValue,
      },
    }),
  ]);

  console.log(`Activated ${course.title} as the main course.`);
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Failed to activate the main course.");
    process.exit(1);
  });
