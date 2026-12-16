interface TransferSuccessProps {
  delayLabel: string;
  newCheckInLabel: string;
}

/** Итог переноса: сообщение отправлено, задержка и новое время заезда. */
export function TransferSuccess({
  delayLabel,
  newCheckInLabel,
}: TransferSuccessProps) {
  return (
    <section
      aria-live="polite"
      className="rounded-card bg-surface px-10 pt-3.5 pb-3.5 shadow-card"
    >
      <h2 className="-mx-2 text-center text-result font-medium text-ink">
        Сообщение отправлено
        <span className="block">Ваша бронь будет сохранена</span>
      </h2>
      <div className="mx-auto mt-5 h-0.5 w-27 rounded-pill bg-primary" />

      <dl className="mt-5 grid gap-3 text-detail">
        <div className="flex">
          <dt className="w-38 shrink-0 text-ink">Задержка</dt>
          <dd className="font-bold text-ink">{delayLabel}</dd>
        </div>
        <div className="flex">
          <dt className="w-38 shrink-0 text-ink">Время заезда</dt>
          <dd className="font-bold text-ink">{newCheckInLabel}</dd>
        </div>
      </dl>
    </section>
  );
}
