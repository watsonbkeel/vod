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

const studentWorkSchema = z.object({
  title: z.string(),
  description: z.string(),
  image: z.string(),
  imageAlt: z.string(),
});

const plannedLessonSchema = z.object({
  title: z.string(),
  summary: z.string(),
  deliverable: z.string(),
});

const mediaReportSchema = z.object({
  title: z.string(),
  source: z.string(),
  publishedAt: z.string(),
  url: z.string(),
  summary: z.string(),
});

const mainCourseMilestoneSchema = z.object({
  label: z.string(),
  description: z.string(),
});

const mainCourseTrackSchema = z.object({
  label: z.string(),
  title: z.string(),
  description: z.string(),
  focus: z.string(),
});

const mainCourseLessonOutputSchema = z.object({
  output: z.string(),
  skill: z.string(),
});

const mainCourseBreakdownSchema = z.object({
  percentage: z.string(),
  title: z.string(),
  description: z.string(),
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
    featuredCourseSlug: z.string(),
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
    wechatPaymentLabel: z.string(),
    purchaseLoadingLabel: z.string(),
    purchaseOwnedLabel: z.string(),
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
    trustBadges: z.array(z.string()),
    heroImage: z.string(),
    heroImageAlt: z.string(),
    earlyBirdBadgeLabel: z.string(),
    regularPriceBadgeLabel: z.string(),
    trialNoticeTitle: z.string(),
    trialNoticeText: z.string(),
    trialNoticeCtaLabel: z.string(),
    trialNoticeCtaHref: z.string(),
    studentWorksEyebrow: z.string(),
    studentWorksTitle: z.string(),
    studentWorksIntro: z.string(),
    studentWorks: z.array(studentWorkSchema),
    studentWorksCtaLabel: z.string(),
    studentWorksCtaHref: z.string(),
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
    playableOutlineTitle: z.string(),
    outlineTitle: z.string(),
    outlineIntro: z.string(),
    emptyLessonSummary: z.string(),
    lessonDeliverableLabel: z.string(),
    plannedLessons: z.array(plannedLessonSchema),
    outcomesTitle: z.string(),
    outcomes: z.array(z.string()),
    audienceTitle: z.string(),
    audience: z.array(z.string()),
    notForTitle: z.string(),
    notFor: z.array(z.string()),
    highlightsTitle: z.string(),
    highlights: z.array(z.string()),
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
  mainCourseDetail: z.object({
    eyebrow: z.string(),
    title: z.string(),
    subtitle: z.string(),
    description: z.string(),
    coverAlt: z.string(),
    resultBadges: z.array(z.string()),
    saleLabel: z.string(),
    regularPriceLabel: z.string(),
    durationLabel: z.string(),
    validityLabel: z.string(),
    ageRangeLabel: z.string(),
    learningModeLabel: z.string(),
    learningMode: z.string(),
    viewStudentWorksLabel: z.string(),
    lessonTaskLabel: z.string(),
    lessonOutputLabel: z.string(),
    includedAvailabilityPrefix: z.string(),
    signupCtaLabel: z.string(),
    ownedCtaLabel: z.string(),
    availabilityBadgeSuffix: z.string(),
    availabilityTitle: z.string(),
    availabilityDescription: z.string(),
    studentWorksEyebrow: z.string(),
    studentWorksTitle: z.string(),
    studentWorksDescription: z.string(),
    parentTitle: z.string(),
    parentDescription: z.string(),
    parentMilestones: z.array(mainCourseMilestoneSchema),
    tracksTitle: z.string(),
    tracksDescription: z.string(),
    tracks: z.array(mainCourseTrackSchema),
    roadmapTitle: z.string(),
    roadmapDescription: z.string(),
    lessonOutputs: z.array(mainCourseLessonOutputSchema),
    creationSpaceTitle: z.string(),
    creationBreakdown: z.array(mainCourseBreakdownSchema),
    teacherEyebrow: z.string(),
    teacherTitle: z.string(),
    teacherIntro: z.string(),
    teacherHighlights: z.array(z.string()),
    includedTitle: z.string(),
    includedDescription: z.string(),
    includedItems: z.array(z.string()),
    audienceTitle: z.string(),
    audience: z.array(z.string()),
    notForTitle: z.string(),
    notFor: z.array(z.string()),
    requirementsTitle: z.string(),
    requirements: z.string(),
    faqTitle: z.string(),
    faq: z.array(faqItemSchema),
    purchaseNotesTitle: z.string(),
    purchaseNotes: z.array(z.string()),
    refundTitle: z.string(),
    refundPolicy: z.string(),
    closingEyebrow: z.string(),
    closingTitle: z.string(),
    closingDescription: z.string(),
  }),
});

export type SiteConfig = z.infer<typeof siteConfigSchema>;

const LEGACY_PROMO_TEXT = "早鸟价 {price} 元，正价 {regularPrice} 元。购买后 {validityDays} 天内可反复观看。";
const LEGACY_LOGIN_SUCCESS_TEXT = "登录成功，正在进入课程中心。";
const LEGACY_REGISTER_SUCCESS_TEXT = "账号已创建，正在进入课程中心。";
const LEGACY_HOME_TITLE = "用AI做出真实小程序，让孩子成为创造者而非消费者";
const LEGACY_DB_HOME_TITLE = "用AI做出真实小程序 让孩子变成创造者";
const LEGACY_DB_HOME_CONTENT =
  "前腾讯AI产品专家 Watson 老师设计，带9-15岁孩子从0到1完成微信小程序作品。课程不只教代码，更训练产品思维、AI协作、隐私责任和项目展示。孩子将围绕每一个课程主题完成一个能演示、能复盘的真实项目，把屏幕时间转化为创造力训练。";
const LEGACY_HOME_PRIMARY_CTA = "查看课程";
const LEGACY_HOME_PRIMARY_CTA_HREF = "/courses";
const LEGACY_HOME_SECONDARY_CTA = "了解 Watson 老师";
const LEGACY_HOME_SECONDARY_CTA_HREF = "/about";
const LEGACY_COURSE_OUTLINE_TITLE = "课程大纲";
const LEGACY_COURSE_SIDEBAR_NOTE = "当前仅展示已上传并可播放的课时。新课时完成视频绑定后会自动进入课程目录。支付成功后进入“我的课程”学习，售后邮箱：{supportEmail}";

function cloneDefaultConfig(): SiteConfig {
  return siteConfigSchema.parse(DEFAULT_SITE_CONFIG);
}

function shouldUseDefaultText(value: string, legacyValues: readonly string[]) {
  return legacyValues.includes(value);
}

function applyStorefrontDefaults(config: SiteConfig): SiteConfig {
  return {
    ...config,
    home: {
      ...config.home,
      title: shouldUseDefaultText(config.home.title, [LEGACY_HOME_TITLE, LEGACY_DB_HOME_TITLE]) ? DEFAULT_SITE_CONFIG.home.title : config.home.title,
      content: config.home.content === LEGACY_DB_HOME_CONTENT ? DEFAULT_SITE_CONFIG.home.content : config.home.content,
      primaryCtaLabel: config.home.primaryCtaLabel === LEGACY_HOME_PRIMARY_CTA ? DEFAULT_SITE_CONFIG.home.primaryCtaLabel : config.home.primaryCtaLabel,
      primaryCtaHref: config.home.primaryCtaHref === LEGACY_HOME_PRIMARY_CTA_HREF ? DEFAULT_SITE_CONFIG.home.primaryCtaHref : config.home.primaryCtaHref,
      secondaryCtaLabel: config.home.secondaryCtaLabel === LEGACY_HOME_SECONDARY_CTA ? DEFAULT_SITE_CONFIG.home.secondaryCtaLabel : config.home.secondaryCtaLabel,
      secondaryCtaHref: config.home.secondaryCtaHref === LEGACY_HOME_SECONDARY_CTA_HREF ? DEFAULT_SITE_CONFIG.home.secondaryCtaHref : config.home.secondaryCtaHref,
    },
    courseDetail: {
      ...config.courseDetail,
      outlineTitle: config.courseDetail.outlineTitle === LEGACY_COURSE_OUTLINE_TITLE ? DEFAULT_SITE_CONFIG.courseDetail.outlineTitle : config.courseDetail.outlineTitle,
      sidebarNote: config.courseDetail.sidebarNote === LEGACY_COURSE_SIDEBAR_NOTE ? DEFAULT_SITE_CONFIG.courseDetail.sidebarNote : config.courseDetail.sidebarNote,
      faq: config.courseDetail.faq.length < DEFAULT_SITE_CONFIG.courseDetail.faq.length ? [...DEFAULT_SITE_CONFIG.courseDetail.faq] : config.courseDetail.faq,
    },
  };
}

function applyCurrencyDefaults(config: SiteConfig): SiteConfig {
  const withAuthDefaults = applyStorefrontDefaults({
    ...config,
    global: {
      ...config.global,
      loginSuccessText: config.global.loginSuccessText === LEGACY_LOGIN_SUCCESS_TEXT ? DEFAULT_SITE_CONFIG.global.loginSuccessText : config.global.loginSuccessText,
      registerSuccessText: config.global.registerSuccessText === LEGACY_REGISTER_SUCCESS_TEXT ? DEFAULT_SITE_CONFIG.global.registerSuccessText : config.global.registerSuccessText,
    },
  });

  if (process.env.WEIFUTONG_CURRENCY?.toUpperCase() !== "HKD") {
    return withAuthDefaults;
  }

  return {
    ...withAuthDefaults,
    global: {
      ...withAuthDefaults.global,
      currencyPrefix: withAuthDefaults.global.currencyPrefix === "¥" || withAuthDefaults.global.currencyPrefix === "￥" ? "HK$" : withAuthDefaults.global.currencyPrefix,
      courseCardRegularPriceUnit: withAuthDefaults.global.courseCardRegularPriceUnit === "元" ? "" : withAuthDefaults.global.courseCardRegularPriceUnit,
    },
    courses: {
      ...withAuthDefaults.courses,
      promoText: withAuthDefaults.courses.promoText === LEGACY_PROMO_TEXT ? DEFAULT_SITE_CONFIG.courses.promoText : withAuthDefaults.courses.promoText,
    },
    courseDetail: {
      ...withAuthDefaults.courseDetail,
      priceLabel: withAuthDefaults.courseDetail.priceLabel === "早鸟价" ? DEFAULT_SITE_CONFIG.courseDetail.priceLabel : withAuthDefaults.courseDetail.priceLabel,
      regularPriceLabel: withAuthDefaults.courseDetail.regularPriceLabel === "正价" ? DEFAULT_SITE_CONFIG.courseDetail.regularPriceLabel : withAuthDefaults.courseDetail.regularPriceLabel,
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
