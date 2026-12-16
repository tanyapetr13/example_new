"use client";

import { useActionState } from "react";
import { requestTransferAction } from "@/app/actions/bookings";
import { DELAY_OPTIONS, type DelayId } from "@/lib/booking-options";
import { INITIAL_ACTION_STATE } from "@/lib/errors";
import { cn } from "@/lib/utils";

interface TransferFormProps {
  bookingId: string;
}

/**
 * Выбор задержки: каждая пилюля сразу отправляет форму, отдельной кнопки
 * «Отправить» нет — как в макете.
 */
export function TransferForm({ bookingId }: TransferFormProps) {
  const [state, formAction, pending] = useActionState(
    requestTransferAction,
    INITIAL_ACTION_STATE,
  );

  const pills = DELAY_OPTIONS.filter((option) => option.id !== "unknown");
  const unknown: DelayId = "unknown";

  return (
    <form action={formAction} aria-busy={pending}>
      <input name="booking_id" type="hidden" value={bookingId} />

      {state.error ? (
        <div className="mb-5 rounded-card bg-surface px-5 py-4 ring-1 ring-danger" role="alert">
          <p className="text-caption font-semibold text-danger">
            Не удалось отправить
          </p>
          <p className="mt-1 text-body text-quiet">{state.error}</p>
        </div>
      ) : null}

      <fieldset className="mt-4.5 grid gap-5" disabled={pending}>
        <legend className="sr-only">
          Насколько часов перенести вашу бронь?
        </legend>

        {pills.map((option) => (
          <button
            className={cn(
              "h-15 rounded-pill bg-surface text-option font-medium text-ink shadow-control",
              "transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
              "disabled:opacity-60",
            )}
            key={option.id}
            name="delay"
            type="submit"
            value={option.id}
          >
            {option.label}
          </button>
        ))}

        <button
          className="mx-auto mt-3 text-link text-primary underline underline-offset-2 disabled:opacity-60"
          name="delay"
          type="submit"
          value={unknown}
        >
          Я не знаю насколько задержусь
        </button>

        {state.fieldErrors?.delay ? (
          <p className="text-center text-caption text-danger" role="alert">
            {state.fieldErrors.delay}
          </p>
        ) : null}
        {pending ? (
          <p className="text-center text-caption text-quiet" role="status">
            Отправляем…
          </p>
        ) : null}
      </fieldset>
    </form>
  );
}
