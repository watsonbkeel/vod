import { getWeifutongPaymentConfig } from "@/lib/payment-settings";

export async function getWeifutongGatewayUrl() {
  return (await getWeifutongPaymentConfig()).gatewayUrl;
}

export async function getWeifutongMerchantId() {
  return (await getWeifutongPaymentConfig()).merchantId;
}

export async function getWeifutongKey() {
  return (await getWeifutongPaymentConfig()).key;
}

export async function getWeifutongCurrency() {
  return (await getWeifutongPaymentConfig()).currency;
}

export async function getWeifutongAlipayService() {
  return (await getWeifutongPaymentConfig()).alipayService;
}

export async function getWeifutongWechatService() {
  return (await getWeifutongPaymentConfig()).wechatService;
}

export async function getWeifutongAlipayPaymentInst() {
  return (await getWeifutongPaymentConfig()).alipayPaymentInst;
}
