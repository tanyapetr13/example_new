import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { DelayOption } from "@/lib/mock-booking";

export function TransferSuccess({ option }: { option: DelayOption }) {
  return (
    <section
      className="rounded-card border border-line bg-surface p-5 text-center shadow-card"
      aria-live="polite"
    >
      <h2 className="text-subtitle font-semibold">
        Сообщение отправлено
        <span className="block">Ваша бронь будет сохранена</span>
      </h2>
      <div className="mx-auto mt-4 h-0.5 w-24 bg-primary" />

      <dl className="mt-5 grid gap-3 text-left text-body">
        <div className="flex justify-between gap-4">
          <dt className="text-secondary">Задержка</dt>
          <dd className="font-semibold">{option.label}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-secondary">Время заезда</dt>
          <dd className="font-semibold">{option.newCheckIn}</dd>
        </div>
      </dl>

      <div className="mt-6 grid gap-3">
        <Button asChild size="lg">
          <Link href="/">На главную</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/transfer">Выбрать другое время</Link>
        </Button>
      </div>
    </section>
  );
}
