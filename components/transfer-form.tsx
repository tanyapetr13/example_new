import { Button } from "@/components/ui/button";
import { DELAY_OPTIONS } from "@/lib/mock-booking";

export function TransferForm() {
  return (
    <form action="/transfer" method="get" className="grid gap-6">
      <input name="state" type="hidden" value="success" />

      <fieldset>
        <legend className="text-subtitle font-normal">
          Насколько часов перенести вашу бронь?
        </legend>
        <div className="mt-6 grid gap-4">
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
              <span className="flex min-h-14 cursor-pointer items-center justify-center rounded-pill bg-surface px-6 py-3 text-center text-body font-medium shadow-control transition-colors peer-checked:bg-muted peer-checked:ring-2 peer-checked:ring-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary">
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Button className="w-full" size="lg" type="submit">
        Отправить
      </Button>

      <p className="text-center text-caption text-secondary">
        Данные на моках: сообщение отелю не отправляется.
      </p>
    </form>
  );
}
