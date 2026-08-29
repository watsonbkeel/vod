export const SITE_BRAND = {
  name: "跟我练-AI创造",
  shortName: "跟我练AI",
  teacherName: "Watson",
  teacherDisplayName: "Watson 老师",
  companyName: "博学优才教育有限公司（香港）",
  supportEmail: "watson@bkeel.com",
  slogan: "用AI和代码，做出真正能用的小程序",
  logo: "/assets/images/brand/genwolian-ai-logo.png",
  avatar: "/assets/images/teacher/watson-avatar.jpg",
  teachingPhoto: "/assets/images/teacher/watson-teaching.jpg",
  lecturerCertificate: "/assets/images/teacher/tencent-lecturer-certificate.jpg",
  courseCover: "/assets/images/courses/ai-miniprogram-cover.png",
  coursePoster: "/assets/images/courses/ai-miniprogram-poster.jpg",
  shareImage: "/assets/images/share/ai-miniprogram-share.png",
} as const;

export const MAIN_COURSE = {
  slug: "ai-miniprogram-course",
  title: "AI+小程序编程课：8节课做出班级情绪日记本",
  listTitle: "AI+小程序编程课",
  subtitle: "8节课做出班级情绪日记本",
  summary:
    "8节课从0到1开发微信小程序，学习产品设计、编程基础和AI协作，完成一个可演示的班级情绪日记本项目，适合9-15岁零基础孩子。",
  description:
    "这不是普通的编程语法课，而是一次完整的产品开发体验。8节课，孩子将从0到1开发一个真实的微信小程序“班级情绪日记本”。这个小程序围绕校园表达与同伴互动场景设计，包含账号登录、班级空间、日记发布、日记流、点赞评论、匿名显示、举报处理、管理员后台和项目展示等环节。课程不只教写代码，更教产品思维：第1课先做产品设计，想清楚为什么做、给谁用、解决什么问题；后续课时再逐步学习 WXML、WXSS、JavaScript、API、数据库、用户权限、隐私保护和测试发布。AI 会作为学习助手参与头脑风暴、代码解释和报错排查，但孩子需要理解每一步，不做复制粘贴工程师。结课时，孩子不仅拥有一个可演示的小程序作品，还能用自己的话讲清楚项目目标、核心功能、技术亮点、隐私边界和下一步优化方向。",
  regularPriceCents: 99900,
  earlyBirdPriceCents: 69900,
  validityDays: 365,
  ageRange: "9-15岁",
  serviceModel: "纯录播点播 + 直播答疑",
  coverUrl: SITE_BRAND.courseCover,
} as const;

export const HOME_CONTENT = {
  eyebrow: "AI时代 · 产品思维 · 真实作品",
  title: "8节课，让9-15岁孩子用AI做出真实微信小程序",
  description:
    "前腾讯AI产品专家 Watson 老师亲授，不只教代码，更教产品思维、AI协作和项目展示。孩子会围绕“班级情绪日记本”完成一个能演示、能复盘的小程序，把屏幕时间转化为创造力训练。",
  features: [
    {
      title: "真实作品",
      description: "8节课围绕一个能在微信里运行的小程序展开，孩子会接触页面、数据、账号、权限、匿名、管理后台和测试展示。",
    },
    {
      title: "产品思维",
      description: "第一课先想清楚谁会用、解决什么问题、第一版先做什么。孩子学到的是从想法到作品的完整路径。",
    },
    {
      title: "AI协作",
      description: "课程会教孩子用AI辅助头脑风暴、解释代码和排查报错，但不做复制粘贴工程师。",
    },
  ],
  audienceTitle: "这门课适合谁？不适合谁？",
  audience:
    "适合9-15岁、对编程、AI、微信小程序或创造作品感兴趣的孩子。零基础可学，但需要愿意动手操作；建议准备一台 Windows 或 Mac 电脑，以及一部安装微信的手机。",
  notAudience:
    "不适合只想速成拿证书、完全不愿意动手、或期待一两节课学会所有编程的学习目标。课程更适合希望孩子获得逻辑拆解、产品表达、AI协作、项目展示和真实作品经验的家庭。",
} as const;

export const STUDENT_WORKS = [
  {
    title: "单词好简单",
    description: "围绕英语单词学习设计的练习型小程序，帮助孩子把学习任务拆成可操作的功能。",
    image: "/assets/images/student-works/word-easy.png",
    imageAlt: "学生作品单词好简单小程序二维码",
  },
  {
    title: "AI编程教育塔防小程序",
    description: "把游戏机制和编程学习结合起来，让作品既能被体验，也能讲清楚规则和交互。",
    image: "/assets/images/student-works/tower-defense.png",
    imageAlt: "学生作品AI编程教育塔防小程序二维码",
  },
  {
    title: "AI暖心留声机",
    description: "面向情绪表达和留言场景的小程序，体现孩子对用户、内容和交互反馈的理解。",
    image: "/assets/images/student-works/warm-voice.png",
    imageAlt: "学生作品AI暖心留声机小程序二维码",
  },
  {
    title: "Class Diary",
    description: "班级日记方向的作品，用真实校园场景串起页面、内容提交、展示和复盘表达。",
    image: "/assets/images/student-works/class-diary.png",
    imageAlt: "学生作品Class Diary小程序二维码",
  },
] as const;

export const TEACHER_CONTENT = {
  title: "用产品思维教编程，让孩子成为AI时代的创造者",
  intro:
    "我是 Watson 老师，曾在腾讯、华为及 SaaS 企业从事互联网产品、AI 产品运营和商业化相关工作二十余年，也曾作为腾讯中级讲师讲授产品方法论。过去我参与过腾讯云 AI、微信小程序赛事、支付与会员等真实业务，更深刻地感受到：未来真正稀缺的不是只会照着写代码的人，而是能发现问题、拆解需求、善用 AI、做出产品并清楚表达的人。现在我把这些真实项目经验转化为适合青少年的课程，让孩子从一个能运行的小程序开始，理解技术、产品、责任与创造。",
  cards: [
    {
      title: "腾讯AI与产品经验",
      description:
        "曾在腾讯长期从事产品与运营工作，参与 QQ 会员、QQ 钱包、应用宝、腾讯云 AI 等业务；曾任腾讯云 AI 产品运营负责人。",
    },
    {
      title: "真实项目方法",
      description:
        "连续组织3届大学生腾讯云AI+小程序赛事，熟悉项目从创意、功能设计、技术实现到展示评审的完整过程。",
    },
    {
      title: "教学理念",
      description:
        "先想清楚问题，再动手实现；可以用AI帮忙，但必须理解AI给出的方案；作品要能运行、能解释、能复盘。",
    },
  ],
  achievements: [
    "腾讯中级讲师，曾面向员工讲授产品方法论。",
    "连续组织3届大学生腾讯云AI+小程序赛事。",
    "20年+互联网产品、运营和商业化经验，现专注AI教育与青少年科技课程。",
  ],
  serviceSteps: [
    "购买课程后开通学习权限，在有效期内按课时学习视频",
    "跟随每节课完成阶段任务，记录问题并持续迭代作品",
    "结合直播答疑解决卡点，完成最终测试与项目展示",
  ],
  mediaReports: [
    {
      title: "我在腾讯巨变这一年",
      source: "创业邦转载 InfoQ",
      publishedAt: "2019-09-27",
      url: "https://www.cyzone.cn/article/557449.html",
      summary:
        "InfoQ 采访腾讯产业互联网组织调整亲历者。报道中，陈华山以腾讯云与智慧产业事业群、人脸识别产品和 ToB 业务整合为切入点，分享了腾讯 9·30 架构调整前后的业务变化与产业互联网转型观察。",
    },
    {
      title: "信息学院举办“云AI+小程序创新应用”竞赛培训会",
      source: "北方工业大学人工智能与计算机学院",
      publishedAt: "2019-03-26",
      url: "https://csci.ncut.edu.cn/info/1071/1445.htm",
      summary:
        "北方工业大学报道，腾讯云 AI 运营团队负责人陈华山受邀作《像蘑菇一样思考——互联网产品需求分析》报告，面向 230 余名师生分享腾讯云 AI 小程序开发经验、用户需求分析和产品设计方法。",
    },
    {
      title: "关于参加“云AI+小程序创新应用赛”竞赛报名的通知",
      source: "北京工商大学计算机与信息工程实验教学示范中心",
      publishedAt: "2019-03-22",
      url: "https://caai.btbu.edu.cn/syjxsfzx/xwgg/tzgg/149323.htm",
      summary:
        "北京工商大学发布竞赛通知，介绍云 AI 与小程序创新应用赛的报名、作品要求、评审方式和校园辅导安排，并在嘉宾介绍中列出陈华山的腾讯云 AI 运营、产品打造和腾讯学院认证讲师经历。",
    },
    {
      title: "西浦创客马拉松大赛初赛落幕",
      source: "西交利物浦大学",
      publishedAt: "2020-03-06",
      url: "https://www.xjtlu.edu.cn/zh/news/2020/03/xipuchuangkemalasong",
      summary:
        "西交利物浦大学报道 2020 人工智能产品设计创客马拉松初赛。陈华山以腾讯云 AI 运营团队负责人、腾讯专家产品经理身份担任评委，并从使用场景、痛点解决、实用价值和商业价值角度点评参赛作品。",
    },
  ],
} as const;

export const COURSE_DETAIL_CONTENT = {
  plannedLessons: [
    {
      title: "第1课：产品设计 - 想清楚再动手",
      summary: "认识小程序和班级日记场景，先判断给谁用、解决什么问题、第一版先做什么。",
      deliverable: "完成产品目标卡和首页草图。",
    },
    {
      title: "第2课：小程序基础 - 第一个页面",
      summary: "认识 WXML、WXSS、JS、JSON 的分工，完成第一个能在手机预览的页面。",
      deliverable: "做出日记本首页并扫码预览。",
    },
    {
      title: "第3课：账号、班级与数据流",
      summary: "理解小程序不是孤岛，认识 API、服务器、数据库、token 和班级空间。",
      deliverable: "跑通注册登录、创建班级和加入班级流程。",
    },
    {
      title: "第4课：发布班级日记",
      summary: "学习表单输入、匿名开关、内容校验和 loading 防重复提交。",
      deliverable: "完成第一篇班级日记发布。",
    },
    {
      title: "第5课：班级日记流与互动",
      summary: "读取和展示日记列表，理解列表渲染、刷新、详情、点赞评论和举报隐藏。",
      deliverable: "完成可浏览、可互动的日记流。",
    },
    {
      title: "第6课：匿名显示与责任边界",
      summary: "理解匿名不是没人负责，而是同学端匿名、管理端必要时可追溯。",
      deliverable: "画出权限可见表，说明隐私边界。",
    },
    {
      title: "第7课：管理员后台与服务端守门人",
      summary: "学习管理员后台、成员管理、举报处理和服务端权限判断。",
      deliverable: "完成后台管理和权限检查思路。",
    },
    {
      title: "第8课：测试、发布与项目展示",
      summary: "用不同角色测试项目，记录关键问题，准备 3 分钟项目展示。",
      deliverable: "完成最终演示、复盘和下一步优化计划。",
    },
  ],
  outcomes: [
    "一个围绕“班级情绪日记本”的微信小程序项目作品，可用于演示与复盘。",
    "理解 WXML、WXSS、JS、JSON 各自负责什么，能读懂基础页面结构。",
    "理解账号、班级、API、服务器、数据库、token 等真实产品数据流。",
    "认识匿名显示、隐私保护、管理员可追溯、服务端权限判断等数字责任问题。",
    "掌握使用 AI 辅助产品设计、代码解释、报错排查和测试思路生成的方法。",
    "能讲清楚作品给谁用、解决什么问题、有哪些亮点和不足。",
  ],
  audience: [
    "9-15岁，对编程、AI、微信小程序或创造作品感兴趣的孩子。",
    "零基础或有少量 Scratch / Python / 网页基础，但缺少真实项目经验的孩子。",
    "希望孩子不只学语法，而是完成可展示作品的家庭。",
    "想培养孩子产品思维、逻辑拆解、AI协作和表达展示能力的家长。",
  ],
  notFor: [
    "完全没有学习意愿，只是被家长强迫报名的孩子。",
    "只想速成拿证书、不愿意动手做项目的学习目标。",
    "没有电脑或无法提供学习设备的家庭。",
    "期望一两节课学会所有编程，或短期冲击高阶信息学竞赛的学生。",
  ],
  highlights: [
    "真实作品，不是玩具：围绕微信小程序完成真实项目，不是只做拖拽积木或孤立练习。",
    "产品思维先行：先理解用户、场景、需求和 MVP，再进入代码实现。",
    "AI工具协作：教孩子如何向 AI 提问、判断 AI 输出、用 AI 辅助调试。",
    "隐私与责任教育：通过匿名、举报、管理员追溯和权限控制，让孩子理解数字产品的边界。",
  ],
  requirements:
    "零基础可学，不需要提前掌握编程语言。建议学生具备基本电脑操作能力，能使用键盘输入、复制粘贴、打开文件，并根据老师提示完成软件操作。需要准备一台可联网电脑和一部安装微信的手机。9-11岁孩子建议家长在前1-2节课协助完成环境配置。",
  purchaseNotes: [
    "课程有效期为365天，自支付成功并开通课程权益之日起计算。",
    "有效期内可反复观看已购买课程视频。",
    "本课程为项目制学习，建议按课时顺序学习，不建议跳过前置课时直接操作后续功能。",
    "学员需自备电脑和安装微信的手机，视频观看、小程序预览和代码练习需要稳定网络。",
    "课程不承诺竞赛获奖、升学录取或孩子达到某一编程等级，重点是完成项目作品与建立学习方法。",
    "课程内容仅限购买账号本人或家庭学习使用，不得录屏传播、转售、共享账号或用于机构教学。",
  ],
  refundPolicy: "课程为数字内容。购买后如未开始观看任何付费课时，可在购买后7日内申请退款；如已开始观看付费课时，原则上不支持无理由退款。重复支付或系统故障导致权益未开通等问题，经核实后可退款或补开权益。",
  faq: [
    {
      question: "孩子完全没有编程基础，能学会吗？",
      answer: "可以。课程从产品设计和页面结构讲起，不要求提前学过编程。但孩子需要愿意动手操作，低龄孩子建议家长前期协助完成软件安装和账号准备。",
    },
    {
      question: "这门课和普通少儿编程课有什么不同？",
      answer: "很多课程从语法、刷题或小游戏开始，本课程从一个真实小程序项目开始。孩子会学习需求分析、页面结构、数据流、权限、隐私、测试和展示，更接近真实产品开发流程。",
    },
    {
      question: "学完后小程序可以正式上线吗？",
      answer: "课程会讲解预览、测试和发布流程。孩子可以完成可演示版本；如果要正式发布到微信小程序平台，需要符合微信小程序主体、审核和相关平台规则。",
    },
    {
      question: "AI 会不会替孩子写完所有代码？",
      answer: "不会。AI 是辅助工具，可以帮助解释语法、生成思路和排查错误，但课程会强调孩子必须理解每一步，不做复制粘贴工程师。",
    },
    {
      question: "录播课和直播答疑是什么关系？",
      answer: "录播课是主要学习内容，孩子可按自己的节奏学习；直播答疑用于解答问题、点评思路和补充进阶技巧。具体安排以购买后通知为准，页面不会把未确定的答疑时间写成固定承诺。",
    },
    {
      question: "页面说8节课，为什么有时只看到部分可播放课时？",
      answer: "8节课是完整课程规划。课程目录会按已上传并可播放的视频实时展示，未绑定完成的视频不会提前计入可播放课时，避免家长购买前误以为所有视频都已经上线。",
    },
    {
      question: "孩子需要家长陪同吗？",
      answer: "12岁以上、电脑操作熟练的孩子通常可以自主学习；9-11岁孩子建议家长在前1-2节课协助安装软件、登录账号和完成环境配置。后续学习重点是孩子自己动手。",
    },
    {
      question: "课程会承诺竞赛、升学或考级结果吗？",
      answer: "不会。课程目标是让孩子完成一个真实项目，建立产品思维、AI协作、编程理解和表达展示能力；不承诺竞赛获奖、升学录取或达到某个编程等级。",
    },
  ],
} as const;

export const LESSON_CONTENT = [
  {
    sortOrder: 1,
    title: "第1课：认识小程序与班级日记产品设计",
    summary: "不写代码，先学产品思维。理解小程序是什么，为什么做班级日记，第一版先做哪些功能。完成产品目标卡，学会用AI辅助产品设计。",
    durationSec: 90 * 60,
  },
  {
    sortOrder: 2,
    title: "第2课：小程序页面结构：WXML、WXSS、JS",
    summary: "认识小程序的“四人小队”：WXML管骨架，WXSS管皮肤，JS管大脑，JSON管配置。完成第一次真实页面修改。",
    durationSec: 90 * 60,
  },
  {
    sortOrder: 3,
    title: "第3课：账号、班级与数据流",
    summary: "理解小程序不是孤岛，学习 API、服务器、数据库、token 的作用，体验注册登录、创建班级和加入班级流程。",
    durationSec: 90 * 60,
  },
  {
    sortOrder: 4,
    title: "第4课：发布班级日记：表单与数据提交",
    summary: "学习表单输入、匿名开关、内容不能为空校验和 loading 防重复提交，完成第一篇班级日记发布。",
    durationSec: 90 * 60,
  },
  {
    sortOrder: 5,
    title: "第5课：班级日记流：读取、展示与互动",
    summary: "学习日记列表读取、wx:for 列表渲染、onShow 刷新，并体验点赞、评论、详情页和举报隐藏治理。",
    durationSec: 90 * 60,
  },
  {
    sortOrder: 6,
    title: "第6课：匿名显示与责任边界",
    summary: "理解匿名显示不是没人知道，而是同学端匿名、管理员必要时可追溯。学习权限可见表和隐私责任。",
    durationSec: 90 * 60,
  },
  {
    sortOrder: 7,
    title: "第7课：管理员后台与服务端守门人",
    summary: "学习管理员后台、入班申请、成员管理、举报处理和服务端权限判断，理解前端入口不等于安全边界。",
    durationSec: 90 * 60,
  },
  {
    sortOrder: 8,
    title: "第8课：测试、发布与项目展示",
    summary: "完成最终联调，用不同角色测试项目，记录和修复关键 Bug，准备3分钟项目展示和后续迭代计划。",
    durationSec: 90 * 60,
  },
] as const;

export function formatTemplate(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key) => values[key]?.toString() ?? match);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

export function mergeSiteConfigWithDefaults(defaultValue: unknown, overrideValue: unknown): unknown {
  if (Array.isArray(defaultValue)) {
    if (!Array.isArray(overrideValue)) {
      return defaultValue;
    }

    const fallbackItem = defaultValue[0];
    if (fallbackItem === undefined) {
      return overrideValue;
    }

    if (isPlainObject(fallbackItem)) {
      return overrideValue.map((item, index) =>
        mergeSiteConfigWithDefaults(defaultValue[index] ?? fallbackItem, item),
      );
    }

    return overrideValue.filter((item) => typeof item === typeof fallbackItem);
  }

  if (isPlainObject(defaultValue)) {
    const override = isPlainObject(overrideValue) ? overrideValue : {};
    return Object.fromEntries(
      Object.entries(defaultValue).map(([key, value]) => [key, mergeSiteConfigWithDefaults(value, override[key])]),
    );
  }

  return overrideValue === undefined || overrideValue === null || typeof overrideValue !== typeof defaultValue
    ? defaultValue
    : overrideValue;
}

export const MAIN_COURSE_DETAIL_CONTENT = {
  eyebrow: "9–15岁｜8节课｜项目制AI创造",
  title: "小小产品经理·AI产品创造训练营",
  subtitle: "8节课完成第一个可演示的AI产品",
  description:
    "孩子将选择“生活工具”或“数字游戏”方向，像真正的产品经理一样，从发现问题、设计原型，到与AI协作实现、邀请用户测试，最终交付作品链接、1分钟演示和项目复盘。",
  coverAlt: "小小产品经理AI产品创造训练营课程封面",
  resultBadges: ["真实数字作品", "AI协作记录", "产品结构图", "项目复盘", "个人作品集"],
  saleLabel: "新班优惠",
  regularPriceLabel: "正价",
  durationLabel: "课程时长",
  validityLabel: "学习有效期",
  ageRangeLabel: "适合年龄",
  learningModeLabel: "学习方式",
  learningMode: "项目制学习",
  viewStudentWorksLabel: "查看学生作品",
  lessonTaskLabel: "本节完成：",
  lessonOutputLabel: "可见产出：",
  includedAvailabilityPrefix: "课程包含",
  signupCtaLabel: "立即报名",
  ownedCtaLabel: "进入学习",
  availabilityBadgeSuffix: "节完整项目课",
  availabilityTitle: "课程内容更新中。",
  availabilityDescription: "课时按实际上传和开放状态显示，未开放内容不会计入当前可播放目录。",
  studentWorksEyebrow: "真实作品案例",
  studentWorksTitle: "先看看学生已经做出了什么",
  studentWorksDescription: "以下均为已公开的学生化名作品案例。重点不只是完成页面，而是从真实问题、规则和体验出发做出清楚的产品选择。",
  parentTitle: "家长最终能看到什么？",
  parentDescription: "学习过程有阶段成果，孩子的思考、选择和改进能被持续看见。",
  parentMilestones: [
    { label: "第2节", description: "孩子完成项目立项卡，能说清楚作品给谁用、解决什么问题。" },
    { label: "第4节", description: "完成第一版可交互原型，想法开始变成看得见的产品。" },
    { label: "第6节", description: "完成核心功能和个性化内容，作品开始体现孩子自己的选择。" },
    { label: "第7节", description: "邀请家长或同学体验，记录问题并完成至少一次迭代。" },
    { label: "第8节", description: "交付作品链接或二维码、作品封面、1分钟演示和项目复盘。" },
  ],
  tracksTitle: "选择孩子更感兴趣的创作方向",
  tracksDescription: "学生在项目开始时选择一条路线，建议完成整个8节课项目后再切换。",
  tracks: [
    {
      label: "生活工具线",
      title: "我的心情日记本",
      description: "适合喜欢观察生活、解决实际问题、设计界面的孩子。",
      focus: "学习用户需求、页面结构、内容组织和使用体验。",
    },
    {
      label: "数字游戏线",
      title: "极速点击挑战",
      description: "适合喜欢游戏、规则、挑战和即时反馈的孩子。",
      focus: "学习游戏目标、规则设计、难度调整和玩家体验。",
    },
  ],
  roadmapTitle: "8节课学习路线",
  roadmapDescription: "每节课只解决当前项目的一件关键事，让孩子始终知道这一步要完成什么、留下什么成果。",
  lessonOutputs: [
    { output: "项目问题卡", skill: "发现问题" },
    { output: "项目立项卡", skill: "需求分析" },
    { output: "产品结构图或游戏规则图", skill: "流程设计" },
    { output: "第一版可交互原型", skill: "原型设计" },
    { output: "可运行的核心体验", skill: "协作实现" },
    { output: "个性化作品版本", skill: "产品表达" },
    { output: "测试清单与迭代记录", skill: "测试迭代" },
    { output: "作品链接、封面、演示与复盘", skill: "项目表达" },
  ],
  creationSpaceTitle: "每个孩子都有完成感，也保留自己的创作空间",
  creationBreakdown: [
    { percentage: "50%", title: "基础项目框架", description: "保证每个学生都能完成核心体验，而不是从空白开始卡住。" },
    { percentage: "30%", title: "个性化设计", description: "学生决定主题、内容、视觉和部分功能，让作品有自己的表达。" },
    { percentage: "20%", title: "自主挑战", description: "学生提出并尝试一个扩展想法，练习判断、修改与验证。" },
  ],
  teacherEyebrow: "讲师方法",
  teacherTitle: "为什么由Watson老师带孩子做产品？",
  teacherIntro:
    "Watson老师拥有20年+互联网产品与运营经验，曾负责腾讯云AI相关产品工作，也是腾讯中级讲师，并连续组织过3届大学生腾讯云AI+小程序赛事。这些经历在课堂中会转化为孩子能用的项目方法，而不是一份成人简历。",
  teacherHighlights: [
    "帮助孩子判断什么问题值得解决。",
    "教孩子做功能取舍，而不是堆功能。",
    "教孩子正确使用和验收AI输出。",
    "帮助孩子把作品讲清楚、展示出来。",
  ],
  includedTitle: "你购买的不只是8个视频",
  includedDescription: "以下为本课程当前项目学习中使用的内容与资料，不包含未确认的直播答疑、作品点评或额外服务承诺。",
  includedItems: [
    "8节项目制课程内容",
    "新生设备和账号准备指引",
    "基础项目框架",
    "素材与任务模板",
    "AI协作记录模板",
    "项目立项卡",
    "测试与复盘模板",
    "作品集整理指引",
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
  requirementsTitle: "学习前准备",
  requirements:
    "零基础可以开始。新生入门阶段会完成电脑、账号、工具、基础项目框架和产品创作流程准备。需要一台可联网的 Windows 或 Mac 电脑；9-11 岁学生建议家长协助完成前期设备和账号配置。",
  faqTitle: "常见问题",
  faq: [
    {
      question: "这门课主要培养孩子什么能力？",
      answer:
        "课程重点培养产品思维、问题发现、需求分析、用户体验设计、AI协作、项目管理、测试迭代和项目表达能力。孩子会在真实项目中练习如何把一个想法变成可体验的数字产品。",
    },
    {
      question: "孩子不会编程，可以学吗？",
      answer:
        "完全可以。就像产品经理不需要独自完成全部技术实现一样，孩子主要学习如何发现问题、规划产品、表达需求、协作 AI、检查结果和改进体验。技术工具是实现创意的工具，不是入门门槛。",
    },
    {
      question: "和普通编程课有什么区别？",
      answer:
        "编程课通常重点学习语法、工具或算法；这门训练营重点学习怎样把想法变成产品，包括做什么、给谁用、如何设计、怎样测试、怎样迭代，以及如何借助 AI 完成协作实现。",
    },
    {
      question: "8节课能完成什么？",
      answer:
        "8节课的目标是一件可运行、可体验、可演示的 MVP 数字产品。老师提供基础项目框架和素材，孩子负责选题、需求、结构、个性化设计、测试和至少一个自主挑战。",
    },
    {
      question: "家长能看到什么？",
      answer:
        "家长会看到作品链接或二维码、封面、演示、项目复盘，以及孩子在问题发现、产品设计、AI协作、测试改进和表达上的成长记录，而不只是一个最终截图。",
    },
  ],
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
  closingEyebrow: "从第一个作品开始",
  closingTitle: "让孩子把一个想法，做成真正能展示的数字产品。",
  closingDescription: "产品思维来自一次次真实判断、测试和改进。首个训练项目从一件可以演示的作品开始。",
} as const;

export const DEFAULT_SITE_CONFIG = {
  global: {
    name: SITE_BRAND.name,
    shortName: SITE_BRAND.shortName,
    teacherName: SITE_BRAND.teacherName,
    teacherDisplayName: SITE_BRAND.teacherDisplayName,
    companyName: SITE_BRAND.companyName,
    supportEmail: SITE_BRAND.supportEmail,
    slogan: SITE_BRAND.slogan,
    logo: SITE_BRAND.logo,
    shareImage: SITE_BRAND.shareImage,
    siteTitle: "跟我练-AI创造｜Watson老师带孩子用AI做真实小程序",
    siteDescription:
      "前腾讯AI产品专家 Watson 老师设计的青少年 AI 编程项目课，面向9-15岁孩子，8节课从0到1完成微信小程序作品。不只学代码，更学习产品思维、AI协作、隐私责任和项目展示。",
    ogTitle: "跟我练-AI创造｜Watson老师带孩子用AI做真实小程序",
    ogDescription: SITE_BRAND.slogan,
    navHomeLabel: "首页",
    navCoursesLabel: "课程",
    navAboutLabel: "关于老师",
    navMyCoursesLabel: "我的课程",
    loginCtaLabel: "登录",
    mainCourseSlug: MAIN_COURSE.slug,
    featuredCourseSlug: MAIN_COURSE.slug,
    regularPriceCents: MAIN_COURSE.regularPriceCents,
    ageRange: MAIN_COURSE.ageRange,
    serviceModel: MAIN_COURSE.serviceModel,
    loginEyebrow: "账号密码登录",
    loginTitle: "登录后购买和学习 AI 编程课程",
    loginHint: "首次使用手机号和密码会自动创建账号；之后用同一手机号和密码登录。支付成功后课程会出现在“我的课程”。",
    purchaseHint: "支付成功后自动开通课程权益。未观看付费课时前，7日内可按规则申请退款。",
    orderHelpText: "支付成功后页面会自动跳转到“我的课程”。如果二维码过期，请返回课程页重新发起支付；如已扣款但课程未开通，请保留订单号和支付截图，邮件联系 {supportEmail}。",
    myCoursesIntro: "这里会展示已购买或后台开通的课程、到期时间和学习入口。学习中遇到支付或播放问题，可邮件联系 {supportEmail}。",
    myCoursesEmpty: "暂无已开通课程。你可以先到课程中心查看 AI 小程序项目课，购买成功后会自动出现在这里。",
    myCoursesTitle: "我的课程",
    orderSectionTitle: "订单",
    continueLearningLabel: "继续学习",
    continuePayingLabel: "继续支付",
    orderClosedLabel: "已关闭",
    logoutLabel: "退出",
    currencyPrefix: "HK$",
    courseCardCtaLabel: "查看详情",
    courseCoverAltText: "{courseTitle}封面",
    lessonCountUnitLabel: "个课时",
    validityLabelPrefix: "有效期",
    courseCardRegularPriceUnit: "",
    purchasePaymentLabel: "支付宝",
    wechatPaymentLabel: "微信支付",
    purchaseLoadingLabel: "正在创建订单",
    purchaseOwnedLabel: "已经购买",
    purchaseSignedInLabel: "立即购买",
    purchaseSignedOutLabel: "登录并购买",
    genericRequestError: "请求失败，请稍后再试",
    createOrderError: "创建订单失败，请稍后再试",
    loginSuccessText: "登录成功，正在进入网站。",
    registerSuccessText: "账号已创建，正在返回首页。",
    loginErrorText: "登录失败",
    phoneLabel: "手机号",
    phonePlaceholder: "请输入手机号",
    passwordLabel: "密码",
    passwordPlaceholder: "至少 6 位密码",
    loginSubmitLabel: "登录 / 注册",
    loginSubmittingLabel: "处理中",
    orderPageEyebrow: "订单支付",
    orderPaidTitle: "支付成功",
    orderClosedTitle: "订单已关闭",
    orderPendingTitle: "待支付",
    orderCourseLabel: "课程",
    orderNoLabel: "订单号",
    orderPaymentMethodLabel: "支付方式",
    orderAmountLabel: "金额",
    orderPaymentSuffix: "支付",
    orderPaidRedirectText: "支付成功，正在进入我的课程...",
    orderClosedHelpText: "订单超时已关闭，请返回课程页重新购买。",
    orderRepurchaseLabel: "重新购买",
    orderScanText: "请使用{paymentLabel}扫码支付",
    orderQrAlt: "支付二维码",
    orderQrLoadingText: "正在生成二维码...",
    orderRemainingPrefix: "剩余支付时间",
    orderCheckingLabel: "正在检查",
    orderCheckLabel: "检查支付状态",
    orderFallbackLinkLabel: "二维码无法识别时打开备用支付链接",
    orderStatusCheckError: "检查支付状态失败",
    orderQrLoadError: "获取支付二维码失败",
    myCoursesValidityLabel: "有效期至",
    myCoursesLessonCountPrefix: "共",
    myCoursesPlayableLessonUnit: "个可播放课时",
    orderExpiresPrefix: "有效期至",
    orderExpiredText: "订单超时已关闭",
  },
  home: {
    title: HOME_CONTENT.title,
    content: HOME_CONTENT.description,
    eyebrow: HOME_CONTENT.eyebrow,
    primaryCtaLabel: "查看课程详情",
    primaryCtaHref: `/courses/${MAIN_COURSE.slug}`,
    secondaryCtaLabel: "查看学生作品",
    secondaryCtaHref: "#student-works",
    features: HOME_CONTENT.features,
    trustBadges: ["零基础可学", "真实作品可演示", "365天随时学", "录播点播 + 直播答疑"],
    heroImage: SITE_BRAND.coursePoster,
    heroImageAlt: "AI+小程序编程课推广图",
    earlyBirdBadgeLabel: "早鸟价",
    regularPriceBadgeLabel: "正价",
    trialNoticeTitle: "免费试听内容准备中",
    trialNoticeText: "你可以先查看课程大纲和学生作品，判断孩子是否适合这种项目制学习方式。",
    trialNoticeCtaLabel: "先看课程大纲",
    trialNoticeCtaHref: `/courses/${MAIN_COURSE.slug}#course-plan`,
    studentWorksEyebrow: "学生作品",
    studentWorksTitle: "先看看孩子能做出什么",
    studentWorksIntro: "下面 4 个二维码作品来自学生实践成果。家长可以先看到真实作品形态，再判断课程是否值得投入。",
    studentWorks: STUDENT_WORKS,
    studentWorksCtaLabel: "查看这门课怎么学",
    studentWorksCtaHref: `/courses/${MAIN_COURSE.slug}#course-plan`,
    audienceLabel: "适合谁",
    audienceTitle: HOME_CONTENT.audienceTitle,
    audience: HOME_CONTENT.audience,
    notAudience: HOME_CONTENT.notAudience,
    teacherLabel: "为什么由 Watson 老师来教？",
    teacherTitle: "把真实互联网项目方法，转化成孩子能做出的作品",
    teacherIntro: TEACHER_CONTENT.intro,
    teacherImage: SITE_BRAND.teachingPhoto,
    teacherImageAlt: "Watson 老师授课照片",
    teacherAchievements: TEACHER_CONTENT.achievements,
    coursesEyebrow: "课程体系",
    coursesTitle: "精选课程",
    coursesLinkLabel: "全部课程 →",
  },
  about: {
    title: TEACHER_CONTENT.title,
    content: TEACHER_CONTENT.intro,
    eyebrow: "关于老师",
    avatarImage: SITE_BRAND.avatar,
    avatarAlt: "Watson 老师头像",
    certificateEyebrow: "讲师背书",
    certificateTitle: "腾讯中级讲师",
    certificateImage: SITE_BRAND.lecturerCertificate,
    certificateAlt: "腾讯中级讲师证书",
    cards: TEACHER_CONTENT.cards,
    achievementsLabel: "代表经历",
    achievements: TEACHER_CONTENT.achievements,
    mediaLabel: "媒体介绍",
    mediaTitle: "媒体报道与公开活动",
    mediaIntro: "以下报道记录了陈华山在腾讯产业互联网、腾讯云 AI、小程序竞赛与高校创新活动中的公开分享、采访和评委经历。",
    mediaReports: TEACHER_CONTENT.mediaReports,
    serviceLabel: "课程服务方式",
    serviceSteps: TEACHER_CONTENT.serviceSteps,
  },
  courses: {
    eyebrow: "课程中心",
    title: "用AI做真实小程序，培养面向未来的创造力",
    content:
      "这里的课程围绕真实产品项目设计，适合9-15岁孩子在家长支持下学习。每门课都回答三个问题：孩子要做出什么作品，过程中学会哪些能力，最后如何展示和复盘。",
    promoEyebrow: "当前主推",
    promoTitle: MAIN_COURSE.listTitle,
    promoText:
      "{promoLabel} {price}，原价 {regularPrice}。购买后 {validityDays} 天内可反复观看。",
    promoServiceText: "{serviceModel}。直播答疑用于解答问题和补充进阶技巧，具体安排以购买后通知为准。",
  },
  courseDetail: {
    eyebrow: "AI编程项目课 · 真实小程序作品",
    badges: ["9-15岁", "零基础可学", "真实项目", "录播+直播答疑"],
    playableOutlineTitle: "当前可播放课时",
    outlineTitle: "完整8节课学习路线",
    outlineIntro: "完整课程按 8 节课设计，先从产品思维开始，再进入页面、数据、权限、隐私责任、测试发布和项目展示。已上传的视频会在购买后进入“我的课程”观看。",
    emptyLessonSummary: "视频绑定完成后会进入可播放目录。",
    lessonDeliverableLabel: "交付成果",
    plannedLessons: COURSE_DETAIL_CONTENT.plannedLessons,
    outcomesTitle: "学完你将获得",
    outcomes: COURSE_DETAIL_CONTENT.outcomes,
    audienceTitle: "适合人群",
    audience: COURSE_DETAIL_CONTENT.audience,
    notForTitle: "不适合人群",
    notFor: COURSE_DETAIL_CONTENT.notFor,
    highlightsTitle: "课程特色",
    highlights: COURSE_DETAIL_CONTENT.highlights,
    requirementsTitle: "学习前准备",
    requirements: COURSE_DETAIL_CONTENT.requirements,
    purchaseNotesTitle: "购买须知",
    purchaseNotes: COURSE_DETAIL_CONTENT.purchaseNotes,
    refundTitle: "退款规则",
    refundPolicy: COURSE_DETAIL_CONTENT.refundPolicy,
    faqTitle: "常见问题",
    faq: COURSE_DETAIL_CONTENT.faq,
    priceLabel: "促销价",
    regularPriceLabel: "原价",
    validityPrefix: "购买后有效期",
    lessonCountLabel: "课时数量",
    watchMethodLabel: "观看方式",
    watchMethod: "PC / 手机 H5",
    serviceModelLabel: "服务形式",
    ageRangeLabel: "适合年龄",
    sidebarNote: "这里的课时数量按已上传并可播放的视频实时统计；完整课程规划为8节课。新课时完成视频绑定后会自动进入课程目录。支付成功后进入“我的课程”学习，售后邮箱：{supportEmail}",
  },
  mainCourseDetail: MAIN_COURSE_DETAIL_CONTENT,
} as const;
