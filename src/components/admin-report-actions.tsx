"use client";

import { useState } from "react";

export function AdminReportActions({ sessions }: { sessions: Array<{ id: string; title: string }> }) {
  const [sessionId, setSessionId] = useState(sessions[0]?.id ?? "");
  const [html, setHtml] = useState("");
  const [message, setMessage] = useState("");
  const [reportId, setReportId] = useState("");
  const [busy, setBusy] = useState(false);
  async function generate() {
    setBusy(true);
    try {
      const response = await fetch("/api/admin/channel-reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId }) });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error ?? "生成失败");
      setHtml(result.data.html);
      setReportId(result.data.id);
      setMessage(`已生成第 ${result.data.version} 版，可先预览。`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "生成失败"); }
    finally { setBusy(false); }
  }
  async function send() {
    if (!reportId) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/channel-reports/${reportId}/send`, { method: "POST" });
      const result = await response.json();
      setMessage(response.ok && result.ok ? "已发送到配置的 Watson 邮箱。" : result.error ?? "发送失败");
    } catch { setMessage("发送失败"); }
    finally { setBusy(false); }
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <select value={sessionId} onChange={(event) => setSessionId(event.target.value)} className="rounded-xl border border-slate-200 px-3 py-2">{sessions.map((session) => <option key={session.id} value={session.id}>{session.title}</option>)}</select>
        <button type="button" disabled={busy || !sessionId} onClick={generate} className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">生成预览</button>
        <button type="button" disabled={busy || !reportId} onClick={send} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-50">发送到邮箱</button>
      </div>
      {message ? <p className="text-sm text-slate-600">{message}</p> : null}
      {html ? <iframe title="渠道简报预览" srcDoc={html} className="h-[700px] w-full rounded-2xl border border-slate-200 bg-white" /> : <p className="text-sm text-slate-500">生成后在这里预览截图友好的渠道简报。</p>}
    </div>
  );
}
