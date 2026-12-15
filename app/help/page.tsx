import Link from "next/link";
import { ContactList } from "@/components/contact-list";
import { HelpSkeleton } from "@/components/help-skeleton";
import { PageShell } from "@/components/page-shell";
import { StatePanel } from "@/components/state-panel";
import { Button } from "@/components/ui/button";
import { MOCK_BOOKING } from "@/lib/mock-booking";
import { parseScreenState } from "@/lib/screen-state";

type HelpPageProps = {
  searchParams: Promise<{ state?: string | string[] }>;
};

export default async function HelpPage({ searchParams }: HelpPageProps) {
  const state = parseScreenState((await searchParams).state);

  return (
    <PageShell backHref="/" backLabel="Назад к брони" title="Помощь" wide>
      {state === "loading" ? <HelpSkeleton /> : null}

      {state === "empty" ? (
        <StatePanel
          actionHref={`mailto:${MOCK_BOOKING.contacts.email}`}
          actionLabel="Написать в поддержку"
          description="Отель не передал контакты. Напишите в поддержку — ответим в рабочее время."
          title="Контактов отеля нет"
        />
      ) : null}

      {state === "error" ? (
        <StatePanel
          actionHref="/help"
          actionLabel="Повторить"
          description="Проверьте соединение и попробуйте ещё раз. Номер телефона также указан в брони."
          title="Не удалось загрузить контакты"
          tone="danger"
        />
      ) : null}

      {state === "success" ? (
        <div className="grid gap-6 md:grid-cols-2 md:items-start">
          <section
            aria-labelledby="contacts-title"
            className="rounded-card border border-line bg-surface p-5 shadow-card"
          >
            <h2
              className="text-title font-heading font-bold"
              id="contacts-title"
            >
              Контакты отеля
            </h2>
            <p className="mt-4 text-subtitle font-medium">
              {MOCK_BOOKING.hotelName}
            </p>
            <ContactList contacts={MOCK_BOOKING.contacts} />
          </section>

          <section aria-labelledby="manage-title">
            <h2
              className="text-title font-heading font-bold"
              id="manage-title"
            >
              Управление бронью
            </h2>
            <div className="mt-4">
              <Button asChild className="w-full" size="lg">
                <Link href="/transfer">Перенести</Link>
              </Button>
            </div>
            <p className="mt-4 text-caption text-secondary">
              Отмена брони появится позже. Сейчас доступен только перенос.
            </p>
          </section>
        </div>
      ) : null}
    </PageShell>
  );
}
