"use client";

import { useActionState } from "react";
import { deleteBookingAction } from "@/app/actions/bookings";
import { Button } from "@/components/ui/button";
import { INITIAL_ACTION_STATE } from "@/lib/errors";

export function DeleteBookingButton({ bookingId }: { bookingId: string }) {
  const [state, formAction, pending] = useActionState(
    deleteBookingAction,
    INITIAL_ACTION_STATE,
  );

  return (
    <form action={formAction} className="grid gap-2">
      <input name="id" type="hidden" value={bookingId} />
      <Button disabled={pending} size="sm" type="submit" variant="destructive">
        {pending ? "Удаляем…" : "Удалить"}
      </Button>
      {state.error ? (
        <p className="max-w-56 text-caption text-danger" role="alert">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
