import { redirect, unstable_rethrow } from "next/navigation";
import { AccountBar } from "@/components/account-bar";
import { BookingForm } from "@/components/booking-form";
import { PageShell } from "@/components/page-shell";
import { StatePanel } from "@/components/state-panel";
import { fetchGuestProfiles, fetchHotels } from "@/lib/data";
import { toMoscowDateTimeInput } from "@/lib/datetime";
import { friendlyServerError } from "@/lib/errors";
import {
  createUserSupabase,
  getAuthContext,
  type AuthContext,
} from "@/lib/supabase/server";

function defaultStayInputs() {
  const checkIn = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const checkOut = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  const checkInDate = toMoscowDateTimeInput(checkIn).slice(0, 10);
  const checkOutDate = toMoscowDateTimeInput(checkOut).slice(0, 10);
  return {
    check_in_at: `${checkInDate}T12:00`,
    check_out_at: `${checkOutDate}T12:00`,
  };
}

export default async function NewBookingPage() {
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
      <PageShell backHref="/bookings" backLabel="Назад к броням" title="Новая бронь">
        <StatePanel
          actionHref="/bookings/new"
          actionLabel="Повторить"
          description={friendlyServerError("new-booking-auth", authError)}
          title="Не удалось открыть форму"
          tone="danger"
        />
      </PageShell>
    );
  }

  if (!context) redirect("/login");
  if (context.profile.role !== "admin") redirect("/bookings");

  const account = <AccountBar profile={context.profile} />;

  let guests;
  let hotels;
  try {
    const supabase = createUserSupabase(context);
    [guests, hotels] = await Promise.all([
      fetchGuestProfiles(supabase),
      fetchHotels(supabase),
    ]);
  } catch (error) {
    return (
      <PageShell account={account} backHref="/bookings" backLabel="Назад к броням" title="Новая бронь">
        <StatePanel
          actionHref="/bookings/new"
          actionLabel="Повторить"
          description={friendlyServerError("new-booking-data", error)}
          title="Не удалось загрузить данные"
          tone="danger"
        />
      </PageShell>
    );
  }

  if (guests.length === 0 || hotels.length === 0) {
    return (
      <PageShell account={account} backHref="/bookings" backLabel="Назад к броням" title="Новая бронь">
        <StatePanel
          actionHref="/"
          actionLabel="К броням"
          description={
            guests.length === 0
              ? "Нет гостевых аккаунтов. Создайте пользователей в Supabase Auth — профили появятся автоматически, затем вернитесь сюда."
              : "Нет отелей. Примените миграции из supabase/migrations, чтобы появился стартовый отель."
          }
          title={
            guests.length === 0 ? "Нет гостей для брони" : "Нет отелей"
          }
        />
      </PageShell>
    );
  }

  const defaults = defaultStayInputs();

  return (
    <PageShell account={account} backHref="/bookings" backLabel="Назад к броням" title="Новая бронь">
      <section className="rounded-card border border-line bg-surface p-5 shadow-card">
        <BookingForm
          guests={guests.map((guest) => ({
            id: guest.id,
            label: guest.full_name,
          }))}
          hotels={hotels.map((hotel) => ({
            id: hotel.id,
            label: hotel.name,
          }))}
          initial={{
            guest_id: "",
            hotel_id: hotels[0]?.id ?? "",
            check_in_at: defaults.check_in_at,
            check_out_at: defaults.check_out_at,
            status: "preparing",
            readiness: "0",
          }}
          mode="create"
        />
      </section>
    </PageShell>
  );
}
