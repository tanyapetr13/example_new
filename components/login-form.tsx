"use client";

import { useActionState, useState } from "react";
import { signInAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { INITIAL_ACTION_STATE } from "@/lib/errors";

interface LoginFormProps {
  configured: boolean;
  notice?: string;
}

export function LoginForm({ configured, notice }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(
    signInAction,
    INITIAL_ACTION_STATE,
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className="grid gap-5">
      {notice ? (
        <p
          className="rounded-control bg-muted px-4 py-3 text-body text-ink"
          role="status"
        >
          {notice}
        </p>
      ) : null}

      {!configured ? (
        <div
          className="rounded-card border border-danger bg-surface p-4 text-body text-secondary"
          role="alert"
        >
          База ещё не подключена. Администратор должен заполнить{" "}
          <code className="font-mono text-caption">.env.local</code> и
          перезапустить сервер.
        </div>
      ) : null}

      {state.error ? (
        <div
          className="rounded-card border border-danger bg-surface p-4"
          role="alert"
        >
          <p className="text-caption font-semibold text-danger">Ошибка входа</p>
          <p className="mt-1 text-body text-secondary">{state.error}</p>
        </div>
      ) : null}

      <div className="grid gap-2">
        <label className="text-caption text-secondary" htmlFor="email">
          Email
        </label>
        <input
          aria-describedby={state.fieldErrors?.email ? "email-error" : undefined}
          aria-invalid={Boolean(state.fieldErrors?.email)}
          autoComplete="email"
          className="text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          id="email"
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
        {state.fieldErrors?.email ? (
          <p className="text-caption text-danger" id="email-error">
            {state.fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <label className="text-caption text-secondary" htmlFor="password">
          Пароль
        </label>
        <input
          aria-describedby={
            state.fieldErrors?.password ? "password-error" : undefined
          }
          aria-invalid={Boolean(state.fieldErrors?.password)}
          autoComplete="current-password"
          className="text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          id="password"
          minLength={6}
          name="password"
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
        {state.fieldErrors?.password ? (
          <p className="text-caption text-danger" id="password-error">
            {state.fieldErrors.password}
          </p>
        ) : null}
      </div>

      <Button className="w-full" disabled={pending} size="lg" type="submit">
        {pending ? "Входим…" : "Войти"}
      </Button>

      <p className="text-caption text-secondary">
        Аккаунт гостя или администратора создаёт администратор отеля. Пароль
        хранится только в Supabase Auth.
      </p>
    </form>
  );
}
