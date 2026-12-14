import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MOCK_BOOKING } from "@/lib/mock-booking";

export default function HelpPage() {
  const { hotelName, contacts } = MOCK_BOOKING;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 py-10">
      <Link className="text-caption text-secondary underline" href="/">
        ← Назад к брони
      </Link>
      <h1 className="mt-4 text-display font-semibold">Помощь</h1>

      <section
        className="mt-6 rounded-card border border-line bg-surface p-6 shadow-card"
        aria-labelledby="contacts-title"
      >
        <h2 className="text-title font-semibold" id="contacts-title">
          Контакты отеля
        </h2>
        <p className="mt-4 text-body font-semibold">{hotelName}</p>
        <ul className="mt-3 space-y-2 text-body">
          {contacts.phones.map((phone) => (
            <li key={phone}>
              <a className="underline" href={`tel:${phone}`}>
                {phone}
              </a>
            </li>
          ))}
          <li>
            <a className="underline" href={`mailto:${contacts.email}`}>
              {contacts.email}
            </a>
          </li>
        </ul>
      </section>

      <section className="mt-6" aria-labelledby="manage-title">
        <h2 className="text-title font-semibold" id="manage-title">
          Управление бронью
        </h2>
        <div className="mt-4">
          <Button asChild size="lg" className="w-full">
            <Link href="/transfer">Перенести</Link>
          </Button>
        </div>
        <p className="mt-3 text-caption text-secondary">
          Отмена брони появится позже. Сейчас доступен только перенос.
        </p>
      </section>
    </main>
  );
}
