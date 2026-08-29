"use client";

import { useActionState } from "react";
import { resetUserPassword, type ResetUserPasswordState } from "./actions";

const initialState: ResetUserPasswordState = {
  ok: false,
  message: "",
};

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(resetUserPassword, initialState);

  return (
    <form action={formAction} className="mt-5 space-y-4">
      <input name="phone" className="w-full rounded-2xl border border-slate-200 px-4 py-3" placeholder="用户手机号" required />
      <input name="password" type="password" minLength={6} className="w-full rounded-2xl border border-slate-200 px-4 py-3" placeholder="新密码，至少 6 位" required />
      <input name="confirmPassword" type="password" minLength={6} className="w-full rounded-2xl border border-slate-200 px-4 py-3" placeholder="再次输入新密码" required />
      {state.message ? (
        <p className={`rounded-2xl px-4 py-3 text-sm ${state.ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>{state.message}</p>
      ) : null}
      <button disabled={pending} className="w-full rounded-2xl bg-slate-950 px-4 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "正在更新..." : "修改密码"}
      </button>
    </form>
  );
}
