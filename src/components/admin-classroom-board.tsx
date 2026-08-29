"use client";

import { useState } from "react";

type Child = {
  id: string;
  childName: string;
  childAge: number | null;
  childGrade: string | null;
  interests: string | null;
  desiredProject: string | null;
  attendanceStatus: string;
  observation: { spoke: boolean; expressedIdea: boolean; published: boolean; formedDirection: boolean } | null;
};

const milestones = [
  ["spoke", "已开口"],
  ["expressedIdea", "已表达创意"],
  ["published", "已完成主创发布"],
  ["formedDirection", "已形成方向"],
] as const;

export function AdminClassroomBoard({ sessionId, initialChildren }: { sessionId: string; initialChildren: Child[] }) {
  const [children, setChildren] = useState(initialChildren);
  const [message, setMessage] = useState("");

  async function toggle(child: Child, key: (typeof milestones)[number][0]) {
    const current = child.observation ?? { spoke: false, expressedIdea: false, published: false, formedDirection: false };
    const body = { registrationId: child.id, ...current, [key]: !current[key] };
    const response = await fetch(`/api/admin/trials/sessions/${sessionId}/observations`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      setMessage(result.error ?? "保存失败");
      return;
    }
    setChildren((items) => items.map((item) => item.id === child.id ? { ...item, observation: result.data.observation } : item));
    setMessage("已保存");
  }

  return (
    <div className="space-y-4">
      {message ? <p className="text-sm text-slate-500">{message}</p> : null}
      <div className="grid gap-4">
        {children.map((child) => {
          const observation = child.observation ?? { spoke: false, expressedIdea: false, published: false, formedDirection: false };
          const pending = !observation.spoke;
          return (
            <article key={child.id} className={`rounded-2xl p-4 ring-1 ${pending ? "bg-amber-50 ring-amber-200" : "bg-slate-50 ring-slate-100"}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><h3 className="font-semibold text-slate-950">{child.childName}{child.childAge ? ` · ${child.childAge}岁` : ""}</h3><p className="mt-1 text-sm text-slate-600">{child.interests || child.desiredProject || "暂无兴趣卡内容"}</p></div>
                <span className="text-xs text-slate-500">{pending ? "尚未发言" : "已开口"}</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{milestones.map(([key, label]) => <button key={key} type="button" onClick={() => toggle(child, key)} className={`rounded-xl px-3 py-2 text-left text-xs font-medium ${observation[key] ? "bg-emerald-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>{observation[key] ? "已" : ""}{label}</button>)}</div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
