"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
      <form action={formAction} className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/5 p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Pine X Systems</p>
        <h1 className="mt-2 text-2xl font-semibold">Admin sign in</h1>
        <p className="mt-2 text-sm text-white/60">Internal access only.</p>
        <label className="mt-6 block text-sm font-semibold">
          Password
          <input
            type="password"
            name="password"
            required
            autoFocus
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white outline-none focus:border-white/40"
          />
        </label>
        {state?.error ? <p className="mt-4 text-sm font-semibold text-rose-300">{state.error}</p> : null}
        <button
          type="submit"
          disabled={pending}
          className="mt-6 w-full rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 disabled:opacity-60"
        >
          {pending ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </main>
  );
}
