"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DELAY_OPTIONS, type DelayOption } from "@/lib/mock-booking";

export default function TransferPage() {
  const [selected, setSelected] = useState<DelayOption | null>(null);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 py-10">
      <Link className="text-caption text-secondary underline" href="/help">
        ← Назад
      </Link>
      <h1 className="mt-4 text-display font-semibold">Управление бронью</h1>

      {selected ? (
        <section
          className="mt-6 rounded-card border border-line bg-surface p-6 shadow-card"
          aria-live="polite"
        >
          <h2 className="text-title font-semibold">Сообщение отправлено</h2>
          <p className="mt-2 text-body text-secondary">
            Ваша бронь будет сохранена.
          </p>
          <dl className="mt-5 grid gap-3 text-body">
            <div className="flex justify-between gap-4">
              <dt className="text-secondary">Задержка</dt>
              <dd className="font-semibold">{selected.label}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-secondary">Новое время заезда</dt>
              <dd className="font-semibold">{selected.newCheckIn}</dd>
            </div>
          </dl>
          <div className="mt-6 grid gap-3">
            <Button asChild size="lg">
              <Link href="/">На главную</Link>
            </Button>
            <Button variant="ghost" onClick={() => setSelected(null)}>
              Выбрать другое время
            </Button>
          </div>
        </section>
      ) : (
        <section className="mt-6" aria-labelledby="delay-title">
          <h2 className="text-title font-semibold" id="delay-title">
            Насколько часов перенести вашу бронь?
          </h2>
          <div className="mt-5 grid gap-3">
            {DELAY_OPTIONS.map((option) => (
              <Button
                key={option.id}
                variant="outline"
                size="lg"
                onClick={() => setSelected(option)}
              >
                {option.label}
              </Button>
            ))}
          </div>
          <p className="mt-5 text-caption text-secondary">
            Данные на моках: сообщение отелю не отправляется.
          </p>
        </section>
      )}
    </main>
  );
}
