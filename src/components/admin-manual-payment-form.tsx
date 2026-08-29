"use client";

import { useState } from "react";

export function AdminManualPaymentForm({
  courses,
  offerings,
}: {
  courses: Array<{ id: string; title: string }>;
  offerings: Array<{ id: string; title: string; courseId: string }>;
}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/orders/manual-pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: form.get("phone"),
          courseId: form.get("courseId"),
          offeringId: form.get("offeringId"),
          childName: form.get("childName") || undefined,
          childAge: form.get("childAge") ? Number(form.get("childAge")) : null,
          childGrade: form.get("childGrade") || null,
          amountCents: form.get("amountCents") ? Number(form.get("amountCents")) : undefined,
          manualMethod: form.get("manualMethod"),
          manualNote: form.get("manualNote") || null,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error ?? "记录失败");
      setMessage(result.data.enrollmentError ? `付款已记录，但入班待补偿：${result.data.enrollmentError}` : "人工付款和入班已完成。");
      event.currentTarget.reset();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "记录失败");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl bg-slate-50 p-4">
      <h3 className="font-semibold">记录人工付款</h3>
      <input name="phone" required inputMode="tel" placeholder="家长手机号" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
      <div className="grid gap-3 sm:grid-cols-2">
        <select name="courseId" required className="rounded-xl border border-slate-200 px-3 py-2">{courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select>
        <select name="offeringId" required className="rounded-xl border border-slate-200 px-3 py-2">{offerings.map((offering) => <option key={offering.id} value={offering.id}>{offering.title}</option>)}</select>
        <input name="childName" placeholder="孩子称呼" className="rounded-xl border border-slate-200 px-3 py-2" />
        <input name="childAge" type="number" min="3" max="18" placeholder="年龄" className="rounded-xl border border-slate-200 px-3 py-2" />
        <input name="childGrade" placeholder="年级" className="rounded-xl border border-slate-200 px-3 py-2" />
        <input name="amountCents" type="number" min="1" placeholder="实收金额（分），留空使用课程价" className="rounded-xl border border-slate-200 px-3 py-2" />
      </div>
      <input name="manualMethod" required placeholder="付款方式，例如：转账/现金" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
      <textarea name="manualNote" rows={2} placeholder="凭证或备注" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
      <button disabled={busy} className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">{busy ? "记录中" : "确认人工付款"}</button>
      {message ? <p className="text-sm text-slate-600">{message}</p> : null}
    </form>
  );
}
