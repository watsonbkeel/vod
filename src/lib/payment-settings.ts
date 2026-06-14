import { prisma } from "./db";

export type WeifutongPaymentConfig = {
  gatewayUrl: string;
  merchantId: string;
  key: string;
  currency: string;
  alipayService: string;
  wechatService: string;
  alipayPaymentInst: string;
};

const PAYMENT_SETTINGS_KEY = "payment-settings";

const DEFAULT_PAYMENT_SETTINGS: WeifutongPaymentConfig = {
  gatewayUrl: process.env.WEIFUTONG_GATEWAY_URL || process.env.WALLYT_DOMAIN_URL || process.env.WEIFUTONG_DOMAIN_URL || "",
  merchantId: process.env.WEIFUTONG_MCH_ID || process.env.WALLYT_MCH_ID || "",
  key: process.env.WEIFUTONG_KEY || process.env.WEIFUTONG_SIGNATURE_KEY || process.env.WALLYT_SIGNATURE_KEY || "",
  currency: process.env.WEIFUTONG_CURRENCY || process.env.WALLYT_CURRENCY || "",
  alipayService: process.env.WEIFUTONG_ALIPAY_SERVICE || process.env.WALLYT_ALIPAY_SERVICE || "pay.alipay.native.intl",
  wechatService: process.env.WEIFUTONG_WECHAT_SERVICE || process.env.WALLYT_WECHAT_SERVICE || "pay.weixin.native.intl",
  alipayPaymentInst: process.env.WEIFUTONG_ALIPAY_PAYMENT_INST || "ALIPAYCN",
};

function normalizeConfig(value: Partial<WeifutongPaymentConfig> | null | undefined): WeifutongPaymentConfig {
  return {
    gatewayUrl: value?.gatewayUrl?.trim() || DEFAULT_PAYMENT_SETTINGS.gatewayUrl,
    merchantId: value?.merchantId?.trim() || DEFAULT_PAYMENT_SETTINGS.merchantId,
    key: value?.key?.trim() || DEFAULT_PAYMENT_SETTINGS.key,
    currency: value?.currency?.trim() || DEFAULT_PAYMENT_SETTINGS.currency,
    alipayService: value?.alipayService?.trim() || DEFAULT_PAYMENT_SETTINGS.alipayService,
    wechatService: value?.wechatService?.trim() || DEFAULT_PAYMENT_SETTINGS.wechatService,
    alipayPaymentInst: value?.alipayPaymentInst?.trim() || DEFAULT_PAYMENT_SETTINGS.alipayPaymentInst,
  };
}

export async function getWeifutongPaymentConfig() {
  const record = await prisma.siteSetting.findUnique({ where: { key: PAYMENT_SETTINGS_KEY } });
  return normalizeConfig((record?.value as Partial<WeifutongPaymentConfig> | null) ?? null);
}

export async function upsertWeifutongPaymentConfig(value: Partial<WeifutongPaymentConfig>) {
  const current = await getWeifutongPaymentConfig();
  const next = normalizeConfig({ ...current, ...value });

  await prisma.siteSetting.upsert({
    where: { key: PAYMENT_SETTINGS_KEY },
    update: { value: next },
    create: { key: PAYMENT_SETTINGS_KEY, value: next },
  });

  return next;
}
