import { BookingCard } from "@/components/booking-card";
import { BookingSkeleton } from "@/components/booking-skeleton";
import { HelpPrompt } from "@/components/help-prompt";
import { PageShell } from "@/components/page-shell";
import { StatePanel } from "@/components/state-panel";
import { MOCK_BOOKING } from "@/lib/mock-booking";
import { parseScreenState } from "@/lib/screen-state";

type BookingPageProps = {
  searchParams: Promise<{ state?: string | string[] }>;
};

export default async function BookingPage({ searchParams }: BookingPageProps) {
  const state = parseScreenState((await searchParams).state);

  return (
    <PageShell eyebrow="Пт, 24 дек · 10:00" title="Бронь" wide>
      {state === "loading" ? <BookingSkeleton /> : null}

      {state === "empty" ? (
        <StatePanel
          actionHref="/help"
          actionLabel="Связаться с поддержкой"
          description="Когда отель подтвердит бронь, она появится здесь. Если бронь уже есть, напишите в поддержку."
          title="Активной брони нет"
        />
      ) : null}

      {state === "error" ? (
        <StatePanel
          actionHref="/"
          actionLabel="Повторить"
          description="Проверьте соединение и попробуйте ещё раз. Бронь не потеряна."
          title="Не удалось загрузить бронь"
          tone="danger"
        />
      ) : null}

      {state === "success" ? (
        <div className="grid gap-4 md:gap-6 lg:grid-cols-3 lg:items-start">
          <div className="lg:col-span-2">
            <BookingCard booking={MOCK_BOOKING} />
          </div>
          <div>
            <HelpPrompt />
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}
