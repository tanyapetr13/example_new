"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createBookingAction, updateBookingAction } from "@/app/actions/bookings";
import { Button } from "@/components/ui/button";
import {
  BOOKING_STATUS_OPTIONS,
  type BookingStatus,
} from "@/lib/booking-options";
import { INITIAL_ACTION_STATE } from "@/lib/errors";

interface SelectOption {
  id: string;
  label: string;
}

interface BookingFormProps {
  mode: "create" | "edit";
  bookingId?: string;
  guests: SelectOption[];
  hotels: SelectOption[];
  initial: {
    guest_id: string;
    hotel_id: string;
    check_in_at: string;
    check_out_at: string;
    status: BookingStatus;
    readiness: string;
  };
}

const inputClassName =
  "text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export function BookingForm({
  mode,
  bookingId,
  guests,
  hotels,
  initial,
}: BookingFormProps) {
  const action = mode === "create" ? createBookingAction : updateBookingAction;
  const [state, formAction, pending] = useActionState(action, INITIAL_ACTION_STATE);

  const [guestId, setGuestId] = useState(initial.guest_id);
  const [hotelId, setHotelId] = useState(initial.hotel_id);
  const [checkInAt, setCheckInAt] = useState(initial.check_in_at);
  const [checkOutAt, setCheckOutAt] = useState(initial.check_out_at);
  const [status, setStatus] = useState<BookingStatus>(initial.status);
  const [readiness, setReadiness] = useState(initial.readiness);

  const fieldErrors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="grid gap-5">
      {mode === "edit" && bookingId ? (
        <input name="id" type="hidden" value={bookingId} />
      ) : null}

      {state.error ? (
        <div
          className="rounded-card border border-danger bg-surface p-5 shadow-card"
          role="alert"
        >
          <p className="text-caption font-semibold text-danger">
            Не удалось сохранить
          </p>
          <p className="mt-2 text-body text-quiet">{state.error}</p>
        </div>
      ) : null}

      <div className="grid gap-2">
        <label className="text-caption text-quiet" htmlFor="guest_id">
          Гость
        </label>
        <select
          aria-describedby={fieldErrors.guest_id ? "guest-error" : undefined}
          aria-invalid={Boolean(fieldErrors.guest_id)}
          className={inputClassName}
          id="guest_id"
          name="guest_id"
          onChange={(event) => setGuestId(event.target.value)}
          required
          value={guestId}
        >
          <option value="">Выберите гостя</option>
          {guests.map((guest) => (
            <option key={guest.id} value={guest.id}>
              {guest.label}
            </option>
          ))}
        </select>
        {fieldErrors.guest_id ? (
          <p className="text-caption text-danger" id="guest-error">
            {fieldErrors.guest_id}
          </p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <label className="text-caption text-quiet" htmlFor="hotel_id">
          Отель
        </label>
        <select
          aria-describedby={fieldErrors.hotel_id ? "hotel-error" : undefined}
          aria-invalid={Boolean(fieldErrors.hotel_id)}
          className={inputClassName}
          id="hotel_id"
          name="hotel_id"
          onChange={(event) => setHotelId(event.target.value)}
          required
          value={hotelId}
        >
          <option value="">Выберите отель</option>
          {hotels.map((hotel) => (
            <option key={hotel.id} value={hotel.id}>
              {hotel.label}
            </option>
          ))}
        </select>
        {fieldErrors.hotel_id ? (
          <p className="text-caption text-danger" id="hotel-error">
            {fieldErrors.hotel_id}
          </p>
        ) : null}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-caption text-quiet" htmlFor="check_in_at">
            Заезд
          </label>
          <input
            aria-describedby={
              fieldErrors.check_in_at ? "check-in-error" : undefined
            }
            aria-invalid={Boolean(fieldErrors.check_in_at)}
            className={inputClassName}
            id="check_in_at"
            name="check_in_at"
            onChange={(event) => setCheckInAt(event.target.value)}
            required
            type="datetime-local"
            value={checkInAt}
          />
          {fieldErrors.check_in_at ? (
            <p className="text-caption text-danger" id="check-in-error">
              {fieldErrors.check_in_at}
            </p>
          ) : null}
        </div>

        <div className="grid gap-2">
          <label className="text-caption text-quiet" htmlFor="check_out_at">
            Выезд
          </label>
          <input
            aria-describedby={
              fieldErrors.check_out_at ? "check-out-error" : undefined
            }
            aria-invalid={Boolean(fieldErrors.check_out_at)}
            className={inputClassName}
            id="check_out_at"
            name="check_out_at"
            onChange={(event) => setCheckOutAt(event.target.value)}
            required
            type="datetime-local"
            value={checkOutAt}
          />
          {fieldErrors.check_out_at ? (
            <p className="text-caption text-danger" id="check-out-error">
              {fieldErrors.check_out_at}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-caption text-quiet" htmlFor="status">
            Статус
          </label>
          <select
            aria-describedby={fieldErrors.status ? "status-error" : undefined}
            aria-invalid={Boolean(fieldErrors.status)}
            className={inputClassName}
            id="status"
            name="status"
            onChange={(event) => setStatus(event.target.value as BookingStatus)}
            required
            value={status}
          >
            {BOOKING_STATUS_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          {fieldErrors.status ? (
            <p className="text-caption text-danger" id="status-error">
              {fieldErrors.status}
            </p>
          ) : null}
        </div>

        <div className="grid gap-2">
          <label className="text-caption text-quiet" htmlFor="readiness">
            Готовность номера, %
          </label>
          <input
            aria-describedby={
              fieldErrors.readiness ? "readiness-error" : undefined
            }
            aria-invalid={Boolean(fieldErrors.readiness)}
            className={inputClassName}
            id="readiness"
            name="readiness"
            onChange={(event) => setReadiness(event.target.value)}
            required
            step={1}
            type="number"
            value={readiness}
          />
          {fieldErrors.readiness ? (
            <p className="text-caption text-danger" id="readiness-error">
              {fieldErrors.readiness}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button disabled={pending} size="lg" type="submit">
          {pending
            ? "Сохраняем…"
            : mode === "create"
              ? "Создать бронь"
              : "Сохранить изменения"}
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/bookings">Отмена</Link>
        </Button>
      </div>
    </form>
  );
}
