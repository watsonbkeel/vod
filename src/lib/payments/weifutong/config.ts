export function getWeifutongGatewayUrl() {
  return process.env.WEIFUTONG_GATEWAY_URL || process.env.WALLYT_DOMAIN_URL || process.env.WEIFUTONG_DOMAIN_URL || "";
}

export function getWeifutongMerchantId() {
  return process.env.WEIFUTONG_MCH_ID || process.env.WALLYT_MCH_ID || "";
}

export function getWeifutongKey() {
  return process.env.WEIFUTONG_KEY || process.env.WEIFUTONG_SIGNATURE_KEY || process.env.WALLYT_SIGNATURE_KEY || "";
}

export function getWeifutongCurrency() {
  return process.env.WEIFUTONG_CURRENCY || process.env.WALLYT_CURRENCY || "";
}
