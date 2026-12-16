"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

interface DelayHelperProps {
  /** Что показать, если подсказка уже готова: вариант и объяснение. */
  suggestion?: {
    optionLabel: string;
    reason: string;
  } | null;
}

/**
 * Подсказка от LLM-функции: гость описывает задержку словами, сервер
 * предлагает вариант переноса. Подсказка — только совет: выбор варианта
 * гость подтверждает сам, поэтому сценарий переноса не ломается, даже если
 * модель недоступна.
 */
export function DelayHelper({ suggestion = null }: DelayHelperProps) {
  const [text, setText] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    optionLabel: string;
    reason: string;
  } | null>(suggestion);

  async function askModel(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim() || pending) return;

    setPending(true);
    setError("");

    try {
      const response = await fetch("/api/llm/suggest-delay", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        setError("Не удалось получить подсказку. Выберите вариант ниже.");
        return;
      }

      const payload = (await response.json()) as {
        optionLabel?: string;
        reason?: string;
      };

      setResult({
        optionLabel: payload.optionLabel ?? "Выберите вариант вручную",
        reason: payload.reason ?? "",
      });
    } catch {
      setError("Нет связи с сервером. Выберите вариант ниже.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mt-8 rounded-card bg-surface px-5 py-5 shadow-card">
      <h2 className="text-body font-semibold text-ink">Подсказать вариант</h2>
      <p className="mt-1.5 text-caption text-quiet">
        Напишите, на сколько задержался рейс или поезд, — подскажем, какой
        вариант выбрать.
      </p>

      <form className="mt-4 grid gap-3" onSubmit={askModel}>
        <label className="sr-only" htmlFor="delay-text">
          Описание задержки
        </label>
        <textarea
          className="min-h-18 w-full resize-none rounded-control bg-canvas px-4 py-3 text-body text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          id="delay-text"
          onChange={(event) => setText(event.target.value)}
          placeholder="Например: рейс задержился на 2 часа"
          value={text}
        />

        <Button disabled={pending || !text.trim()} type="submit">
          {pending ? "Считаем…" : "Подсказать"}
        </Button>
      </form>

      {error ? (
        <p className="mt-3 text-caption text-danger" role="alert">
          {error}
        </p>
      ) : null}

      {result ? (
        <div
          aria-live="polite"
          className="mt-4 rounded-control bg-muted px-4 py-3"
        >
          <p className="text-caption font-semibold text-ink">
            {result.optionLabel}
          </p>
          {result.reason ? (
            <p className="mt-1 text-caption text-quiet">{result.reason}</p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
