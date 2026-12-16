import Link from "next/link";
import { redirect, unstable_rethrow } from "next/navigation";
import { AccountBar } from "@/components/account-bar";
import { BookingCard } from "@/components/booking-card";
import { DeleteBookingButton } from "@/components/delete-booking-button";
import { PageShell } from "@/components/page-shell";
import { StatePanel } from "@/components/state-panel";
import { Button } from "@/components/ui/button";
import { toBookingCardData } from "@/lib/booking-view";
import { fetchAllBookings } from "@/lib/data";
import { formatMoscowEyebrow } from "@/lib/datetime";
import { friendlyServerError } from "@/lib/errors";
import {
  createUserSupabase,
  getAuthContext,
  type AuthContext,
} from "@/lib/supabase/server";

/** Список броней отеля — рабочий экран администратора. */
export default async function BookingsPage() {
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
      <PageShell eyebrow="Sunflower" title="Брони отеля" wide>
        <StatePanel
          actionHref="/bookings"
          actionLabel="Повторить"
          description={friendlyServerError("booking-auth", authError)}
          title="Не удалось загрузить брони"
          tone="danger"
        />
      </PageShell>
    );
  }

  if (!context) redirect("/login");
  if (context.profile.role !== "admin") redirect("/");

  const account = <AccountBar profile={context.profile} />;

  let bookings;
  try {
    bookings = await fetchAllBookings(createUserSupabase(context));
  } catch (error) {
    return (
      <PageShell account={account} eyebrow={formatMoscowEyebrow()} title="Брони отеля" wide>
        <StatePanel
          actionHref="/bookings"
          actionLabel="Повторить"
          description={friendlyServerError("admin-bookings", error)}
          title="Не удалось загрузить брони"
          tone="danger"
        />
      </PageShell>
    );
  }

  return (
    <PageShell
      account={account}
      eyebrow={formatMoscowEyebrow()}
      title="Брони отеля"
      wide
    >
      <div className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-body text-quiet">
            Все брони гостей. Создание, изменение и удаление доступны только
            администратору.
          </p>
          <Button asChild>
            <Link href="/bookings/new">Новая бронь</Link>
          </Button>
        </div>

        {bookings.length === 0 ? (
          <StatePanel
            actionHref="/bookings/new"
            actionLabel="Создать бронь"
            description="Когда администратор создаст первую бронь, она появится здесь."
            title="Броней пока нет"
          />
        ) : (
          <div className="grid gap-4 md:gap-6 lg:grid-cols-2 lg:items-start">
            {bookings.map((booking) => (
              <BookingCard
                actions={
                  <>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/bookings/${booking.id}/edit`}>Изменить</Link>
                    </Button>
                    <DeleteBookingButton bookingId={booking.id} />
                  </>
                }
                booking={toBookingCardData(booking)}
                key={booking.id}
                showGuest
              />
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
