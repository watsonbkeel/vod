"use client";

import { useState } from "react";

async function postJson(url: string, body: unknown) {
  const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok || !result.ok) throw new Error(result.error ?? "操作失败");
  return result.data;
}

export function AdminOfferingForm({ courses }: { courses: Array<{ id: string; title: string }> }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      await postJson("/api/admin/offerings", {
        courseId: form.get("courseId"),
        title: form.get("title"),
        code: form.get("code"),
        capacity: Number(form.get("capacity")),
        status: form.get("status"),
        venue: form.get("venue") || null,
        weeklySchedule: form.get("weeklySchedule") || null,
        allowLateEnrollment: form.get("allowLateEnrollment") === "on",
      });
      setMessage("班级已创建，刷新页面查看。");
      event.currentTarget.reset();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "创建失败");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl bg-slate-50 p-4">
      <h3 className="font-semibold">创建正式班级</h3>
      <select name="courseId" required className="w-full rounded-xl border border-slate-200 px-3 py-2">{courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select>
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="title" required placeholder="班级名称，例如：游戏班第一期" className="rounded-xl border border-slate-200 px-3 py-2" />
        <input name="code" required placeholder="班级编号，例如 GAME-2026-01" className="rounded-xl border border-slate-200 px-3 py-2" />
        <input name="capacity" type="number" min="1" defaultValue="8" className="rounded-xl border border-slate-200 px-3 py-2" />
        <select name="status" defaultValue="planned" className="rounded-xl border border-slate-200 px-3 py-2"><option value="planned">planned</option><option value="open">open</option><option value="in_progress">in_progress</option></select>
      </div>
      <input name="weeklySchedule" placeholder="每周时间" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
      <input name="venue" placeholder="地点" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
      <label className="flex items-center gap-2 text-sm text-slate-600"><input name="allowLateEnrollment" type="checkbox" />允许开课后插班</label>
      <button disabled={busy} className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">{busy ? "保存中" : "创建班级"}</button>
      {message ? <p className="text-sm text-slate-600">{message}</p> : null}
    </form>
  );
}

export function AdminTrialSetupForm({ courses }: { courses: Array<{ id: string; title: string }> }) {
  const [themeId, setThemeId] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function createTheme(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const theme = await postJson("/api/admin/trials/themes", { slug: form.get("slug"), title: form.get("title"), summary: form.get("summary"), description: form.get("description"), courseId: form.get("courseId") || null, status: form.get("status") });
      setThemeId(theme.id);
      setMessage("主题已创建，可以继续创建场次。");
    } catch (error) { setMessage(error instanceof Error ? error.message : "创建主题失败"); }
    finally { setBusy(false); }
  }
  async function createSession(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const session = await postJson("/api/admin/trials/sessions", { themeId: form.get("themeId"), title: form.get("sessionTitle"), venue: form.get("venue") || null, venueDetails: form.get("venueDetails") || null, studentCapacity: Number(form.get("studentCapacity")), observerCapacity: Number(form.get("observerCapacity")), venueCapacity: Number(form.get("venueCapacity")), staffCount: Number(form.get("staffCount")), status: form.get("sessionStatus") });
      setSessionId(session.id);
      setMessage("场次已创建，可以生成六条来源链接。");
    } catch (error) { setMessage(error instanceof Error ? error.message : "创建场次失败"); }
    finally { setBusy(false); }
  }
  async function bootstrapLinks() {
    setBusy(true);
    try { await postJson("/api/admin/invite-links", { bootstrap: true, themeId, sessionId }); setMessage("公众号和群 A-E 六条链接已生成。"); }
    catch (error) { setMessage(error instanceof Error ? error.message : "生成链接失败"); }
    finally { setBusy(false); }
  }
  return (
    <div className="space-y-5">
      <form onSubmit={createTheme} className="space-y-3 rounded-2xl bg-slate-50 p-4">
        <h3 className="font-semibold">创建试听主题</h3>
        <select name="courseId" className="w-full rounded-xl border border-slate-200 px-3 py-2"><option value="">不绑定正式课程</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select>
        <input name="slug" required placeholder="主题 slug，例如 ai-game-trial" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        <input name="title" required placeholder="主题名称" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        <input name="summary" required placeholder="一句话说明" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        <textarea name="description" required placeholder="试听流程和家长须知" rows={4} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        <select name="status" defaultValue="draft" className="rounded-xl border border-slate-200 px-3 py-2"><option value="draft">draft</option><option value="published">published</option></select>
        <button disabled={busy} className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">创建主题</button>
      </form>
      <form onSubmit={createSession} className="space-y-3 rounded-2xl bg-slate-50 p-4">
        <h3 className="font-semibold">创建试听场次</h3>
        <input name="themeId" value={themeId} onChange={(event) => setThemeId(event.target.value)} required placeholder="主题 ID（创建主题后自动填入）" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        <input name="sessionTitle" required placeholder="场次名称" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        <div className="grid gap-3 sm:grid-cols-4">
          <input name="studentCapacity" type="number" defaultValue="8" min="1" className="rounded-xl border border-slate-200 px-3 py-2" />
          <input name="observerCapacity" type="number" defaultValue="2" min="0" className="rounded-xl border border-slate-200 px-3 py-2" />
          <input name="venueCapacity" type="number" defaultValue="12" min="1" className="rounded-xl border border-slate-200 px-3 py-2" />
          <input name="staffCount" type="number" defaultValue="2" min="0" className="rounded-xl border border-slate-200 px-3 py-2" />
        </div>
        <input name="venue" placeholder="地点" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        <textarea name="venueDetails" placeholder="地铁、停车和到场说明" rows={3} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        <select name="sessionStatus" defaultValue="draft" className="rounded-xl border border-slate-200 px-3 py-2"><option value="draft">draft</option><option value="published">published</option></select>
        <button disabled={busy} className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">创建场次</button>
      </form>
      <div className="rounded-2xl bg-slate-50 p-4">
        <h3 className="font-semibold">生成首轮来源链接</h3>
        <p className="mt-2 text-sm text-slate-600">需要先创建主题和场次。公众号 1 条，群 A-E 各 1 条。</p>
        <button type="button" disabled={busy || !themeId || !sessionId} onClick={bootstrapLinks} className="mt-3 rounded-xl bg-cyan-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">生成六条链接</button>
      </div>
      {message ? <p className="text-sm text-slate-600">{message}</p> : null}
    </div>
  );
}
