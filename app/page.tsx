"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MOCK_BOOKING, formatBookingDate } from "@/lib/mock-booking";

export default function BookingPage() {
  const [askHelp, setAskHelp] = useState(true);
  const booking = MOCK_BOOKING;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 py-10">
      <p className="text-caption text-secondary">Пт, 24 дек · 10:00</p>
      <h1 className="mt-1 text-display font-semibold">Бронь</h1>

      <section
        className="mt-6 rounded-card border border-line bg-surface p-6 shadow-card"
        aria-label="Активная бронь"
      >
        <h2 className="text-center text-title font-semibold">
          {booking.hotelName}
        </h2>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-card bg-primary p-4 text-on-primary">
            <p className="text-caption opacity-90">Заезд</p>
            <p className="mt-1 font-semibold">
              {formatBookingDate(booking.checkIn.date)}
            </p>
            <p className="text-caption">с {booking.checkIn.time}</p>
          </div>
          <div className="rounded-card bg-primary p-4 text-on-primary">
            <p className="text-caption opacity-90">Выезд</p>
            <p className="mt-1 font-semibold">
              {formatBookingDate(booking.checkOut.date)}
            </p>
            <p className="text-caption">до {booking.checkOut.time}</p>
          </div>
        </div>

        <p className="mt-5 text-center text-body">{booking.status}</p>
        <p className="mt-1 text-center text-caption text-secondary">
          Наводим порядок в номере
        </p>

        <div
          className="mt-3 h-2 rounded-full bg-muted"
          role="progressbar"
          aria-label="Готовность номера"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={booking.readiness}
        >
          <div
            className="h-2 rounded-full bg-primary"
            style={{ width: `${booking.readiness}%` }}
          />
        </div>
        <p className="mt-1 text-right text-caption text-secondary">
          {booking.readiness}%
        </p>
      </section>

      {askHelp ? (
        <section className="mt-6 rounded-card border border-line bg-surface p-5 shadow-card">
          <p className="text-center text-body">Нужна помощь?</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button asChild size="lg">
              <Link href="/help">Да</Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => setAskHelp(false)}
            >
              Нет
            </Button>
          </div>
        </section>
      ) : (
        <p className="mt-6 text-center text-caption text-secondary">
          Хорошо. Если планы изменятся, откройте{" "}
          <Link className="underline" href="/help">
            «Помощь»
          </Link>
          .
        </p>
      )}
    </main>
  );
}
