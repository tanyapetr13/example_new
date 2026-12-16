import { redirect, unstable_rethrow } from "next/navigation";
import { AppShell, ScreenHeader } from "@/components/app-shell";
import { DelayHelper } from "@/components/delay-helper";
import { StatePanel } from "@/components/state-panel";
import { TransferForm } from "@/components/transfer-form";
import { TransferSuccess } from "@/components/transfer-success";
import { getDelayOption } from "@/lib/booking-options";
import { getTransferTimeLabel } from "@/lib/booking-view";
import { fetchLatestBooking } from "@/lib/data";
import { friendlyServerError } from "@/lib/errors";
import { parseTransferState } from "@/lib/screen-state";
import {
  createUserSupabase,
  getAuthContext,
  type AuthContext,
} from "@/lib/supabase/server";

type TransferPageProps = {
  searchParams: Promise<{ state?: string | string[] }>;
};

export default async function TransferPage({ searchParams }: TransferPageProps) {
  const state = parseTransferState((await searchParams).state);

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
      <TransferLayout>
        <StatePanel
          actionHref="/transfer"
          actionLabel="Повторить"
          description={friendlyServerError("transfer-auth", authError)}
          title="Не удалось открыть перенос"
          tone="danger"
        />
      </TransferLayout>
    );
  }

  if (!context) redirect("/login");

  let booking = null;
  try {
    booking = await fetchLatestBooking(createUserSupabase(context));
  } catch (error) {
    return (
      <TransferLayout>
        <StatePanel
          actionHref="/transfer"
          actionLabel="Повторить"
          description={friendlyServerError("transfer-booking", error)}
          title="Не удалось загрузить бронь"
          tone="danger"
        />
      </TransferLayout>
    );
  }

  if (!booking) {
    return (
      <TransferLayout>
        <StatePanel
          actionHref="/"
          actionLabel="Вернуться к брони"
          description="Перенести можно только активную бронь. Когда отель подтвердит бронь, она появится на главном экране."
          title="Нет активной брони"
        />
      </TransferLayout>
    );
  }

  const option = booking.delay_option
    ? getDelayOption(booking.delay_option)
    : undefined;
  const showSuccess = state === "success" && Boolean(option);

  return (
    <TransferLayout>
      {state === "error" ? (
        <StatePanel
          actionHref="/transfer"
          actionLabel="Повторить"
          description="Сообщение не ушло. Проверьте связь и выберите вариант ещё раз."
          title="Не удалось отправить"
          tone="danger"
        />
      ) : showSuccess && option ? (
        <div className="mt-16">
          <TransferSuccess
            delayLabel={option.label}
            newCheckInLabel={getTransferTimeLabel(booking)}
          />
        </div>
      ) : (
        <>
          <p className="mt-16 pl-1.5 text-question text-ink">
            Насколько часов перенести вашу бронь?
          </p>
          <TransferForm bookingId={booking.id} />
          <DelayHelper />
        </>
      )}
    </TransferLayout>
  );
}

/** Шапка «назад + Управление бронью» и общая колонка экрана. */
function TransferLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell tab="help">
      <div className="px-page pb-10">
        <ScreenHeader
          backHref="/help"
          backLabel="Назад к помощи"
          title="Управление бронью"
        />
        {children}
      </div>
    </AppShell>
  );
}
