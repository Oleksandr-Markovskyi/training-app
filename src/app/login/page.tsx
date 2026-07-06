"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = { error: null };

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState,
  );

  return (
    <div className="flex flex-1 items-center justify-center bg-bg px-6">
      <form
        action={formAction}
        className="w-full max-w-sm rounded-card border border-white/10 bg-surface p-6"
      >
        <div className="mb-6 flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded-control bg-accent" />
          <span className="text-lg font-black tracking-tight text-ink">
            OVERLOAD
          </span>
        </div>

        <label className="mb-4 block">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted">
            Email
          </span>
          <input
            name="email"
            type="email"
            required
            autoComplete="username"
            className="w-full rounded-control border border-white/10 bg-surface-2 px-3 py-2.5 text-ink outline-none focus:border-accent"
          />
        </label>

        <label className="mb-6 block">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted">
            Password
          </span>
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="w-full rounded-control border border-white/10 bg-surface-2 px-3 py-2.5 text-ink outline-none focus:border-accent"
          />
        </label>

        {state.error && (
          <p role="alert" className="mb-4 text-sm text-danger-soft">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="h-12 w-full rounded-control bg-accent font-extrabold text-bg disabled:opacity-60"
        >
          {pending ? "..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}
