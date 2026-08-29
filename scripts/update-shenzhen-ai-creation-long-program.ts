import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type LessonStatus } from "@prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const COURSE_SLUG = "little-product-manager-ai-creation-48";
const LESSON_DURATION_SECONDS = 40 * 60;
const MONTHLY_PRICE_CNY = 3200;
const CNY_TO_HKD_RATE = 1.165625;
const TOTAL_PRICE_HKD = Math.round(MONTHLY_PRICE_CNY * 4 * CNY_TO_HKD_RATE * 100) / 100;

type LessonDraft = {
  title: string;
  summary: string;
};

type ProjectMonth = {
  name: string;
  outcome: string;
  lessons: LessonDraft[];
};

const PROJECT_MONTHS: ProjectMonth[] = [
  {
    name: "第1月｜抗战历史主题网页射击游戏",
    outcome: "完成一款可在线试玩的历史情境网页游戏，并留下史实来源、AI 协作记录和项目复盘。",
    lessons: [
      {
        title: "第1课｜开营、设备准备与历史主题选择",
        summary: "完成开发环境与 AI 工具准备，认识课程安全和协作规则；从“九一八事变北大营”或“淞沪会战四行仓库保卫战”中选择个人创作场景，确定本月作品方向。",
      },
      {
        title: "第2课｜历史资料核对与游戏叙事边界",
        summary: "用可靠资料核对人物、地点和时间线，完成故事梗概与史实来源卡；明确作品采用非血腥、非写实的表达方式，重点呈现历史背景、守护目标和团队协作。",
      },
      {
        title: "第3课｜游戏立项与核心玩法设计",
        summary: "确定玩家目标、操作方式、胜负条件和一局游戏的核心循环，完成游戏立项卡与玩法流程图。",
      },
      {
        title: "第4课｜网页游戏基础工程与场景原型",
        summary: "在基础工程中搭建场景、角色和界面原型，学习把画面、文本和交互需求清楚地交给 AI 协作实现。",
      },
      {
        title: "第5课｜角色移动、瞄点与互动反馈",
        summary: "完成基础移动、指向和互动反馈；重点学习输入事件、坐标、动画反馈与游戏体验，不涉及真实武器制作或现实伤害表达。",
      },
      {
        title: "第6课｜目标、碰撞与任务状态",
        summary: "实现指定目标、碰撞判定、任务进度、失败与重试等核心状态，让游戏能够完成一轮清晰的任务体验。",
      },
      {
        title: "第7课｜关卡目标、得分与难度设计",
        summary: "设计关卡目标、得分规则、资源限制和难度变化，练习让游戏有挑战但不会让玩家无从下手。",
      },
      {
        title: "第8课｜AI 素材协作与个人场景表达",
        summary: "围绕个人选择的历史场景补充非血腥视觉、说明文字、角色设定和 UI 风格；记录 AI 给出的方案与自己的修改理由。",
      },
      {
        title: "第9课｜声音、提示与历史信息呈现",
        summary: "补充音效、操作提示、历史背景卡和关卡引导，学习如何让信息服务于体验，而不是堆砌内容。",
      },
      {
        title: "第10课｜试玩测试与史实复核",
        summary: "邀请同学试玩，检查操作、节奏、难度和说明是否清楚；再次核对历史表述，修正不准确或容易误解的内容。",
      },
      {
        title: "第11课｜修复、优化与发布准备",
        summary: "根据测试记录修复关键问题，完成封面、作品说明、试玩链接和 1 分钟演示脚本。",
      },
      {
        title: "第12课｜作品展示与第1月复盘",
        summary: "完成网页游戏演示，说明场景选择、史实依据、核心玩法、AI 协作过程与下一版优化方向，形成第1月作品档案。",
      },
    ],
  },
  {
    name: "第2月｜小派：具备长期记忆的 AI 对话机器人",
    outcome: "完成可语音对话的桌面机器人原型，并实现受控的长期记忆与英语陪练体验。",
    lessons: [
      {
        title: "第1课｜机器人项目立项与硬件安全",
        summary: "认识树莓派、麦克风、扬声器等模块的作用，完成项目目标与使用场景选择；确认供电、线材、隐私和课堂操作规则。",
      },
      {
        title: "第2课｜硬件清单、连接与开机检查",
        summary: "在老师指导下完成基础连接与开机检查，了解每个部件为何存在；具体型号、统一配发与材料费用以开课前清单为准。",
      },
      {
        title: "第3课｜系统与音频输入输出测试",
        summary: "完成系统基础设置，分别测试麦克风输入和扬声器输出，记录声音延迟、噪声和常见问题。",
      },
      {
        title: "第4课｜语音转文字与文字转语音",
        summary: "让小派能够听懂一句话并说出回应，理解语音识别、对话模型和语音合成在产品中的分工。",
      },
      {
        title: "第5课｜设计小派的角色与对话边界",
        summary: "确定机器人名字、性格、回答方式和不能处理的问题；学习让 AI 对话保持友好、适龄、不过度承诺。",
      },
      {
        title: "第6课｜实现基础对话流程",
        summary: "搭建“听见—理解—回答—说出”的完整流程，练习拆解问题、读取报错和验证 AI 生成的代码或配置。",
      },
      {
        title: "第7课｜长期记忆：保存什么、不保存什么",
        summary: "设计受控记忆卡：只记录学习偏好、已练习主题和学生主动确认的信息；不把敏感个人信息写入长期记忆。",
      },
      {
        title: "第8课｜英语陪练模式设计",
        summary: "把小派设计为英语陪练伙伴：根据学生兴趣选择话题、听力材料或英语故事，并建立难度和鼓励反馈规则。",
      },
      {
        title: "第9课｜口语、听力与故事互动",
        summary: "完成至少一个英语练习流程，例如跟读、问答、复述或故事互动；让机器人能够给出温和、具体的练习建议。",
      },
      {
        title: "第10课｜对话质量、隐私与故障测试",
        summary: "测试噪声环境、听不清、答非所问、网络异常和不合适输入等情况，补充退出、重试和人工求助提示。",
      },
      {
        title: "第11课｜外观、演示脚本与产品说明",
        summary: "完成桌面摆放或外观表达、功能说明和演示脚本，明确哪些功能由学生完成、哪些由 AI 协作完成。",
      },
      {
        title: "第12课｜小派发布与第2月复盘",
        summary: "演示小派的语音对话、记忆和英语陪练体验，完成作品视频、项目复盘和下一月“让机器人看见”的需求清单。",
      },
    ],
  },
  {
    name: "第3月｜小派视觉与空间感知",
    outcome: "让小派能够在指定课堂目标中完成“看见—识别—定位—距离估算”，形成可视化雷达反馈。",
    lessons: [
      {
        title: "第1课｜视觉感知项目拆解与隐私规则",
        summary: "明确本月目标是识别指定静态物体、颜色标记或教学卡片，不采集人脸、不追踪同学；完成“看见—识别—定位”流程图。",
      },
      {
        title: "第2课｜摄像头安装、画面与光线测试",
        summary: "在老师指导下连接摄像头，检查视角、清晰度、光线和画面延迟，完成摄像头测试记录。",
      },
      {
        title: "第3课｜指定目标与识别规则设计",
        summary: "选择课堂专用目标，例如颜色块、标识卡或固定物件，设计标签、识别条件和误判时的处理方式。",
      },
      {
        title: "第4课｜首次目标识别",
        summary: "让小派在画面中识别指定目标，理解置信度、误识别和不同环境对 AI 结果的影响。",
      },
      {
        title: "第5课｜画面坐标与左右方位",
        summary: "把识别到的目标位置转换为左、中、右等易理解方位，完成第一版方向提示。",
      },
      {
        title: "第6课｜方位稳定与多目标选择",
        summary: "处理目标移动、画面抖动和多个目标同时出现的情况，学习如何设定优先级与稳定判断。",
      },
      {
        title: "第7课｜超声波距离估算基础",
        summary: "认识超声波传感器的用途，在固定课堂环境中估算近距离范围；理解它只能提供环境测量参考，不用于人员监测。",
      },
      {
        title: "第8课｜纯视觉距离估算思路",
        summary: "通过已知尺寸、画面比例或固定标记理解视觉距离估算的基本思路，并比较它与超声波结果的差异。",
      },
      {
        title: "第9课｜融合方位与距离的雷达界面",
        summary: "把目标名称、左右方位、距离范围和置信度显示为简易雷达或状态面板，让结果可以被读懂。",
      },
      {
        title: "第10课｜精度测试与校准",
        summary: "设计多组固定目标测试，记录不同光线、角度和距离下的误差，提出校准和改进方案。",
      },
      {
        title: "第11课｜从识别到定位的完整演练",
        summary: "完成“看见—识别—定位—显示”的端到端演练，检查异常状态、停止条件和数据不保存原则。",
      },
      {
        title: "第12课｜空间感知作品展示与第3月复盘",
        summary: "展示小派识别指定课堂目标、判断方位和估算距离的过程，形成测试表、演示视频与第4月云台控制需求。",
      },
    ],
  },
  {
    name: "第4月｜小派云台指向与安全目标反馈",
    outcome: "完成“发现—定位—稳定指向—固定靶标反馈”的课堂闭环演示，理解 AI 如何连接感知与设备控制。",
    lessons: [
      {
        title: "第1课｜控制闭环设计与安全边界",
        summary: "把上一月的视觉定位结果转化为控制需求，明确本月仅对专用静态靶标或标记卡进行演示，不使用弹射物，不面向人或动物。",
      },
      {
        title: "第2课｜云台与舵机结构认识",
        summary: "认识云台、舵机、限位与供电的作用，在老师指导下完成基础安装，了解机械结构与软件控制的关系。",
      },
      {
        title: "第3课｜舵机校准与安全角度限制",
        summary: "设置安全活动范围和初始位置，完成缓慢、可控的左右与上下转动测试，避免过冲和线材拉扯。",
      },
      {
        title: "第4课｜从画面方位到云台角度",
        summary: "理解如何把画面中的左中右、上下位置转换为云台调整方向，完成第一版方位映射表。",
      },
      {
        title: "第5课｜稳定指向与平滑控制",
        summary: "处理目标轻微移动和识别抖动，加入平滑、暂停与丢失目标后的回中逻辑，让设备动作稳定可预测。",
      },
      {
        title: "第6课｜固定靶标识别与锁定条件",
        summary: "为课堂专用标记卡设计锁定条件、最小置信度和确认时间，避免系统对不确定目标自动动作。",
      },
      {
        title: "第7课｜低功率红外目标反馈实验",
        summary: "在封闭、近距离、固定靶标条件下使用低功率红外反馈模块验证指向结果；只做目标卡反馈，不涉及抛射物或现实伤害用途。",
      },
      {
        title: "第8课｜命中反馈与状态显示",
        summary: "把靶标反馈转换为屏幕或灯光状态，完成“发现—定位—指向—反馈”的可视化闭环。",
      },
      {
        title: "第9课｜异常停止与人工接管",
        summary: "加入停止按钮、目标丢失、置信度不足、超出安全角度和断电恢复等机制，理解实体设备必须优先保证安全。",
      },
      {
        title: "第10课｜完整闭环测试",
        summary: "使用不同固定靶标位置进行多轮测试，记录定位误差、转动稳定性、反馈成功率和需要人工调整的情况。",
      },
      {
        title: "第11课｜作品整理与路演准备",
        summary: "整理四个月的作品链路：网页游戏、语音机器人、视觉定位、云台反馈；完成系统图、演示脚本和个人贡献说明。",
      },
      {
        title: "第12课｜四个月成果路演与共同复盘",
        summary: "完成最终展示，向家长和同学说明自己的项目选择、AI 协作记录、测试结果和下一步想继续改进的方向；后续主题可结合学生兴趣、家长意见、设备安全和班级进度共同调整。",
      },
    ],
  },
];

function buildCourseDescription() {
  return `这是深圳线下 4 个月 AI 创造长训营。每周末半天连续学习 3 节课，每节约 40 分钟，共 48 节；每个月完成 1 件可以演示、复盘并放入个人作品集的作品。第1月，学生选择“九一八事变北大营”或“淞沪会战四行仓库保卫战”作为历史情境，完成一款非血腥、重视史实核对的网页射击游戏；第2月，使用树莓派、麦克风和扬声器制作具备受控长期记忆与英语陪练能力的 AI 对话机器人“小派”；第3月，为小派增加对指定课堂目标的识别、方位判断和距离估算；第4月，在严格课堂安全边界下加入云台控制与固定靶标反馈，完成“发现—定位—稳定指向—反馈”的实体 AI 项目演示。课程不把 AI 当作一键生成器，学生需要完成选题、需求拆解、提示词、测试、修改和表达。每个项目月开始前，具体主题和实现深度会结合学生基础、兴趣、家长意见、设备条件与安全要求共同确认。`;
}

function buildLessons() {
  return PROJECT_MONTHS.flatMap((month, monthIndex) =>
    month.lessons.map((lesson, lessonIndex) => ({
      title: `第${monthIndex + 1}项目月·第${lessonIndex + 1}课｜${lesson.title.replace(/^第\d+课｜/, "")}`,
      summary: `${month.name}。${lesson.summary} 本节可见产出：${month.outcome}`,
      sortOrder: monthIndex * 12 + lessonIndex + 1,
      durationSec: LESSON_DURATION_SECONDS,
    })),
  );
}

async function main() {
  const course = await prisma.course.findUnique({
    where: { slug: COURSE_SLUG },
    select: { id: true, status: true },
  });

  if (!course) {
    throw new Error(`Course not found: ${COURSE_SLUG}`);
  }

  const lessons = buildLessons();
  if (lessons.length !== 48) {
    throw new Error(`Expected 48 lessons, received ${lessons.length}.`);
  }

  await prisma.$transaction(async (tx) => {
    await tx.course.update({
      where: { id: course.id },
      data: {
        title: "小产品经理·AI创造长训营 | 深圳线下班",
        coverUrl: "/assets/images/courses/shenzhen-ai-creation-long-program-wide.png",
        listCoverUrl: "/assets/images/courses/shenzhen-ai-creation-long-program-square.png",
        summary: `深圳线下 4 个月长训营：每周末半天 3 节课，完成网页游戏、AI 对话机器人、视觉定位与云台反馈 4 件作品。课程总价 HKD ${TOTAL_PRICE_HKD.toLocaleString("en-HK")}，约人民币 ${MONTHLY_PRICE_CNY.toLocaleString("zh-CN")} 元/月。`,
        description: buildCourseDescription(),
        priceCents: Math.round(TOTAL_PRICE_HKD * 100),
        regularPriceCents: Math.round(TOTAL_PRICE_HKD * 100),
        promoLabel: "4个月课程总价",
        validityDays: 365,
        // Published course lists use ascending sort order; reserve the first position for this flagship course.
        sortOrder: -100,
      },
    });

    for (const lesson of lessons) {
      const existingLesson = await tx.lesson.findFirst({
        where: {
          courseId: course.id,
          sortOrder: lesson.sortOrder,
        },
        select: { id: true },
      });

      if (existingLesson) {
        await tx.lesson.update({
          where: { id: existingLesson.id },
          data: lesson,
        });
      } else {
        await tx.lesson.create({
          data: {
            ...lesson,
            courseId: course.id,
            status: "draft" as LessonStatus,
          },
        });
      }
    }

    await tx.lesson.deleteMany({
      where: {
        courseId: course.id,
        sortOrder: { gt: lessons.length },
      },
    });
  });

  console.log(`Updated ${COURSE_SLUG} as a 4-month, 48-lesson course at HKD ${TOTAL_PRICE_HKD.toFixed(2)}; publication status preserved.`);
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Failed to update Shenzhen AI creation long program.");
    process.exit(1);
  });
