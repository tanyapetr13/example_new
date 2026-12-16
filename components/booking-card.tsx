import type { ReactNode } from "react";
import type { BookingCardData } from "@/lib/booking-view";
import { cn } from "@/lib/utils";

interface BookingCardProps {
  booking: BookingCardData;
  actions?: ReactNode;
  showGuest?: boolean;
}

/** Карточка брони для служебного списка администратора. */
export function BookingCard({
  booking,
  actions,
  showGuest = false,
}: BookingCardProps) {
  return (
    <section
      aria-label="Бронь"
      className="rounded-card bg-surface p-5 shadow-card"
    >
      {showGuest && booking.guestName ? (
        <p className="mb-1 text-caption text-quiet">
          Гость: {booking.guestName}
        </p>
      ) : null}

      <h2 className="text-hotel font-medium text-ink">{booking.hotelName}</h2>

      <div className="mt-4 grid grid-cols-2 gap-1.5">
        <div className="rounded-tile bg-primary px-4 py-3 text-on-primary">
          <p className="text-caption opacity-85">Заезд</p>
          <p className="mt-1 text-tile-value font-semibold">
            {booking.checkIn.date}
          </p>
          <p className="text-caption">с {booking.checkIn.time}</p>
        </div>
        <div className="rounded-tile bg-primary px-4 py-3 text-on-primary">
          <p className="text-caption opacity-85">Выезд</p>
          <p className="mt-1 text-tile-value font-semibold">
            {booking.checkOut.date}
          </p>
          <p className="text-caption">до {booking.checkOut.time}</p>
        </div>
      </div>

      <p className="mt-4 text-body text-ink">{booking.statusLabel}</p>

      {booking.delayLabel ? (
        <p className="mt-1 text-caption text-quiet">
          Перенос заезда: {booking.delayLabel}
          {booking.newCheckInLabel ? ` · ${booking.newCheckInLabel}` : ""}
        </p>
      ) : null}

      <div
        aria-label="Готовность номера"
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={booking.readiness}
        className="mt-3 h-5.25 rounded-pill bg-muted"
        role="progressbar"
      >
        <div
          className={cn("progress-fill h-full rounded-pill")}
          style={{ width: `${Math.min(100, Math.max(0, booking.readiness))}%` }}
        />
      </div>
      <p className="mt-1 text-right text-caption text-quiet">
        {booking.readiness}%
      </p>

      {actions ? (
        <div className="mt-4 flex flex-wrap gap-3">{actions}</div>
      ) : null}
    </section>
  );
}
