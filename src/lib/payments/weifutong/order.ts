import { parseWeifutongXml, postWeifutongXml } from "./xml";
import { getWeifutongCurrency, getWeifutongGatewayUrl, getWeifutongKey, getWeifutongMerchantId } from "./config";

export type WeifutongChannel = "alipay" | "wechat";

type WeifutongOrderInput = {
  channel: WeifutongChannel;
  merchantOrderNo: string;
  body: string;
  amountCents: number;
  notifyUrl: string;
  callbackUrl: string;
  clientIp: string;
};

export type WeifutongOrderPayment = {
  mode: "weifutong";
  gatewayUrl: string;
  payload: Record<string, string>;
  codeUrl: string | null;
  codeImageUrl: string | null;
  payInfo: string | null;
  raw: Record<string, string>;
};

function getWeifutongService(channel: WeifutongChannel) {
  if (channel === "wechat") {
    return process.env.WEIFUTONG_WECHAT_SERVICE || process.env.WALLYT_WECHAT_SERVICE || "pay.weixin.native.intl";
  }

  return process.env.WEIFUTONG_ALIPAY_SERVICE || process.env.WALLYT_ALIPAY_SERVICE || "pay.alipay.native.intl";
}

function getWeifutongPaymentInst() {
  if (getWeifutongCurrency() !== "HKD") {
    return "";
  }

  return process.env.WEIFUTONG_ALIPAY_PAYMENT_INST || "ALIPAYCN";
}

function formatWeifutongTime(date: Date) {
  const pad = (value: number) => value.toString().padStart(2, "0");

  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

export function canUseWeifutong() {
  return Boolean(getWeifutongGatewayUrl() && getWeifutongMerchantId() && getWeifutongKey());
}

export async function createWeifutongOrder(input: WeifutongOrderInput): Promise<WeifutongOrderPayment> {
  const gatewayUrl = getWeifutongGatewayUrl();
  const merchantId = getWeifutongMerchantId();

  if (!gatewayUrl || !merchantId) {
    throw new Error("威富通商户配置不完整");
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 10 * 60 * 1000);
  const payload: Record<string, string> = {
    service: getWeifutongService(input.channel),
    version: "2.0",
    charset: "UTF-8",
    sign_type: "MD5",
    mch_id: merchantId,
    out_trade_no: input.merchantOrderNo,
    device_info: "WEB",
    body: input.body,
    total_fee: String(input.amountCents),
    mch_create_ip: input.clientIp,
    notify_url: input.notifyUrl,
    time_start: formatWeifutongTime(now),
    time_expire: formatWeifutongTime(expiresAt),
    product_id: input.merchantOrderNo,
    nonce_str: crypto.randomUUID().replaceAll("-", ""),
  };

  if (input.channel === "alipay") {
    payload.callback_url = input.callbackUrl;
    const paymentInst = getWeifutongPaymentInst();

    if (paymentInst) {
      payload.payment_inst = paymentInst;
    }
  }

  const text = await postWeifutongXml(payload);
  const raw = parseWeifutongXml(text, ["status", "message", "result_code", "err_code", "err_msg", "code_url", "code_img_url", "pay_info", "pay_url", "nonce_str", "sign"]);

  if (raw.status !== "0" || raw.result_code !== "0") {
    throw new Error(raw.err_msg || raw.message || "威富通下单失败");
  }

  return {
    mode: "weifutong",
    gatewayUrl,
    payload,
    codeUrl: raw.code_url || raw.pay_url || null,
    codeImageUrl: raw.code_img_url || null,
    payInfo: raw.pay_info || null,
    raw,
  };
}
