"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SiteConfig } from "@/lib/site-settings";

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

type OrderResponse = {
  orderId: string;
  merchantOrderNo: string;
  channel: PaymentChannel;
  amountCents: number;
  status: string;
  payment: { mode: string; codeUrl?: string | null; payInfo?: string | null };
};

type PaymentChannel = "wechat" | "alipay";

export function PurchaseBox({
  courseId,
  offeringId,
  registrationToken,
  signedIn = false,
  purchased = false,
  settings,
  compact = false,
  ctaLabel,
  className,
}: {
  courseId: string;
  offeringId?: string;
  registrationToken?: string;
  signedIn?: boolean;
  purchased?: boolean;
  settings: SiteConfig["global"];
  compact?: boolean;
  ctaLabel?: string;
  className?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [channel, setChannel] = useState<PaymentChannel>("alipay");

  async function createOrder() {
    if (purchased) {
      router.push("/my-courses");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, channel, offeringId, registrationToken }),
      });
      const raw = await response.text();
      const result = raw ? (JSON.parse(raw) as ApiResult<OrderResponse>) : null;

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok || !result?.ok) {
        throw new Error(result?.ok === false ? result.error : settings.createOrderError);
      }

      router.push(`/orders/${result.data.orderId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : settings.createOrderError);
    } finally {
      setLoading(false);
    }
  }

  const buttonLabel = loading
    ? settings.purchaseLoadingLabel
    : purchased
      ? settings.purchaseOwnedLabel
      : ctaLabel ?? (signedIn ? settings.purchaseSignedInLabel : settings.purchaseSignedOutLabel);

  return (
    <div className={`${compact ? "" : "mt-6 space-y-4"} ${className ?? ""}`.trim()}>
      {!compact && !purchased ? (
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1">
          {([
            { value: "wechat", label: settings.wechatPaymentLabel },
            { value: "alipay", label: settings.purchasePaymentLabel },
          ] satisfies Array<{ value: PaymentChannel; label: string }>).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setChannel(option.value)}
              className={`rounded-xl px-4 py-2 text-center text-sm font-medium transition ${channel === option.value ? "bg-white text-slate-950 shadow-sm" : "text-slate-500 hover:text-slate-950"}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}
      <button
        type="button"
        onClick={createOrder}
        disabled={loading}
        className={`${compact ? "rounded-lg px-4 py-3 text-sm" : "rounded-full px-6 py-3"} block w-full whitespace-nowrap bg-orange-600 text-center font-semibold text-white hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-60`}
      >
        {buttonLabel}
      </button>
      {!compact ? <p className="text-xs leading-5 text-slate-500">{settings.purchaseHint}</p> : null}
      {error ? <p className="rounded-2xl bg-red-50 p-4 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
