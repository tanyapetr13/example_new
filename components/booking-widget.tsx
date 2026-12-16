import { BroomIcon } from "@/components/icons";
import { WidgetQuestion } from "@/components/widget-question";
import type { BookingCardData } from "@/lib/booking-view";
import { cn } from "@/lib/utils";

function progressWidth(readiness: number): string {
  const value = Math.min(100, Math.max(0, Math.round(readiness)));
  return `${value}%`;
}

/**
 * Карточка-виджет брони: отель, даты заезда и выезда, статус номера,
 * готовность и вопрос «Нужна помощь?». Нижний край карточки совпадает
 * с нижним краем сегмента — как в макете.
 */
export function BookingWidget({ booking }: { booking: BookingCardData }) {
  const readiness = Math.min(100, Math.max(0, Math.round(booking.readiness)));
  // При малой готовности подпись не помещается в заливку — выносим её справа.
  const labelOutside = readiness < 14;

  return (
    <section
      aria-label="Бронь"
      className="rounded-widget bg-widget px-5 pt-4 shadow-widget"
    >
      <h1 className="text-center text-widget-title font-medium text-ink">
        {booking.hotelName}
      </h1>

      <div className="mt-8 grid grid-cols-2 gap-1.5">
        <div className="rounded-tile bg-primary px-5 pt-3.5 pb-2.5 text-on-primary">
          <p className="text-tile-label font-medium opacity-85">Заезд</p>
          <p className="mt-2 text-tile-value font-semibold">
            {booking.checkIn.date}
          </p>
          <p className="text-tile-value">с {booking.checkIn.time}</p>
        </div>
        <div className="rounded-tile bg-primary px-5 pt-3.5 pb-2.5 text-on-primary">
          <p className="text-tile-label font-medium opacity-85">Выезд</p>
          <p className="mt-2 text-tile-value font-semibold">
            {booking.checkOut.date}
          </p>
          <p className="text-tile-value">до {booking.checkOut.time}</p>
        </div>
      </div>

      <p className="mt-5 text-center text-widget-status text-ink">
        {booking.statusLabel}
      </p>
      <p className="mt-2 flex items-center justify-center gap-3 text-widget-note text-quiet">
        <BroomIcon className="h-4.5 w-4.5 shrink-0 text-primary" />
        Наводим порядок в номере
      </p>

      <div
        aria-label="Готовность номера"
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={readiness}
        className="mt-2 h-5.25 rounded-pill bg-surface"
        role="progressbar"
      >
        <div
          className={cn(
            "progress-fill relative flex h-full items-center rounded-pill",
            labelOutside ? "justify-start" : "justify-end pr-1",
          )}
          style={{ width: progressWidth(readiness) }}
        >
          <span
            className={cn(
              "text-widget-pct font-semibold",
              labelOutside
                ? "absolute left-full ml-1.5 text-ink"
                : "text-on-primary",
            )}
          >
            {readiness}%
          </span>
        </div>
      </div>

      <WidgetQuestion />
    </section>
  );
}

/** Пустое и ошибочное состояние виджета: брони нет или её не удалось загрузить. */
export function EmptyWidget({
  title = "Брони пока нет",
  description,
}: {
  title?: string;
  description: string;
}) {
  return (
    <section className="rounded-widget bg-widget px-5 py-6 shadow-widget">
      <h1 className="text-center text-widget-title font-medium text-ink">
        {title}
      </h1>
      <p className="mt-3 text-center text-widget-note text-quiet">
        {description}
      </p>
      <div className={cn("mt-5 grid h-11.25 grid-cols-1 rounded-pill bg-surface")}>
        <a
          className="flex items-center justify-center rounded-pill bg-primary text-segment font-medium text-on-primary"
          href="/help"
        >
          Связаться с отелем
        </a>
      </div>
    </section>
  );
}
