"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";
import { inputClass, labelClass, primaryButtonClass } from "../components";

const initialState: LoginState = { error: "" };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <label className="block">
        <span className={labelClass}>用户名</span>
        <input
          name="username"
          autoComplete="username"
          defaultValue="admin"
          className={inputClass}
          required
        />
      </label>

      <label className="block">
        <span className={labelClass}>密码</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          className={inputClass}
          required
        />
      </label>

      {state.error ? (
        <p className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-500">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className={`${primaryButtonClass} w-full`}
      >
        {pending ? "登录中…" : "登录"}
      </button>
    </form>
  );
}
