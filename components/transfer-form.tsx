import { Button } from "@/components/ui/button";
import { DELAY_OPTIONS } from "@/lib/mock-booking";

export function TransferForm() {
  return (
    <form action="/transfer" method="get" className="grid gap-5">
      <input name="state" type="hidden" value="success" />

      <fieldset>
        <legend className="text-title font-semibold">
          Насколько часов перенести вашу бронь?
        </legend>
        <div className="mt-5 grid gap-3">
          {DELAY_OPTIONS.map((option, index) => (
            <label className="block" key={option.id}>
              <input
                className="peer sr-only"
                defaultChecked={index === 0}
                name="delay"
                required
                type="radio"
                value={option.id}
              />
              <span className="flex cursor-pointer items-center justify-between gap-3 rounded-control border border-line bg-surface px-4 py-3 text-body transition-colors peer-checked:border-primary peer-checked:bg-muted peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary">
                <span>{option.label}</span>
                <span aria-hidden="true" className="text-caption text-secondary">
                  ↗
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Button size="lg" type="submit">
        Отправить
      </Button>

      <p className="text-caption text-secondary">
        Данные на моках: сообщение отелю не отправляется.
      </p>
    </form>
  );
}
