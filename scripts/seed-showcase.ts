import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type StudentProjectType } from "@prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const works: Array<{
  student: {
    slug: string;
    displayName: string;
    ageRange: string;
    learningDuration: string;
    intro: string;
  };
  project: {
    slug: string;
    title: string;
    type: StudentProjectType;
    summary: string;
    content: string;
    coverImage: string;
    techStack: string[];
    highlights: string[];
    studentThoughts: string;
    publishedAt: Date;
  };
}> = [
  {
    student: {
      slug: "xiaoming-case",
      displayName: "小明同学（化名）",
      ageRange: "9-11岁",
      learningDuration: "完成项目学习",
      intro: "喜欢把校园里观察到的事情做成可以体验的小程序。这份展示使用化名，作品信息已做隐私处理。",
    },
    project: {
      slug: "class-diary",
      title: "Class Diary",
      type: "miniprogram",
      summary: "围绕班级日记和情绪表达场景设计的作品，把内容发布、展示与互动串成一个完整体验。",
      content: "这是一份围绕班级日记场景完成的小程序作品。学生从“同学怎样安全地记录和表达想法”这个问题出发，梳理了内容发布、日记展示和互动反馈等基础功能。\n\n在制作过程中，重点练习了页面结构、表单输入、内容列表和用户体验表达。作品也提醒我们：做面向同学的产品时，要同时考虑功能、隐私和使用边界。",
      coverImage: "/assets/images/student-works/class-diary.png",
      techStack: ["微信小程序", "页面设计", "AI 协作"],
      highlights: ["从真实校园表达场景出发设计功能", "把内容提交、展示和互动拆分为清晰流程", "在作品介绍中体现隐私与责任意识"],
      studentThoughts: "以前我只会体验小程序，现在开始思考一个功能为什么要这样设计。",
      publishedAt: new Date("2026-07-08T12:00:00.000Z"),
    },
  },
  {
    student: {
      slug: "xiaoyu-case",
      displayName: "小宇同学（化名）",
      ageRange: "9-11岁",
      learningDuration: "完成项目学习",
      intro: "对学习工具很感兴趣，希望把自己觉得麻烦的学习步骤变得更清楚、更好操作。",
    },
    project: {
      slug: "word-easy",
      title: "单词好简单",
      type: "miniprogram",
      summary: "围绕英语单词学习设计的练习型小程序，尝试把学习任务拆成更容易完成的功能步骤。",
      content: "这件作品从“背单词时怎样更容易开始”出发，尝试将学习任务拆分为简单、连续的练习步骤。\n\n学生在过程中练习了从用户需求出发思考页面和功能，也开始理解一个学习工具不只是放内容，还要让使用者愿意持续使用。",
      coverImage: "/assets/images/student-works/word-easy.png",
      techStack: ["微信小程序", "学习工具", "功能拆解"],
      highlights: ["从学习中的真实困难找到作品方向", "把任务拆成容易操作的小步骤", "关注学习工具的清晰表达与持续使用"],
      studentThoughts: "做完以后我发现，原来我也可以把自己遇到的问题变成一个小程序。",
      publishedAt: new Date("2026-07-12T12:00:00.000Z"),
    },
  },
  {
    student: {
      slug: "xiaoran-case",
      displayName: "小然同学（化名）",
      ageRange: "12-15岁",
      learningDuration: "完成项目学习",
      intro: "喜欢研究游戏规则，也愿意把复杂的玩法拆成别人可以理解和体验的交互。",
    },
    project: {
      slug: "ai-coding-tower-defense",
      title: "AI编程教育塔防小程序",
      type: "game",
      summary: "把塔防游戏机制和编程学习结合起来，尝试让学习任务通过规则、选择和反馈变得更有参与感。",
      content: "这是一件将游戏机制和学习主题结合的作品。学生先梳理了塔防玩法中的目标、规则、挑战和反馈，再尝试把这些元素转化为可体验的学习场景。\n\n作品的重点不只是“做一个游戏”，更是练习如何把复杂规则讲清楚，并通过交互让使用者理解下一步可以做什么。",
      coverImage: "/assets/images/student-works/tower-defense.png",
      techStack: ["微信小程序", "游戏规则", "交互设计"],
      highlights: ["把游戏机制转化为清晰的学习交互", "练习目标、规则与反馈的产品表达", "让作品既可以体验，也可以讲清设计思路"],
      studentThoughts: "我最喜欢想规则，也学会了规则不能只自己看得懂。",
      publishedAt: new Date("2026-07-16T12:00:00.000Z"),
    },
  },
  {
    student: {
      slug: "xiaoxin-case",
      displayName: "小心同学（化名）",
      ageRange: "12-15岁",
      learningDuration: "完成项目学习",
      intro: "关注日常表达和朋友之间的沟通，希望用作品让一句关心更容易被认真传达。",
    },
    project: {
      slug: "ai-warm-voice",
      title: "AI暖心留声机",
      type: "miniprogram",
      summary: "面向情绪表达和留言场景的小程序，体现学生对用户、内容和交互反馈的理解。",
      content: "这件作品围绕“怎样把一句关心更好地留下来”展开。学生从留言、收听和回应等使用场景出发，思考了内容如何被看见、被理解，以及用户在表达时需要什么样的提示和反馈。\n\n在学习过程中，学生练习了从用户感受出发设计功能，也认识到一份温暖的产品体验来自清晰、克制和尊重。",
      coverImage: "/assets/images/student-works/warm-voice.png",
      techStack: ["微信小程序", "用户体验", "AI 协作"],
      highlights: ["从情绪表达场景出发理解用户需要", "关注内容、交互和反馈之间的关系", "用功能表达关心，同时保留清晰边界"],
      studentThoughts: "我希望别人打开这个作品的时候，会觉得有人认真听见了自己的话。",
      publishedAt: new Date("2026-07-20T12:00:00.000Z"),
    },
  },
];

async function main() {
  for (const [index, item] of works.entries()) {
    const student = await prisma.studentPortfolio.upsert({
      where: { slug: item.student.slug },
      update: {
        ...item.student,
        completedCourses: 1,
        featured: true,
        published: true,
        sortOrder: index + 1,
      },
      create: {
        ...item.student,
        completedCourses: 1,
        featured: true,
        published: true,
        sortOrder: index + 1,
      },
    });

    await prisma.studentProject.upsert({
      where: { slug: item.project.slug },
      update: {
        ...item.project,
        studentId: student.id,
        images: [item.project.coverImage],
        qrCodeUrl: item.project.coverImage,
        featured: true,
        published: true,
        sortOrder: index + 1,
      },
      create: {
        ...item.project,
        studentId: student.id,
        images: [item.project.coverImage],
        qrCodeUrl: item.project.coverImage,
        featured: true,
        published: true,
        sortOrder: index + 1,
      },
    });
  }
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
