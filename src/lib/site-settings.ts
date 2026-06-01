import { z } from "zod";
import { prisma } from "@/lib/db";
import { DEFAULT_SITE_CONFIG, mergeSiteConfigWithDefaults } from "@/lib/site-content";

const textItemSchema = z.object({
  title: z.string(),
  description: z.string(),
});

const faqItemSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

const mediaReportSchema = z.object({
  title: z.string(),
  source: z.string(),
  publishedAt: z.string(),
  url: z.string(),
  summary: z.string(),
});

const lessonPlanItemSchema = z.object({
  title: z.string(),
  goal: z.string(),
  output: z.string(),
  studentAction: z.string(),
  parentSupport: z.string(),
});

const siteConfigSchema = z.object({
  global: z.object({
    name: z.string(),
    shortName: z.string(),
    teacherName: z.string(),
    teacherDisplayName: z.string(),
    companyName: z.string(),
    supportEmail: z.string(),
    slogan: z.string(),
    logo: z.string(),
    shareImage: z.string(),
    siteTitle: z.string(),
    siteDescription: z.string(),
    ogTitle: z.string(),
    ogDescription: z.string(),
    navHomeLabel: z.string(),
    navCoursesLabel: z.string(),
    navAboutLabel: z.string(),
    navMyCoursesLabel: z.string(),
    loginCtaLabel: z.string(),
    mainCourseSlug: z.string(),
    regularPriceCents: z.number(),
    ageRange: z.string(),
    serviceModel: z.string(),
    loginEyebrow: z.string(),
    loginTitle: z.string(),
    loginHint: z.string(),
    purchaseHint: z.string(),
    orderHelpText: z.string(),
    myCoursesIntro: z.string(),
    myCoursesEmpty: z.string(),
    myCoursesTitle: z.string(),
    orderSectionTitle: z.string(),
    continueLearningLabel: z.string(),
    continuePayingLabel: z.string(),
    orderClosedLabel: z.string(),
    logoutLabel: z.string(),
    currencyPrefix: z.string(),
    courseCardCtaLabel: z.string(),
    courseCoverAltText: z.string(),
    lessonCountUnitLabel: z.string(),
    validityLabelPrefix: z.string(),
    courseCardRegularPriceUnit: z.string(),
    purchasePaymentLabel: z.string(),
    purchaseLoadingLabel: z.string(),
    purchaseSignedInLabel: z.string(),
    purchaseSignedOutLabel: z.string(),
    genericRequestError: z.string(),
    createOrderError: z.string(),
    loginSuccessText: z.string(),
    registerSuccessText: z.string(),
    loginErrorText: z.string(),
    phoneLabel: z.string(),
    phonePlaceholder: z.string(),
    passwordLabel: z.string(),
    passwordPlaceholder: z.string(),
    loginSubmitLabel: z.string(),
    loginSubmittingLabel: z.string(),
    orderPageEyebrow: z.string(),
    orderPaidTitle: z.string(),
    orderClosedTitle: z.string(),
    orderPendingTitle: z.string(),
    orderCourseLabel: z.string(),
    orderNoLabel: z.string(),
    orderPaymentMethodLabel: z.string(),
    orderAmountLabel: z.string(),
    orderPaymentSuffix: z.string(),
    orderPaidRedirectText: z.string(),
    orderClosedHelpText: z.string(),
    orderRepurchaseLabel: z.string(),
    orderScanText: z.string(),
    orderQrAlt: z.string(),
    orderQrLoadingText: z.string(),
    orderRemainingPrefix: z.string(),
    orderCheckingLabel: z.string(),
    orderCheckLabel: z.string(),
    orderFallbackLinkLabel: z.string(),
    orderStatusCheckError: z.string(),
    orderQrLoadError: z.string(),
    myCoursesValidityLabel: z.string(),
    myCoursesLessonCountPrefix: z.string(),
    myCoursesPlayableLessonUnit: z.string(),
    orderExpiresPrefix: z.string(),
    orderExpiredText: z.string(),
  }),
  home: z.object({
    title: z.string(),
    content: z.string(),
    eyebrow: z.string(),
    primaryCtaLabel: z.string(),
    primaryCtaHref: z.string(),
    secondaryCtaLabel: z.string(),
    secondaryCtaHref: z.string(),
    features: z.array(textItemSchema),
    heroImage: z.string(),
    heroImageAlt: z.string(),
    earlyBirdBadgeLabel: z.string(),
    regularPriceBadgeLabel: z.string(),
    audienceLabel: z.string(),
    audienceTitle: z.string(),
    audience: z.string(),
    notAudience: z.string(),
    teacherLabel: z.string(),
    teacherTitle: z.string(),
    teacherIntro: z.string(),
    teacherImage: z.string(),
    teacherImageAlt: z.string(),
    teacherAchievements: z.array(z.string()),
    coursesEyebrow: z.string(),
    coursesTitle: z.string(),
    coursesLinkLabel: z.string(),
  }),
  about: z.object({
    title: z.string(),
    content: z.string(),
    eyebrow: z.string(),
    avatarImage: z.string(),
    avatarAlt: z.string(),
    certificateEyebrow: z.string(),
    certificateTitle: z.string(),
    certificateImage: z.string(),
    certificateAlt: z.string(),
    cards: z.array(textItemSchema),
    achievementsLabel: z.string(),
    achievements: z.array(z.string()),
    mediaLabel: z.string(),
    mediaTitle: z.string(),
    mediaIntro: z.string(),
    mediaReports: z.array(mediaReportSchema),
    serviceLabel: z.string(),
    serviceSteps: z.array(z.string()),
  }),
  courses: z.object({
    eyebrow: z.string(),
    title: z.string(),
    content: z.string(),
    promoEyebrow: z.string(),
    promoTitle: z.string(),
    promoText: z.string(),
    promoServiceText: z.string(),
  }),
  courseDetail: z.object({
    eyebrow: z.string(),
    badges: z.array(z.string()),
    diagnosticTitle: z.string(),
    diagnosticItems: z.array(z.string()),
    projectDemoTitle: z.string(),
    projectDemoSubtitle: z.string(),
    projectDemoDescription: z.string(),
    projectDemoItems: z.array(textItemSchema),
    demoCtaLabel: z.string(),
    demoCtaHref: z.string(),
    trialTitle: z.string(),
    trialSubtitle: z.string(),
    trialDescription: z.string(),
    trialItems: z.array(z.string()),
    trialCtaLabel: z.string(),
    trialCtaHref: z.string(),
    pathTitle: z.string(),
    pathIntro: z.string(),
    lessonPlan: z.array(lessonPlanItemSchema),
    qaTitle: z.string(),
    qaDescription: z.string(),
    qaItems: z.array(textItemSchema),
    outlineTitle: z.string(),
    emptyLessonSummary: z.string(),
    outcomesTitle: z.string(),
    outcomes: z.array(z.string()),
    audienceTitle: z.string(),
    audience: z.array(z.string()),
    notForTitle: z.string(),
    notFor: z.array(z.string()),
    highlightsTitle: z.string(),
    highlights: z.array(z.string()),
    trustTitle: z.string(),
    trustItems: z.array(textItemSchema),
    requirementsTitle: z.string(),
    requirements: z.string(),
    purchaseNotesTitle: z.string(),
    purchaseNotes: z.array(z.string()),
    refundTitle: z.string(),
    refundPolicy: z.string(),
    faqTitle: z.string(),
    faq: z.array(faqItemSchema),
    priceLabel: z.string(),
    regularPriceLabel: z.string(),
    validityPrefix: z.string(),
    lessonCountLabel: z.string(),
    watchMethodLabel: z.string(),
    watchMethod: z.string(),
    serviceModelLabel: z.string(),
    ageRangeLabel: z.string(),
    sidebarNote: z.string(),
  }),
});

export type SiteConfig = z.infer<typeof siteConfigSchema>;

const LEGACY_PROMO_TEXT = "早鸟价 {price} 元，正价 {regularPrice} 元。购买后 {validityDays} 天内可反复观看。";
const LEGACY_HOME_TITLE = "用AI做出真实小程序 让孩子变成创造者";
const LEGACY_HOME_CONTENT = "前腾讯AI产品专家 Watson 老师设计，带9-15岁孩子从0到1完成微信小程序作品。课程不只教代码，更训练产品思维、AI协作、隐私责任和项目展示。孩子将围绕“班级情绪日记本”完成一个能演示、能复盘的真实项目，把屏幕时间转化为创造力训练。";
const LEGACY_COURSES_TITLE = "用AI做真实小程序，培养面向未来的创造力";

function cloneDefaultConfig(): SiteConfig {
  return siteConfigSchema.parse(DEFAULT_SITE_CONFIG);
}

function upgradeLegacyMarketingCopy(config: SiteConfig): SiteConfig {
  const defaults = cloneDefaultConfig();

  return {
    ...config,
    home: {
      ...config.home,
      title: config.home.title === LEGACY_HOME_TITLE ? defaults.home.title : config.home.title,
      content: config.home.content === LEGACY_HOME_CONTENT ? defaults.home.content : config.home.content,
      eyebrow: config.home.eyebrow === "AI时代 · 产品思维 · 真实作品" ? defaults.home.eyebrow : config.home.eyebrow,
      primaryCtaLabel: config.home.primaryCtaLabel === "查看课程" ? "先看课程与试听" : config.home.primaryCtaLabel,
      secondaryCtaLabel: config.home.secondaryCtaLabel === "了解 Watson 老师" ? defaults.home.secondaryCtaLabel : config.home.secondaryCtaLabel,
      secondaryCtaHref: config.home.secondaryCtaHref === "/about" ? defaults.home.secondaryCtaHref : config.home.secondaryCtaHref,
      features: config.home.features.map((feature) => feature.title).join("|") === "真实作品|产品思维|AI协作" ? defaults.home.features : config.home.features,
      audience: config.home.audience === "适合9-15岁、对编程、AI、微信小程序或创造作品感兴趣的孩子。零基础可学，但需要愿意动手操作；建议准备一台 Windows 或 Mac 电脑，以及一部安装微信的手机。"
        ? defaults.home.audience
        : config.home.audience,
      notAudience: config.home.notAudience === "不适合只想速成拿证书、完全不愿意动手、或期待一两节课学会所有编程的学习目标。课程更适合希望孩子获得逻辑拆解、产品表达、AI协作、项目展示和真实作品经验的家庭。"
        ? defaults.home.notAudience
        : config.home.notAudience,
    },
    courses: {
      ...config.courses,
      title: config.courses.title === LEGACY_COURSES_TITLE ? defaults.courses.title : config.courses.title,
      content: config.courses.content === "这里的课程围绕真实产品项目设计，适合9-15岁孩子在家长支持下学习。每门课都回答三个问题：孩子要做出什么作品，过程中学会哪些能力，最后如何展示和复盘。"
        ? defaults.courses.content
        : config.courses.content,
      promoEyebrow: config.courses.promoEyebrow === "当前主推" ? defaults.courses.promoEyebrow : config.courses.promoEyebrow,
      promoText: config.courses.promoText === LEGACY_PROMO_TEXT || config.courses.promoText === "{promoLabel} {price}，原价 {regularPrice}。购买后 {validityDays} 天内可反复观看。"
        ? defaults.courses.promoText
        : config.courses.promoText,
      promoServiceText: config.courses.promoServiceText === "{serviceModel}。直播答疑用于解答问题和补充进阶技巧，具体安排以购买后通知为准。"
        ? defaults.courses.promoServiceText
        : config.courses.promoServiceText,
    },
    courseDetail: {
      ...config.courseDetail,
      badges: config.courseDetail.badges.includes("完整8节课") ? config.courseDetail.badges : defaults.courseDetail.badges,
      outlineTitle: config.courseDetail.outlineTitle === "课程大纲" ? defaults.courseDetail.outlineTitle : config.courseDetail.outlineTitle,
      sidebarNote: config.courseDetail.sidebarNote === "当前仅展示已上传并可播放的课时。新课时完成视频绑定后会自动进入课程目录。支付成功后进入“我的课程”学习，售后邮箱：{supportEmail}"
        ? defaults.courseDetail.sidebarNote
        : config.courseDetail.sidebarNote,
      faq: config.courseDetail.faq.length < defaults.courseDetail.faq.length ? defaults.courseDetail.faq : config.courseDetail.faq,
    },
    global: {
      ...config.global,
      serviceModel: config.global.serviceModel === "纯录播点播 + 直播答疑" ? defaults.global.serviceModel : config.global.serviceModel,
      purchaseHint: config.global.purchaseHint === "支付成功后自动开通课程权益。未观看付费课时前，7日内可按规则申请退款。"
        ? "支付成功后自动开通课程权益。建议不确定时先购买 HK$9.9 试听课；完整课未观看付费课时前，7日内可按规则申请退款。"
        : config.global.purchaseHint,
      courseCardCtaLabel: config.global.courseCardCtaLabel === "查看详情" ? "查看详情 / 购买" : config.global.courseCardCtaLabel,
    },
  };
}

function applyCurrencyDefaults(config: SiteConfig): SiteConfig {
  const upgradedConfig = upgradeLegacyMarketingCopy(config);

  if (process.env.WEIFUTONG_CURRENCY?.toUpperCase() !== "HKD") {
    return upgradedConfig;
  }

  return {
    ...upgradedConfig,
    global: {
      ...upgradedConfig.global,
      currencyPrefix: upgradedConfig.global.currencyPrefix === "¥" || upgradedConfig.global.currencyPrefix === "￥" ? "HK$" : upgradedConfig.global.currencyPrefix,
      courseCardRegularPriceUnit: upgradedConfig.global.courseCardRegularPriceUnit === "元" ? "" : upgradedConfig.global.courseCardRegularPriceUnit,
    },
    courses: {
      ...upgradedConfig.courses,
      promoText: upgradedConfig.courses.promoText === LEGACY_PROMO_TEXT ? DEFAULT_SITE_CONFIG.courses.promoText : upgradedConfig.courses.promoText,
    },
    courseDetail: {
      ...upgradedConfig.courseDetail,
      priceLabel: upgradedConfig.courseDetail.priceLabel === "早鸟价" ? DEFAULT_SITE_CONFIG.courseDetail.priceLabel : upgradedConfig.courseDetail.priceLabel,
      regularPriceLabel: upgradedConfig.courseDetail.regularPriceLabel === "正价" ? DEFAULT_SITE_CONFIG.courseDetail.regularPriceLabel : upgradedConfig.courseDetail.regularPriceLabel,
    },
  };
}

export async function getSiteSettings(): Promise<SiteConfig> {
  const content = await prisma.siteContent.findUnique({ where: { key: "site-config" } });
  const parsed = siteConfigSchema.safeParse(mergeSiteConfigWithDefaults(cloneDefaultConfig(), content?.metadata));

  return applyCurrencyDefaults(parsed.success ? parsed.data : cloneDefaultConfig());
}

export function getDefaultSiteSettings(): SiteConfig {
  return applyCurrencyDefaults(cloneDefaultConfig());
}
