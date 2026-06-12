import { jsonError, jsonOk } from "@/lib/api";
import { getUserId } from "@/lib/auth/user";
import { createWeifutongOrder, type WeifutongChannel } from "@/lib/payments/weifutong/order";

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return jsonError("仅本地调试可用", 404);
  }

  const userId = await getUserId();

  if (!userId) {
    return jsonError("请先登录后再调试支付", 401);
  }

  const { channel = "alipay", service } = await request.json().catch(() => ({ channel: "alipay", service: "" }));
  const paymentChannel: WeifutongChannel = channel === "wechat" ? "wechat" : "alipay";
  const previousAlipay = process.env.WEIFUTONG_ALIPAY_SERVICE;
  const previousWechat = process.env.WEIFUTONG_WECHAT_SERVICE;

  try {
    if (typeof service === "string" && service) {
      if (paymentChannel === "wechat") {
        process.env.WEIFUTONG_WECHAT_SERVICE = service;
      } else {
        process.env.WEIFUTONG_ALIPAY_SERVICE = service;
      }
    }

    const payment = await createWeifutongOrder({
      channel: paymentChannel,
      merchantOrderNo: `DEBUG${Date.now()}`,
      body: "VOD支付调试",
      amountCents: 1,
      notifyUrl: process.env.WEIFUTONG_NOTIFY_URL || `${process.env.APP_URL ?? "http://localhost:3000"}/api/payments/weifutong/notify`,
      callbackUrl: `${process.env.APP_URL ?? "http://localhost:3000"}/courses`,
      clientIp: "127.0.0.1",
    });

    return jsonOk({ channel: paymentChannel, service, codeUrl: payment.codeUrl, codeImageUrl: payment.codeImageUrl, payInfo: payment.payInfo, raw: payment.raw });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : "支付调试失败", 400);
  } finally {
    process.env.WEIFUTONG_ALIPAY_SERVICE = previousAlipay;
    process.env.WEIFUTONG_WECHAT_SERVICE = previousWechat;
  }
}
