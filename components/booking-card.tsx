import type { Booking } from "@/lib/mock-booking";
import { cn } from "@/lib/utils";

function progressWidth(readiness: number): string {
  if (readiness >= 100) return "w-full";
  if (readiness >= 75) return "w-3/4";
  if (readiness >= 50) return "w-1/2";
  if (readiness >= 25) return "w-1/4";
  return "w-0";
}

export function BookingCard({ booking }: { booking: Booking }) {
  return (
    <section
      className="rounded-card border border-line bg-surface p-5 shadow-card"
      aria-label="Активная бронь"
    >
      <h2 className="text-center text-subtitle font-medium">
        {booking.hotelName}
      </h2>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-card bg-primary p-4 text-on-primary">
          <p className="text-caption opacity-90">Заезд</p>
          <p className="mt-1 text-body font-semibold">{booking.checkIn.date}</p>
          <p className="text-caption">с {booking.checkIn.time}</p>
        </div>
        <div className="rounded-card bg-primary p-4 text-on-primary">
          <p className="text-caption opacity-90">Выезд</p>
          <p className="mt-1 text-body font-semibold">
            {booking.checkOut.date}
          </p>
          <p className="text-caption">до {booking.checkOut.time}</p>
        </div>
      </div>

      <p className="mt-5 text-center text-body">{booking.status}</p>
      <p className="mt-1 text-center text-caption text-secondary">
        Наводим порядок в номере
      </p>

      <div
        className="mt-3 h-2 rounded-pill bg-muted"
        role="progressbar"
        aria-label="Готовность номера"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={booking.readiness}
      >
        <div
          className={cn(
            "h-2 rounded-pill bg-linear-to-r from-violet via-accent to-primary",
            progressWidth(booking.readiness),
          )}
        />
      </div>
      <p className="mt-1 text-right text-caption text-secondary">
        {booking.readiness}%
      </p>
    </section>
  );
}
