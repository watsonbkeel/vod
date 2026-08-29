"use client";

import { useState } from "react";

export function TrialManageActions({ token, status }: { token: string; status: string }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function update(action: "cancel" | "reschedule_requested") {
    setBusy(true);
    const response = await fetch(`/api/trial/manage/${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const result = await response.json();
    setMessage(response.ok && result.ok ? action === "cancel" ? "报名已取消。" : "改期申请已提交，老师会联系你。" : result.error ?? "操作失败");
    setBusy(false);
  }

  if (status === "cancelled") return <p className="mt-8 rounded-xl bg-slate-50 p-4 text-slate-600">这份报名已经取消。</p>;

  return (
    <div className="mt-8 space-y-3">
      <button type="button" disabled={busy} onClick={() => update("reschedule_requested")} className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 disabled:opacity-60">申请改期</button>
      <button type="button" disabled={busy} onClick={() => update("cancel")} className="w-full rounded-xl border border-red-200 px-4 py-3 text-sm font-medium text-red-600 disabled:opacity-60">取消报名</button>
      {message ? <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">{message}</p> : null}
    </div>
  );
}
