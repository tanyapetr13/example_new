import { redirect, unstable_rethrow } from "next/navigation";
import { AccountBar } from "@/components/account-bar";
import { BookingForm } from "@/components/booking-form";
import { DeleteBookingButton } from "@/components/delete-booking-button";
import { PageShell } from "@/components/page-shell";
import { StatePanel } from "@/components/state-panel";
import {
  fetchBookingById,
  fetchGuestProfiles,
  fetchHotels,
} from "@/lib/data";
import { toMoscowDateTimeInput } from "@/lib/datetime";
import { friendlyServerError } from "@/lib/errors";
import {
  createUserSupabase,
  getAuthContext,
  type AuthContext,
} from "@/lib/supabase/server";

type EditBookingPageProps = {
  params: Promise<{ id: string }>;
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditBookingPage({
  params,
}: EditBookingPageProps) {
  const { id } = await params;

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
      <PageShell backHref="/bookings" backLabel="Назад к броням" title="Изменить бронь">
        <StatePanel
          actionHref="/"
          actionLabel="К броням"
          description={friendlyServerError("edit-booking-auth", authError)}
          title="Не удалось открыть бронь"
          tone="danger"
        />
      </PageShell>
    );
  }

  if (!context) redirect("/login");
  if (context.profile.role !== "admin") redirect("/bookings");

  const account = <AccountBar profile={context.profile} />;

  if (!uuidPattern.test(id)) {
    return (
      <PageShell account={account} backHref="/bookings" backLabel="Назад к броням" title="Изменить бронь">
        <StatePanel
          actionHref="/"
          actionLabel="К броням"
          description="Ссылка на бронь некорректна. Вернитесь к списку и выберите запись заново."
          title="Бронь не найдена"
        />
      </PageShell>
    );
  }

  let booking;
  let guests;
  let hotels;
  try {
    const supabase = createUserSupabase(context);
    [booking, guests, hotels] = await Promise.all([
      fetchBookingById(supabase, id),
      fetchGuestProfiles(supabase),
      fetchHotels(supabase),
    ]);
  } catch (error) {
    return (
      <PageShell account={account} backHref="/bookings" backLabel="Назад к броням" title="Изменить бронь">
        <StatePanel
          actionHref={`/bookings/${id}/edit`}
          actionLabel="Повторить"
          description={friendlyServerError("edit-booking-data", error)}
          title="Не удалось загрузить бронь"
          tone="danger"
        />
      </PageShell>
    );
  }

  if (!booking) {
    return (
      <PageShell account={account} backHref="/bookings" backLabel="Назад к броням" title="Изменить бронь">
        <StatePanel
          actionHref="/"
          actionLabel="К броням"
          description="Запись не найдена или уже удалена. Обновите список броней."
          title="Бронь не найдена"
        />
      </PageShell>
    );
  }

  return (
    <PageShell account={account} backHref="/bookings" backLabel="Назад к броням" title="Изменить бронь">
      <section className="rounded-card border border-line bg-surface p-5 shadow-card">
        <BookingForm
          bookingId={booking.id}
          guests={guests.map((guest) => ({
            id: guest.id,
            label: guest.full_name,
          }))}
          hotels={hotels.map((hotel) => ({
            id: hotel.id,
            label: hotel.name,
          }))}
          initial={{
            guest_id: booking.guest_id,
            hotel_id: booking.hotel_id,
            check_in_at: toMoscowDateTimeInput(booking.check_in_at),
            check_out_at: toMoscowDateTimeInput(booking.check_out_at),
            status: booking.status,
            readiness: String(booking.readiness),
          }}
          mode="edit"
        />
      </section>

      <section className="mt-8 border-t border-line pt-6">
        <h2 className="text-section font-heading font-bold">Удаление брони</h2>
        <p className="mt-2 text-body text-quiet">
          Запись исчезнет из базы и из списка броней. Действие необратимо.
        </p>
        <div className="mt-4">
          <DeleteBookingButton bookingId={booking.id} />
        </div>
      </section>
    </PageShell>
  );
}
