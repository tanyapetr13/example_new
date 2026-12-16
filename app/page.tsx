import { redirect, unstable_rethrow } from "next/navigation";
import { BookingWidget, EmptyWidget } from "@/components/booking-widget";
import { LockClock } from "@/components/lock-clock";
import { WidgetSkeleton } from "@/components/widget-skeleton";
import { toBookingCardData } from "@/lib/booking-view";
import { fetchLatestBooking } from "@/lib/data";
import { formatMoscowClock, formatMoscowLockDate } from "@/lib/datetime";
import { friendlyServerError } from "@/lib/errors";
import { parseScreenState } from "@/lib/screen-state";
import {
  createUserSupabase,
  getAuthContext,
  type AuthContext,
} from "@/lib/supabase/server";

type LockScreenPageProps = {
  searchParams: Promise<{ state?: string | string[] }>;
};

/**
 * Экран блокировки: часы, дата и карточка-виджет брони поверх ночного неба.
 * Администратор уходит в список броней отеля.
 */
export default async function LockScreenPage({
  searchParams,
}: LockScreenPageProps) {
  const state = parseScreenState((await searchParams).state);

  let context: AuthContext | null = null;
  let authError: unknown = null;
  try {
    context = await getAuthContext();
  } catch (error) {
    unstable_rethrow(error);
    authError = error;
  }

  if (authError) {
    return (
      <LockScreen
        card={<EmptyWidget description={friendlyServerError("booking-auth", authError)} />}
      />
    );
  }

  if (!context) redirect("/login");
  if (context.profile.role === "admin") redirect("/bookings");

  let booking = null;
  if (state !== "loading" && state !== "empty" && state !== "error") {
    try {
      booking = await fetchLatestBooking(createUserSupabase(context));
    } catch (error) {
      return (
        <LockScreen
          card={
            <EmptyWidget
              description={friendlyServerError("guest-booking", error)}
            />
          }
        />
      );
    }
  }

  if (state === "loading") {
    return <LockScreen card={<WidgetSkeleton />} />;
  }

  if (state === "error") {
    return (
      <LockScreen
        card={
          <EmptyWidget
            description="Проверьте соединение и обновите экран. Если ошибка повторяется, напишите администратору отеля."
            title="Не удалось загрузить бронь"
          />
        }
      />
    );
  }

  return (
    <LockScreen
      card={
        booking ? (
          <BookingWidget booking={toBookingCardData(booking)} />
        ) : (
          <EmptyWidget description="Когда отель подтвердит бронь, она появится здесь. Если бронь уже есть, напишите в поддержку." />
        )
      }
    />
  );
}

function LockScreen({ card }: { card: React.ReactNode }) {
  return (
    <main className="lock-screen relative flex min-h-dvh flex-col overflow-hidden">
      <div className="mx-auto flex min-h-dvh w-full max-w-app flex-col">
        <div className="px-shell pt-26">
          <p className="text-center text-lock-date text-on-primary/85">
            {formatMoscowLockDate()}
          </p>
          <LockClock initial={formatMoscowClock()} />
        </div>

        <div className="relative z-10 mt-12 px-shell">{card}</div>

        {/* Фотоподложка: занимает всё, что осталось ниже карточки. */}
        <div
          aria-hidden="true"
          className="relative mt-auto min-h-46 overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            src="/widget-photo.png"
          />
        </div>
      </div>
    </main>
  );
}
