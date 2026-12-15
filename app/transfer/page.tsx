import { PageShell } from "@/components/page-shell";
import { TransferForm } from "@/components/transfer-form";
import { TransferSuccess } from "@/components/transfer-success";
import { DELAY_OPTIONS, getDelayOption } from "@/lib/mock-booking";
import {
  firstParam,
  parseTransferState,
} from "@/lib/screen-state";

type TransferPageProps = {
  searchParams: Promise<{
    state?: string | string[];
    delay?: string | string[];
  }>;
};

export default async function TransferPage({
  searchParams,
}: TransferPageProps) {
  const params = await searchParams;
  const state = parseTransferState(params.state);
  const selected =
    getDelayOption(firstParam(params.delay) ?? "") ?? DELAY_OPTIONS[0];

  return (
    <PageShell
      backHref="/help"
      backLabel="Назад"
      compact
      title="Управление бронью"
      wide
    >
      {state === "error" ? (
        <div
          className="mb-5 rounded-card border border-danger bg-surface p-5 shadow-card"
          role="alert"
        >
          <p className="text-caption font-semibold text-danger">
            Ошибка отправки
          </p>
          <p className="mt-2 text-body text-secondary">
            Сообщение не ушло. Проверьте связь и нажмите «Отправить» ещё раз.
          </p>
        </div>
      ) : null}

      {state === "success" ? (
        <TransferSuccess option={selected} />
      ) : (
        <TransferForm />
      )}
    </PageShell>
  );
}
