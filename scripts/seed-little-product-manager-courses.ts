import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type CourseStatus, type LessonStatus } from "@prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const COURSE_COVER = "/assets/images/courses/ai-miniprogram-cover.png";
const LESSON_DURATION_SECONDS = 40 * 60;
const NEW_STUDENT_OFFLINE_LESSON_COUNT = 4;

type ProjectMonth = {
  month: number;
  phase: string;
  toolTheme: string;
  gameTheme: string;
  representativeWork?: string;
};

type CoursePackage = {
  slug: string;
  title: string;
  lessonCount: number;
  priceCents: number;
  regularPriceCents: number;
  sortOrder: number;
  summary: string;
};

const PROJECT_MONTHS: ProjectMonth[] = [
  {
    month: 1,
    phase: "第一阶段：模仿与完成",
    toolTheme: "我的心情日记本",
    gameTheme: "极速点击挑战",
  },
  {
    month: 2,
    phase: "第一阶段：模仿与完成",
    toolTheme: "习惯打卡挑战",
    gameTheme: "无尽跑酷",
  },
  {
    month: 3,
    phase: "第一阶段：模仿与完成",
    toolTheme: "个人成长记录助手",
    gameTheme: "闯关挑战游戏",
    representativeWork: "第一季度代表作：把前两个月学到的功能、反馈与个性化设计整合为一件更完整的作品。",
  },
  {
    month: 4,
    phase: "第二阶段：设计与改造",
    toolTheme: "校园或城市旅行导览",
    gameTheme: "迷宫冒险",
  },
  {
    month: 5,
    phase: "第二阶段：设计与改造",
    toolTheme: "背单词小助手",
    gameTheme: "轻量卡牌对战",
  },
  {
    month: 6,
    phase: "第二阶段：设计与改造",
    toolTheme: "AI 学习助手",
    gameTheme: "AI 剧情冒险",
    representativeWork: "第二季度代表作：根据用户或玩家反馈完成一次功能取舍与迭代，形成可演示的升级作品。",
  },
  {
    month: 7,
    phase: "第三阶段：独立与创新",
    toolTheme: "AI 旅行计划师",
    gameTheme: "我的电子宠物",
  },
  {
    month: 8,
    phase: "第三阶段：独立与创新",
    toolTheme: "阅读与知识卡片",
    gameTheme: "横版平台冒险",
  },
  {
    month: 9,
    phase: "第三阶段：独立与创新",
    toolTheme: "智能学习计划器",
    gameTheme: "轻量塔防挑战",
    representativeWork: "第三季度代表作：学生自主确定部分功能和制作顺序，完成相对独立的产品或游戏 MVP。",
  },
  {
    month: 10,
    phase: "第四阶段：作品集与发布",
    toolTheme: "校园失物招领",
    gameTheme: "密室解谜",
  },
  {
    month: 11,
    phase: "第四阶段：作品集与发布",
    toolTheme: "生活习惯观察助手",
    gameTheme: "音乐节奏挑战",
  },
  {
    month: 12,
    phase: "第四阶段：作品集与发布",
    toolTheme: "我的独立产品",
    gameTheme: "我的独立游戏",
    representativeWork: "年度毕业作品：选择一条主线完成一件可运行、可体验、可演示，并能代表个人创作能力的毕业作品。",
  },
];

const COURSE_PACKAGES: CoursePackage[] = [
  {
    slug: "little-product-manager-ai-creation-8",
    title: "小小产品经理·AI创造项目班｜1个主题作品",
    lessonCount: 8,
    regularPriceCents: 160000,
    priceCents: 128000,
    sortOrder: 10,
    summary: "8 节完成 1 个可运行、可体验、可演示的 MVP 数字作品，适合第一次体验 AI 创作项目流程。",
  },
  {
    slug: "little-product-manager-ai-creation-24",
    title: "小小产品经理·AI创造项目班｜季度作品集",
    lessonCount: 24,
    regularPriceCents: 480000,
    priceCents: 384000,
    sortOrder: 11,
    summary: "24 节完成 3 个月度作品和 1 个季度代表作，从跟着完成走向主动改造，形成基础作品集。",
  },
  {
    slug: "little-product-manager-ai-creation-48",
    title: "小小产品经理·AI创造项目班｜半年独立创作",
    lessonCount: 48,
    regularPriceCents: 960000,
    priceCents: 768000,
    sortOrder: 12,
    summary: "48 节完成 6 个月度作品和 2 个季度代表作，练习需求判断、AI 协作、测试迭代与项目表达。",
  },
  {
    slug: "little-product-manager-ai-creation-96",
    title: "小小产品经理·AI创造项目班｜年度毕业作品集",
    lessonCount: 96,
    regularPriceCents: 1920000,
    priceCents: 1536000,
    sortOrder: 13,
    summary: "96 节完成 12 个月度作品、4 个季度代表作和 1 个年度毕业产品，建立个人数字作品集。",
  },
];

function monthLabel(month: number) {
  return `第${month}项目月`;
}

function trackSummary(project: ProjectMonth) {
  return `工具线：${project.toolTheme}；游戏线：${project.gameTheme}。学生在项目月开始选择一条主线，完成当月作品后才建议切换。`;
}

function buildLessonTitle(project: ProjectMonth, lessonInMonth: number) {
  const titles = [
    "主题案例与项目拆解",
    "项目立项卡",
    "产品结构或游戏机制",
    "原型与规则设计",
    "核心功能实现",
    "内容与个性化",
    "测试、调试与迭代",
    "发布、展示与复盘",
  ];

  return `${monthLabel(project.month)}·第${lessonInMonth}课｜${titles[lessonInMonth - 1]}`;
}

function buildLessonSummary(project: ProjectMonth, lessonInMonth: number) {
  const track = trackSummary(project);
  const phase = `${project.phase}。`;
  const levelNote = "基础任务保证作品可运行；进阶任务增加功能、内容或规则；挑战任务由学生提出并验证一个自主扩展。";
  const aiNote = "保留 AI 提示词与修改记录，说明 AI 的帮助、发现的问题和自己的判断。";

  const onlineSummaries = [
    `线上：拆解案例，明确产品要解决的问题或游戏好玩的原因；${track}`,
    `线上：完成目标用户或目标玩家、使用场景、核心目标和一句话介绍；${track}`,
    `线上：梳理页面和用户流程，或核心循环、操作、得分与失败规则；${track}`,
    `线上：完成产品原型或游戏规则图，确定本月的 50% 基础框架、30% 个性化设计和 20% 自主挑战；${track}`,
    `线上：在基础工程上实现核心流程，练习向 AI 描述背景、拆分任务、验证生成结果；${track}`,
    `线上：补充学生自主选择的主题、内容、视觉、角色、关卡或扩展功能；${track}`,
    `线上：邀请同学或家长体验，记录 Bug、理解障碍、难度或功能取舍，并完成一次迭代；${track}`,
    `线上：完成作品链接或二维码、封面、1 分钟演示、项目复盘卡和个人作品集记录；${track}`,
  ];

  if (project.month === 1 && lessonInMonth <= NEW_STUDENT_OFFLINE_LESSON_COUNT) {
    const offlineSummaries = [
      `线下：检查设备与账号，完成工具安装、基础工程和 AI 创作安全说明，同时从案例中发现一个真实问题或互动目标；${track}`,
      `线下：完成账号和环境验证，填写项目立项卡，明确给谁使用、解决什么问题或玩家如何获胜；${track}`,
      `线下：在老师支持下创建项目模板，认识页面、文件或画布工作流，搭出产品结构或游戏机制；${track}`,
      `线下：完成第一版原型和首个互动界面，确认后续线上协作方式、素材位置与 AI 使用记录要求；${track}`,
    ];

    return `${offlineSummaries[lessonInMonth - 1]} ${phase}${levelNote} ${aiNote}`;
  }

  const representative = project.representativeWork && lessonInMonth >= 7 ? ` ${project.representativeWork}` : "";
  return `${onlineSummaries[lessonInMonth - 1]} ${phase}${levelNote} ${aiNote}${representative}`;
}

function buildLessons(lessonCount: number) {
  const projectMonths = PROJECT_MONTHS.slice(0, lessonCount / 8);

  return projectMonths.flatMap((project) =>
    Array.from({ length: 8 }, (_, index) => {
      const lessonInMonth = index + 1;
      const sortOrder = (project.month - 1) * 8 + lessonInMonth;

      return {
        title: buildLessonTitle(project, lessonInMonth),
        summary: buildLessonSummary(project, lessonInMonth),
        sortOrder,
        durationSec: LESSON_DURATION_SECONDS,
        status: "draft" as LessonStatus,
      };
    }),
  );
}

function buildDescription(coursePackage: CoursePackage) {
  const projectCount = coursePackage.lessonCount / 8;
  const representativeCount = Math.floor(projectCount / 3);

  return `这是一门以真实项目为主线的 AI 创造长期课程，不是单纯的语法练习课。学生每个项目月在工具产品线或数字游戏创造线中选择一条主线，在老师准备的基础工程、素材与任务模板上完成一个可运行、可体验、可演示的 MVP 数字作品。每个项目按 50% 基础框架、30% 个性化设计、20% 自主挑战推进，重点评价孩子的创意、产品判断、AI 协作、测试迭代和表达，而不只看写了多少代码。${coursePackage.lessonCount} 节对应 ${projectCount} 个月度作品${representativeCount > 0 ? `、${representativeCount} 个阶段代表作` : ""}。新生在第一个项目月前四节线下完成设备、账号、工具、模板和原型准备，之后以线上项目制作为主；每月形成项目立项卡、结构或规则图、可体验作品、封面、演示、复盘卡、AI 使用记录和家长成长反馈。`;
}

async function upsertCourse(coursePackage: CoursePackage) {
  const courseData = {
    title: coursePackage.title,
    slug: coursePackage.slug,
    coverUrl: COURSE_COVER,
    summary: coursePackage.summary,
    description: buildDescription(coursePackage),
    priceCents: coursePackage.priceCents,
    regularPriceCents: coursePackage.regularPriceCents,
    promoLabel: "新班优惠",
    validityDays: 365,
    status: "draft" as CourseStatus,
    sortOrder: coursePackage.sortOrder,
  };

  const course = await prisma.course.upsert({
    where: { slug: coursePackage.slug },
    update: courseData,
    create: courseData,
  });

  const lessons = buildLessons(coursePackage.lessonCount);
  const validSortOrders = lessons.map((lesson) => lesson.sortOrder);

  for (const lesson of lessons) {
    const existingLesson = await prisma.lesson.findFirst({
      where: {
        courseId: course.id,
        sortOrder: lesson.sortOrder,
      },
      select: { id: true },
    });

    if (existingLesson) {
      await prisma.lesson.update({
        where: { id: existingLesson.id },
        data: lesson,
      });
    } else {
      await prisma.lesson.create({
        data: {
          ...lesson,
          courseId: course.id,
        },
      });
    }
  }

  await prisma.lesson.deleteMany({
    where: {
      courseId: course.id,
      sortOrder: { notIn: validSortOrders },
    },
  });

  return {
    slug: course.slug,
    title: course.title,
    lessons: lessons.length,
  };
}

async function main() {
  const results = [];

  for (const coursePackage of COURSE_PACKAGES) {
    results.push(await upsertCourse(coursePackage));
  }

  console.table(results);
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
