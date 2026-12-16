"use client";

import Link from "next/link";
import { useState } from "react";

/**
 * Вопрос виджета «Нужна помощь?» с сегментом «Да / Нет».
 * «Да» ведёт на экран «Помощь», «Нет» убирает вопрос с виджета.
 */
export function WidgetQuestion() {
  const [visible, setVisible] = useState(true);

  if (!visible) {
    return (
      <p className="mt-8 text-center text-widget-note text-quiet">
        Хорошо. Если планы изменятся, откройте «Помощь» внизу экрана.
      </p>
    );
  }

  return (
    <>
      <p className="mt-8 text-center text-widget-note text-ink">
        Нужна помощь?
      </p>
      <div className="mt-2 grid h-11.25 grid-cols-2 rounded-pill bg-surface">
        <Link
          className="flex items-center justify-center rounded-pill bg-primary text-segment font-medium text-on-primary"
          href="/help"
        >
          Да
        </Link>
        <button
          className="flex items-center justify-center rounded-pill text-segment text-ink"
          onClick={() => setVisible(false)}
          type="button"
        >
          Нет
        </button>
      </div>
    </>
  );
}
