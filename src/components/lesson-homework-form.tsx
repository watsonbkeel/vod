"use client";

import { useRef, useState } from "react";
import type { ParsedHomeworkQuestion } from "@/lib/homework/markdown";

type LessonHomeworkData = {
  id: string;
  title: string;
  rawMarkdown: string;
  questions: unknown;
  status: string;
  version: number;
  updatedAt: Date;
} | null;

function asQuestions(value: unknown): ParsedHomeworkQuestion[] {
  return Array.isArray(value) ? (value as ParsedHomeworkQuestion[]) : [];
}

export function LessonHomeworkForm({
  homework,
  saveAction,
  deleteAction,
}: {
  homework: LessonHomeworkData;
  saveAction: (formData: FormData) => void | Promise<void>;
  deleteAction: () => void | Promise<void>;
}) {
  const [rawMarkdown, setRawMarkdown] = useState(homework?.rawMarkdown ?? "");
  const [status, setStatus] = useState(homework?.status ?? "draft");
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const questions = asQuestions(homework?.questions);

  async function loadMarkdown(file: File) {
    setFileName(file.name);
    setRawMarkdown(await file.text());
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="rounded-2xl bg-cyan-50 p-4 ring-1 ring-cyan-100">
      <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-medium text-cyan-950">课后作业 Markdown</p>
          <p className="mt-1 text-xs text-cyan-700">
            {homework ? `已保存：${homework.title} · ${homework.status} · v${homework.version}` : "上传符合规范的 .md 文件，保存后学生可在学习页完成作业。"}
          </p>
        </div>
        {homework ? (
          <form action={deleteAction}>
            <button className="rounded-full border border-amber-200 bg-white px-4 py-2 text-sm text-amber-700 hover:border-amber-500">下架作业</button>
          </form>
        ) : null}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".md,text/markdown,text/plain"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void loadMarkdown(file);
        }}
        className="mt-3 w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-slate-950 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white"
      />
      {fileName ? <p className="mt-2 text-xs text-cyan-700">已读取：{fileName}</p> : null}

      <form action={saveAction} className="mt-3 space-y-3">
        <input type="hidden" name="rawMarkdown" value={rawMarkdown} />
        <div className="grid gap-3 md:grid-cols-[1fr_160px]">
          <textarea
            value={rawMarkdown}
            onChange={(event) => setRawMarkdown(event.target.value)}
            rows={7}
            className="w-full rounded-2xl border border-cyan-100 bg-white px-4 py-3 text-sm leading-6 text-slate-700 outline-none focus:border-cyan-500"
            placeholder="上传或粘贴作业 Markdown 内容"
            required
          />
          <div className="space-y-3">
            <label className="block text-sm font-medium text-cyan-950">
              状态
              <select name="status" value={status} onChange={(event) => setStatus(event.target.value)} className="mt-2 w-full rounded-2xl border border-cyan-100 bg-white px-4 py-3">
                <option value="draft">草稿</option>
                <option value="published">发布</option>
              </select>
            </label>
            <button className="w-full rounded-full bg-cyan-700 px-4 py-3 text-sm font-semibold text-white hover:bg-cyan-600">
              保存作业
            </button>
          </div>
        </div>
      </form>

      {questions.length > 0 ? (
        <div className="mt-3 rounded-2xl bg-white p-3 text-xs leading-5 text-slate-600 ring-1 ring-cyan-100">
          <p className="font-medium text-slate-950">已解析 {questions.length} 道题</p>
          <div className="mt-2 grid gap-1">
            {questions.map((question) => (
              <p key={question.id}>{question.id} · {question.type} · {question.title}</p>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
