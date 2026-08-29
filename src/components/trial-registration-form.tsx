"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type SessionOption = {
  id: string;
  title: string;
  startAt: string | null;
  endAt: string | null;
};

export function TrialRegistrationForm({
  themeId,
  inviteLinkId,
  sessions,
}: {
  themeId: string;
  inviteLinkId?: string;
  sessions: SessionOption[];
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const childAge = String(form.get("childAge") ?? "").trim();

    try {
      const response = await fetch("/api/trial/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          themeId,
          inviteLinkId,
          sessionId: form.get("sessionId"),
          parentName: form.get("parentName"),
          parentPhone: form.get("parentPhone"),
          childName: form.get("childName"),
          childAge: childAge ? Number(childAge) : null,
          childGrade: form.get("childGrade") || null,
          city: form.get("city") || null,
          aiExperience: form.get("aiExperience") || null,
          interests: form.get("interests") || null,
          desiredProject: form.get("desiredProject") || null,
          observerRequested: form.get("observerRequested") === "on",
          privacyConsent: form.get("privacyConsent") === "on",
          contactConsent: form.get("contactConsent") === "on",
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result?.error ?? "报名失败");
      router.push(`/trial/success/${result.data.accessToken}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "报名失败，请稍后再试");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-slate-600">家长姓名<input name="parentName" required maxLength={40} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" /></label>
        <label className="text-sm text-slate-600">手机号<input name="parentPhone" required inputMode="tel" pattern="1[3-9][0-9]{9}" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" /></label>
        <label className="text-sm text-slate-600">孩子称呼<input name="childName" required maxLength={30} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" /></label>
        <label className="text-sm text-slate-600">孩子年龄<input name="childAge" type="number" min="3" max="18" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" /></label>
        <label className="text-sm text-slate-600">年级<input name="childGrade" maxLength={40} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" /></label>
        <label className="text-sm text-slate-600">所在城市<input name="city" maxLength={40} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" /></label>
      </div>
      <label className="block text-sm text-slate-600">选择试听场次<select name="sessionId" required className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2">{sessions.map((session) => <option key={session.id} value={session.id}>{session.title}{session.startAt ? ` · ${new Date(session.startAt).toLocaleString("zh-CN")}` : ""}</option>)}</select></label>
      <label className="block text-sm text-slate-600">孩子感兴趣的方向<textarea name="interests" rows={2} maxLength={500} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" placeholder="例如：游戏、机器人、故事、生活工具" /></label>
      <label className="block text-sm text-slate-600">最想做的作品或想解决的问题<textarea name="desiredProject" rows={2} maxLength={1000} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" /></label>
      <label className="flex items-center gap-2 text-sm text-slate-600"><input name="observerRequested" type="checkbox" />家长希望现场旁听</label>
      <label className="flex items-start gap-2 text-sm text-slate-600"><input name="privacyConsent" type="checkbox" required className="mt-1" />我同意平台为本次试听记录必要报名信息，并按隐私说明使用。</label>
      <label className="flex items-start gap-2 text-sm text-slate-600"><input name="contactConsent" type="checkbox" required className="mt-1" />我同意老师通过手机号联系试听安排。</label>
      {error ? <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p> : null}
      <button disabled={busy} className="w-full rounded-xl bg-slate-950 px-4 py-3 font-medium text-white disabled:opacity-60">{busy ? "正在提交…" : "提交试听报名"}</button>
    </form>
  );
}
