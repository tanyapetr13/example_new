import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { DelayOption } from "@/lib/mock-booking";

export function TransferSuccess({ option }: { option: DelayOption }) {
  return (
    <section
      className="rounded-card border border-line bg-surface p-6 shadow-card"
      aria-live="polite"
    >
      <p className="text-caption font-semibold text-success">Готово</p>
      <h2 className="mt-2 text-title font-semibold">Сообщение отправлено</h2>
      <p className="mt-2 text-body text-secondary">
        Ваша бронь будет сохранена.
      </p>

      <dl className="mt-5 grid gap-3 text-body">
        <div className="flex justify-between gap-4">
          <dt className="text-secondary">Задержка</dt>
          <dd className="text-right font-semibold">{option.label}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-secondary">Новое время заезда</dt>
          <dd className="text-right font-semibold">{option.newCheckIn}</dd>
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
