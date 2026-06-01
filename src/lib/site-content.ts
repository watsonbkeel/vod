export const SITE_BRAND = {
  name: "跟我练-AI编程",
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
    "完整8节课，从产品想法到可演示微信小程序。孩子会完成“班级情绪日记本”，学习产品思维、AI协作、编程基础、隐私责任和项目展示。",
  description:
    "这不是普通的编程语法课，而是一次完整的小产品开发体验。8节课，孩子将围绕校园表达场景，从0到1完成微信小程序“班级情绪日记本”：先想清楚给谁用、解决什么问题，再逐步完成页面、数据、登录、班级空间、匿名日记、互动、举报处理、管理员后台、测试和展示。AI 会作为学习助手参与头脑风暴、代码解释和报错排查，但孩子需要理解每一步，不做复制粘贴工程师。结课时，孩子不仅拥有一个可演示的小程序作品，还能用自己的话讲清楚项目目标、核心功能、技术亮点、隐私边界和下一步优化方向。",
  regularPriceCents: 229900,
  earlyBirdPriceCents: 88800,
  validityDays: 365,
  ageRange: "9-15岁",
  serviceModel: "录播点播 + 直播答疑",
  coverUrl: SITE_BRAND.courseCover,
} as const;

export const HOME_CONTENT = {
  eyebrow: "9-15岁 · AI协作 · 微信小程序作品",
  title: "孩子不只要会用AI，更要学会把想法做成作品",
  description:
    "Watson 老师带孩子用 AI 和代码完成一个真实微信小程序“班级情绪日记本”。课程不追求吓人的技术名词，而是让孩子经历一次完整项目：发现问题、设计功能、写出页面、连接数据、理解隐私责任，最后把作品讲清楚。",
  features: [
    {
      title: "最终有作品",
      description: "不是只看视频或做零散练习，孩子会围绕一个明确项目完成页面、数据、互动、权限和展示。",
    },
    {
      title: "先想清楚再写代码",
      description: "第一课先讨论用户、场景、需求和第一版功能，让孩子知道代码是在解决真实问题。",
    },
    {
      title: "学会和AI协作",
      description: "AI 可以帮忙解释、提示和排错，但孩子要学会提问、判断和复盘，不做复制粘贴工程师。",
    },
  ],
  audienceTitle: "这门课适合谁？不适合谁？",
  audience:
    "适合9-15岁、对AI、编程、微信小程序或创造作品感兴趣的孩子。零基础可学，但需要愿意跟着视频动手操作；9-11岁孩子建议家长前期陪同完成环境配置。",
  notAudience:
    "不适合只想速成拿证书、完全不愿意动手、或期待一两节课学会所有编程的目标。课程更适合希望孩子获得逻辑拆解、AI协作、产品表达和真实作品经验的家庭。",
} as const;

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
  diagnosticTitle: "现在为什么“有兴趣但不够想付款”？",
  diagnosticItems: [
    "家长能看出课程方向不错，但如果页面只说“AI编程”“小程序”，还不够回答：孩子最后到底做出什么。",
    "页面同时出现完整8节课和当前可播放课时数时，容易让家长误解课程没有交付完整，需要把“课程设计”和“学习后台已开放视频”分开说明。",
    "直播答疑如果只写一句话，家长会担心买完没人管；需要明确频率、提问方式、能答什么、是否有回放。",
    "付款前家长最在意风险：孩子跟不上怎么办、设备不会装怎么办、退款怎么处理、是否夸大升学或竞赛结果。",
  ],
  projectDemoTitle: "孩子最终能做出什么？",
  projectDemoSubtitle: "一个可以演示、可以讲清楚设计逻辑的微信小程序作品",
  projectDemoDescription:
    "课程以“班级情绪日记本”为主线。孩子会完成一个面向班级同学的小程序：同学可以记录当天心情和日记，浏览班级日记流，进行点赞、评论和举报；管理员可以处理入班申请和不合适内容。这个项目故意选择贴近校园生活的场景，让孩子既学技术，也理解隐私、匿名和责任边界。",
  projectDemoItems: [
    {
      title: "用户端",
      description: "登录/注册、加入班级、发布心情日记、查看班级日记流、点赞评论、匿名显示。",
    },
    {
      title: "管理端",
      description: "处理入班申请、管理班级成员、查看举报内容、理解管理员可追溯的责任边界。",
    },
    {
      title: "展示表达",
      description: "结课完成3分钟项目讲解：项目给谁用、解决什么问题、核心功能、隐私设计和下一步优化。",
    },
  ],
  demoCtaLabel: "先购买试听课，看看孩子是否适合",
  demoCtaHref: "/courses",
  trialTitle: "先用一节试听课降低决策风险",
  trialSubtitle: "试听课将作为单独课程上架，价格 HK$9.9",
  trialDescription:
    "如果你还不确定孩子是否能跟上、是否喜欢这种项目式学习，可以先购买试听课。试听课会展示 Watson 老师的讲课节奏、项目场景、AI协作方式和孩子需要动手的程度。试听后再决定是否报名完整8节课。",
  trialItems: [
    "适合先判断：孩子是否愿意动手、是否能跟上讲解、家长是否认可教学方式。",
    "试看后建议让孩子说出：这个项目解决什么问题、自己最想做哪个功能、哪里需要家长帮助。",
    "如果后续购买完整课，可继续使用同一账号学习；具体抵扣或优惠规则以上架页面说明为准。",
  ],
  trialCtaLabel: "去课程中心购买试听课",
  trialCtaHref: "/courses",
  pathTitle: "完整8节课学习路径",
  pathIntro:
    "销售页展示的是完整课程设计：8节课从产品设计到项目展示。学习后台显示的是当前已绑定视频、可立即播放的课时；后续视频绑定后会进入学习目录。这样区分后，家长能清楚知道课程目标完整，也能知道当前能马上观看哪些内容。",
  lessonPlan: [
    {
      title: "第1课：认识小程序与班级日记产品设计",
      goal: "理解小程序是什么，明确“班级情绪日记本”的用户、场景和第一版功能。",
      output: "产品目标卡、核心用户故事、第一版功能清单。",
      studentAction: "和AI一起头脑风暴，筛选真正需要的功能，画出第一版页面草图。",
      parentSupport: "帮助孩子联系真实校园场景，确认项目是否尊重同学隐私。",
    },
    {
      title: "第2课：小程序页面结构：WXML、WXSS、JS",
      goal: "认识小程序页面的基本组成，知道结构、样式、逻辑各自负责什么。",
      output: "第一个可预览页面，完成标题、按钮、卡片和基础样式修改。",
      studentAction: "跟着视频修改页面，向AI询问不懂的标签和样式含义。",
      parentSupport: "确认开发工具安装和预览流程能正常运行。",
    },
    {
      title: "第3课：账号、班级与数据流",
      goal: "理解账号、班级、API、服务器、数据库和 token 的关系。",
      output: "注册登录、创建班级、加入班级的流程图和基础功能体验。",
      studentAction: "用自己的话讲清楚“点登录后数据去了哪里”。",
      parentSupport: "提醒孩子不要使用真实敏感个人信息做测试。",
    },
    {
      title: "第4课：发布班级日记：表单与数据提交",
      goal: "学习表单输入、匿名开关、内容校验和提交反馈。",
      output: "可发布的第一篇班级情绪日记。",
      studentAction: "完成日记发布功能，测试空内容、重复提交和加载状态。",
      parentSupport: "陪孩子讨论哪些内容适合公开、哪些内容不应该发布。",
    },
    {
      title: "第5课：班级日记流：读取、展示与互动",
      goal: "学习列表读取、页面刷新、点赞、评论和详情页。",
      output: "可浏览、可互动的班级日记流。",
      studentAction: "实现日记列表和互动按钮，记录遇到的报错并尝试用AI排查。",
      parentSupport: "帮助孩子观察页面是否容易理解，提出一个改进建议。",
    },
    {
      title: "第6课：匿名显示与责任边界",
      goal: "理解匿名显示不是无人负责，而是同学端匿名、管理员必要时可追溯。",
      output: "匿名显示规则、权限可见表、隐私说明文案。",
      studentAction: "设计同学端和管理员端分别能看到什么信息。",
      parentSupport: "和孩子讨论网络表达、隐私保护和责任边界。",
    },
    {
      title: "第7课：管理员后台与服务端守门人",
      goal: "理解前端入口不等于安全边界，学习管理员后台和服务端权限判断。",
      output: "管理员处理入班申请、成员管理和举报处理的功能框架。",
      studentAction: "完成管理员视角的关键流程，测试普通用户不能越权操作。",
      parentSupport: "检查孩子是否能解释“为什么需要服务端判断权限”。",
    },
    {
      title: "第8课：测试、发布与项目展示",
      goal: "完成最终联调，准备项目展示和后续迭代计划。",
      output: "可演示项目、测试清单、3分钟项目讲解稿。",
      studentAction: "用不同角色测试项目，修复关键问题，录制或现场完成项目展示。",
      parentSupport: "做一次观众，听孩子讲作品，并问一个关于用户和隐私的问题。",
    },
  ],
  qaTitle: "直播答疑怎么安排？",
  qaDescription:
    "录播课负责系统学习，直播答疑负责解决卡点和做阶段复盘。完整课购买后进入答疑通知渠道，按批次安排线上答疑；如当期人数较少，会采用集中答疑或文字答疑方式保证问题被处理。",
  qaItems: [
    {
      title: "频率",
      description: "建议每2周1次线上答疑；开课早期和项目收尾阶段可根据问题集中度增加文字答疑。",
    },
    {
      title: "形式",
      description: "腾讯会议/飞书会议等线上会议为主，重点讲共性问题、调试思路和作品优化方向。",
    },
    {
      title: "答疑范围",
      description: "课程环境配置、视频中代码报错、功能理解、AI提问方式、项目展示和隐私设计问题。",
    },
    {
      title: "提问方式",
      description: "购买后按通知提交问题，建议附上截图、报错信息、已尝试步骤，便于老师定位。",
    },
    {
      title: "回放",
      description: "适合公开的共性答疑会尽量提供回放或文字纪要；涉及个人账号、隐私或具体代码截图的内容不公开传播。",
    },
    {
      title: "边界",
      description: "答疑帮助孩子理解和排错，不代写作业、不承诺替孩子完成全部项目。",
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
  trustTitle: "为什么可以信任这门课？",
  trustItems: [
    {
      title: "学生作品",
      description: "首批学员作品会在获得家长授权后展示。当前页面先展示课程示范项目的功能范围和8节学习路径，避免用未经授权的孩子作品做宣传。",
    },
    {
      title: "家长评价",
      description: "首批试听和完整课反馈会在征得授权后补充。现阶段先把课程目标、交付边界、退款规则和答疑方式写清楚，方便家长独立判断。",
    },
    {
      title: "老师资质",
      description: "Watson 老师曾任腾讯云 AI 产品运营负责人，腾讯中级讲师，长期参与互联网产品、AI产品和商业化工作。",
    },
    {
      title: "真实项目经验",
      description: "课程方法来自真实产品开发和高校小程序赛事辅导经验，而不是把语法知识简单搬进视频。",
    },
    {
      title: "媒体与公开活动",
      description: "关于老师页已整理过往媒体报道和高校公开活动链接，家长可以自行查看来源。",
    },
    {
      title: "服务保障",
      description: "提供录播学习、阶段答疑、售后邮箱和明确退款规则；不夸大竞赛、升学或等级结果。",
    },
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
      question: "页面写完整8节课，但我的课程里显示的课时数不一样，是不是没交付完整？",
      answer: "不是。销售页展示的是完整课程设计，共8节课；“我的课程”和学习后台显示的是当前已绑定视频、可立即播放的课时。后续视频绑定后会进入学习目录。购买前如果介意当前开放进度，建议先购买试听课确认节奏。",
    },
    {
      question: "试听课和完整课是什么关系？",
      answer: "试听课会作为单独课程上架，价格 HK$9.9，适合先判断孩子是否能跟上、是否喜欢项目式学习。完整课是8节系统课程，围绕同一个真实小程序项目逐步完成。",
    },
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
      answer: "录播课是主要学习内容，孩子可按自己的节奏学习；直播答疑用于解答环境配置、代码报错、功能理解、AI提问方式和作品展示问题。建议每2周1次线上答疑，具体批次和方式以购买后通知为准。",
    },
    {
      question: "设备和环境配置需要准备什么？",
      answer: "需要一台可联网 Windows 或 Mac 电脑、一部安装微信的手机，以及能够完成基础输入、复制粘贴、打开文件的操作能力。9-11岁孩子建议家长在前1-2节课协助安装和登录。",
    },
    {
      question: "如果环境配置卡住怎么办？",
      answer: "先按课程说明截图记录问题，再通过售后邮箱或答疑渠道提交。请附上电脑系统、报错截图和已尝试步骤，老师会优先帮助定位课程相关环境问题。",
    },
    {
      question: "课程会承诺竞赛获奖或升学结果吗？",
      answer: "不会。课程目标是帮助孩子完成真实作品，建立产品思维、AI协作、编程基础和表达展示能力，不承诺竞赛获奖、升学录取或达到某个等级。",
    },
    {
      question: "孩子做的是情绪日记，会不会涉及隐私风险？",
      answer: "课程会专门讲匿名显示、管理员可追溯、举报处理和不使用真实敏感信息测试。项目学习阶段以理解产品责任为主，不鼓励孩子收集或公开同学真实隐私。",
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
    return Array.isArray(overrideValue) ? overrideValue : defaultValue;
  }

  if (isPlainObject(defaultValue)) {
    const override = isPlainObject(overrideValue) ? overrideValue : {};
    return Object.fromEntries(
      Object.entries(defaultValue).map(([key, value]) => [key, mergeSiteConfigWithDefaults(value, override[key])]),
    );
  }

  return overrideValue === undefined || overrideValue === null ? defaultValue : overrideValue;
}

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
    siteTitle: "跟我练AI编程｜Watson老师带孩子用AI做真实小程序",
    siteDescription:
      "前腾讯AI产品专家 Watson 老师设计的青少年 AI 编程项目课，面向9-15岁孩子，8节课从0到1完成微信小程序作品。不只学代码，更学习产品思维、AI协作、隐私责任和项目展示。",
    ogTitle: "跟我练AI编程｜Watson老师带孩子用AI做真实小程序",
    ogDescription: SITE_BRAND.slogan,
    navHomeLabel: "首页",
    navCoursesLabel: "课程",
    navAboutLabel: "关于老师",
    navMyCoursesLabel: "我的课程",
    loginCtaLabel: "登录",
    mainCourseSlug: MAIN_COURSE.slug,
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
    purchaseLoadingLabel: "正在创建订单",
    purchaseSignedInLabel: "立即购买",
    purchaseSignedOutLabel: "登录并购买",
    genericRequestError: "请求失败，请稍后再试",
    createOrderError: "创建订单失败，请稍后再试",
    loginSuccessText: "登录成功，正在进入课程中心。",
    registerSuccessText: "账号已创建，正在进入课程中心。",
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
    primaryCtaLabel: "先看课程与试听",
    primaryCtaHref: "/courses",
    secondaryCtaLabel: "查看最终作品说明",
    secondaryCtaHref: "/courses/ai-miniprogram-course",
    features: HOME_CONTENT.features,
    heroImage: SITE_BRAND.coursePoster,
    heroImageAlt: "AI+小程序编程课推广图",
    earlyBirdBadgeLabel: "早鸟价",
    regularPriceBadgeLabel: "正价",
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
    title: "先试听，再决定是否报名完整 AI 小程序课",
    content:
      "课程中心会同时展示试听课和完整课。试听课用于判断孩子是否喜欢项目式学习、是否能跟上老师节奏；完整课则围绕“班级情绪日记本”完成8节系统学习和作品展示。",
    promoEyebrow: "完整课说明",
    promoTitle: MAIN_COURSE.listTitle,
    promoText:
      "完整课为8节课程设计，{promoLabel} {price}，原价 {regularPrice}。购买后 {validityDays} 天内可反复观看。",
    promoServiceText: "试听课将作为单独课程上架，价格 HK$9.9。建议先购买试听课，确认孩子适合后再报名完整课。完整课服务形式：{serviceModel}。",
  },
  courseDetail: {
    eyebrow: "AI编程项目课 · 真实小程序作品",
    badges: ["9-15岁", "零基础可学", "完整8节课", "试听课可先买", "录播+直播答疑"],
    diagnosticTitle: COURSE_DETAIL_CONTENT.diagnosticTitle,
    diagnosticItems: COURSE_DETAIL_CONTENT.diagnosticItems,
    projectDemoTitle: COURSE_DETAIL_CONTENT.projectDemoTitle,
    projectDemoSubtitle: COURSE_DETAIL_CONTENT.projectDemoSubtitle,
    projectDemoDescription: COURSE_DETAIL_CONTENT.projectDemoDescription,
    projectDemoItems: COURSE_DETAIL_CONTENT.projectDemoItems,
    demoCtaLabel: COURSE_DETAIL_CONTENT.demoCtaLabel,
    demoCtaHref: COURSE_DETAIL_CONTENT.demoCtaHref,
    trialTitle: COURSE_DETAIL_CONTENT.trialTitle,
    trialSubtitle: COURSE_DETAIL_CONTENT.trialSubtitle,
    trialDescription: COURSE_DETAIL_CONTENT.trialDescription,
    trialItems: COURSE_DETAIL_CONTENT.trialItems,
    trialCtaLabel: COURSE_DETAIL_CONTENT.trialCtaLabel,
    trialCtaHref: COURSE_DETAIL_CONTENT.trialCtaHref,
    pathTitle: COURSE_DETAIL_CONTENT.pathTitle,
    pathIntro: COURSE_DETAIL_CONTENT.pathIntro,
    lessonPlan: COURSE_DETAIL_CONTENT.lessonPlan,
    qaTitle: COURSE_DETAIL_CONTENT.qaTitle,
    qaDescription: COURSE_DETAIL_CONTENT.qaDescription,
    qaItems: COURSE_DETAIL_CONTENT.qaItems,
    outlineTitle: "当前可播放课时",
    emptyLessonSummary: "付费后在有效期内观看完整视频。",
    outcomesTitle: "学完你将获得",
    outcomes: COURSE_DETAIL_CONTENT.outcomes,
    audienceTitle: "适合人群",
    audience: COURSE_DETAIL_CONTENT.audience,
    notForTitle: "不适合人群",
    notFor: COURSE_DETAIL_CONTENT.notFor,
    highlightsTitle: "课程特色",
    highlights: COURSE_DETAIL_CONTENT.highlights,
    trustTitle: COURSE_DETAIL_CONTENT.trustTitle,
    trustItems: COURSE_DETAIL_CONTENT.trustItems,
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
    sidebarNote: "完整课程设计为8节课。学习后台会显示当前已绑定视频、可立即播放的课时；后续视频绑定后会进入课程目录。支付成功后进入“我的课程”学习，售后邮箱：{supportEmail}",
  },
} as const;
