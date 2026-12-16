import { expect, test } from "vitest";
import { formatMoscowLockDate } from "@/lib/datetime";

// Регрессия бага «дата на экране блокировки не совпадает с макетом»:
// в макете день недели с заглавной буквы — «Пт, 24 дек.».
test("день недели на экране блокировки — с заглавной буквы", () => {
  expect(formatMoscowLockDate("2026-12-25T07:00:00.000Z")).toBe(
    "Пт, 25 дек.",
  );
  expect(formatMoscowLockDate("2026-12-24T07:00:00.000Z")).toBe(
    "Чт, 24 дек.",
  );
  // Месяц остаётся со строчной, как в макете.
  expect(formatMoscowLockDate("2026-01-04T07:00:00.000Z")).toBe(
    "Вс, 4 янв.",
  );
});
