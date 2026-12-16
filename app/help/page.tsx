import Link from "next/link";
import { redirect, unstable_rethrow } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ContactList } from "@/components/contact-list";
import { HelpSkeleton } from "@/components/help-skeleton";
import { StatePanel } from "@/components/state-panel";
import { Button } from "@/components/ui/button";
import { fetchBookingForHotelContacts } from "@/lib/data";
import { friendlyServerError } from "@/lib/errors";
import { parseScreenState } from "@/lib/screen-state";
import {
  createUserSupabase,
  getAuthContext,
  type AuthContext,
} from "@/lib/supabase/server";

type HelpPageProps = {
  searchParams: Promise<{ state?: string | string[] }>;
};

export default async function HelpPage({ searchParams }: HelpPageProps) {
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
      <HelpLayout>
        <StatePanel
          actionHref="/help"
          actionLabel="Повторить"
          description={friendlyServerError("help-auth", authError)}
          title="Не удалось загрузить контакты"
          tone="danger"
        />
      </HelpLayout>
    );
  }

  if (!context) redirect("/login");

  if (state === "loading") {
    return (
      <HelpLayout>
        <HelpSkeleton />
      </HelpLayout>
    );
  }

  if (state === "error") {
    return (
      <HelpLayout>
        <StatePanel
          actionHref="/help"
          actionLabel="Повторить"
          description="Проверьте соединение и попробуйте ещё раз. Номер телефона также указан в брони."
          title="Не удалось загрузить контакты"
          tone="danger"
        />
      </HelpLayout>
    );
  }

  let hotel = null;
  if (state !== "empty") {
    try {
      hotel = await fetchBookingForHotelContacts(createUserSupabase(context));
    } catch (error) {
      return (
        <HelpLayout>
          <StatePanel
            actionHref="/help"
            actionLabel="Повторить"
            description={friendlyServerError("help-contacts", error)}
            title="Не удалось загрузить контакты"
            tone="danger"
          />
        </HelpLayout>
      );
    }
  }

  if (!hotel) {
    return (
      <HelpLayout>
        <StatePanel
          actionHref="/"
          actionLabel="Вернуться к брони"
          description="Отель пока не передал контакты. Вернитесь к брони или напишите администратору отеля."
          title="Контактов отеля нет"
        />
      </HelpLayout>
    );
  }

  const phones = [hotel.phone_primary, hotel.phone_secondary].filter(
    (phone): phone is string => Boolean(phone),
  );

  return (
    <HelpLayout>
      <section aria-labelledby="contacts-title">
        <h2
          className="pl-1 text-section font-medium text-ink"
          id="contacts-title"
        >
          Контакты отелей
        </h2>
        <div className="mt-4.5 rounded-card bg-surface px-5 pt-4 pb-4.5 shadow-card">
          <p className="text-hotel font-medium capitalize text-ink">
            {hotel.name}
          </p>
          <ContactList contacts={{ phones, email: hotel.email }} />
        </div>
      </section>

      <section aria-labelledby="manage-title" className="mt-13">
        <h2 className="pl-1 text-section font-medium text-ink" id="manage-title">
          Управление бронью
        </h2>
        <div className="mt-4 grid gap-2.75">
          <Button asChild size="lg">
            <Link href="/transfer">Перенести</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href={`mailto:${hotel.email}?subject=${encodeURIComponent("Отмена брони")}`}>
              Отменить
            </a>
          </Button>
        </div>
        <p className="mt-1.5 text-footnote text-quiet">
          *Отмена не позднее чем за 24 часа до заезда
        </p>
      </section>
    </HelpLayout>
  );
}

/** Заголовок «Помощь» и общая колонка экрана. */
function HelpLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell tab="help">
      <div className="px-page pb-10">
        <h1 className="pt-21 text-screen-title font-semibold text-accent">
          Помощь
        </h1>
        <div className="mt-11 grid gap-0">{children}</div>
      </div>
    </AppShell>
  );
}
