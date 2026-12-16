import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { getDelayOption } from "@/lib/booking-options";
import { getTransferTimeLabel, toBookingCardData } from "@/lib/booking-view";
import {
  formatMoscowClock,
  formatMoscowDate,
  formatMoscowLockDate,
} from "@/lib/datetime";
import { friendlyServerError } from "@/lib/errors";
import type { BookingRecord } from "@/lib/types";
import { validateBookingInput, validateTransferInput } from "@/lib/validation";

const booking: BookingRecord = {
  id: "ab1f9c94-3e6c-45cf-8878-7c9efbd1d6a9",
  guest_id: "00000000-0000-4000-8000-000000000002",
  hotel_id: "00000000-0000-4000-8000-000000000001",
  check_in_at: "2026-12-24T09:00:00.000Z",
  check_out_at: "2027-01-04T09:00:00.000Z",
  status: "preparing",
  readiness: 75,
  delay_option: "under4",
  new_check_in_at: "2026-12-24T13:00:00.000Z",
  created_at: "2026-12-16T09:00:00.000Z",
  updated_at: "2026-12-16T09:00:00.000Z",
  hotel: {
    id: "00000000-0000-4000-8000-000000000001",
    name: "отель Sunflower",
    phone_primary: "33-353-01",
    phone_secondary: null,
    email: "hotelpochta@mail.ru",
  },
  guest: {
    id: "00000000-0000-4000-8000-000000000002",
    full_name: "guest.b",
    role: "guest",
  },
};

// Критерий 6: ошибка формы с подсказкой.
test("AC-6: форма брони показывает русские подсказки и не даёт сохранить", () => {
  const result = validateBookingInput({
    guest_id: booking.guest_id,
    hotel_id: booking.hotel_id,
    check_in_at: "2026-12-24T12:00",
    check_out_at: "2026-12-23T12:00",
    status: "preparing",
    readiness: "150",
  });

  expect(result.payload).toBeUndefined();
  expect(result.fieldErrors.check_out_at).toBe("Выезд должен быть позже заезда.");
  expect(result.fieldErrors.readiness).toBe("Готовность — целое число от 0 до 100.");
});

// Критерий 7: ошибка сервера объясняется по-русски, а не сырым текстом базы.
test("AC-7: ошибка сервера превращается в понятный текст", () => {
  const denied = friendlyServerError("test", {
    code: "42501",
    message: 'permission denied for table bookings',
  });
  const offline = friendlyServerError("test", {
    message: "TypeError: fetch failed",
  });
  const unknown = friendlyServerError("test", { message: "boom" });

  expect(denied).toContain("Недостаточно прав");
  expect(offline).toContain("Сервер базы данных временно недоступен");
  expect(unknown).toBe("Не удалось выполнить действие. Попробуйте ещё раз через минуту.");
  for (const text of [denied, offline, unknown]) {
    expect(text).not.toContain("permission denied");
    expect(text).not.toContain("fetch failed");
    expect(text).not.toContain("42501");
  }
});

// Критерий 9: серверная проверка не пропускает чужие поля и недопустимый вариант.
test("AC-9: перенос принимает только известный вариант задержки", () => {
  for (const delay of ["under4", "over4", "unknown"]) {
    expect(validateTransferInput({ bookingId: booking.id, delay }).delay).toBe(
      delay,
    );
  }
  const foreign = validateTransferInput({
    bookingId: booking.id,
    delay: "readiness=100",
  });
  expect(foreign.delay).toBeUndefined();
  expect(foreign.fieldErrors.delay).toBeTruthy();

  const badId = validateTransferInput({ bookingId: "readiness=100", delay: "under4" });
  expect(badId.fieldErrors.bookingId).toBeTruthy();
});

// Критерий 8: данные карточки и итога выводятся из записи базы, а не из мока.
test("AC-8: карточка и итог строятся из записи базы", () => {
  const card = toBookingCardData(booking);

  expect(card.hotelName).toBe("отель Sunflower");
  expect(card.checkIn).toEqual({ date: "24 декабря", time: "12:00" });
  expect(card.checkOut).toEqual({ date: "4 января", time: "12:00" });
  expect(card.readiness).toBe(75);
  expect(card.delayLabel).toBe(getDelayOption("under4")?.label);
  expect(getTransferTimeLabel(booking)).toBe("до 16:00");
  expect(getTransferTimeLabel({ ...booking, delay_option: "unknown" })).toBe(
    "согласуем с отелем",
  );
  expect(getTransferTimeLabel({ ...booking, delay_option: null })).toBe("");
});

// Критерий 1: экран блокировки показывает московские дату и время.
test("AC-1: дата и часы экрана блокировки — по Москве", () => {
  const winter = "2026-12-24T07:00:00.000Z";
  expect(formatMoscowDate(winter)).toBe("24 декабря");
  expect(formatMoscowLockDate(winter)).toBe("Чт, 24 дек.");
  expect(formatMoscowClock(winter)).toBe("10:00");
  expect(formatMoscowClock("2026-12-24T21:05:00.000Z")).toBe("00:05");
});

// Критерий 11: в репозитории только имена переменных, без значений.
test("AC-11: .env.example содержит только имена переменных", () => {
  const example = readFileSync(".env.example", "utf8");
  const assignments = example
    .split(/\r?\n/)
    .filter((line) => /^[A-Z0-9_]+\s*=/.test(line));

  expect(assignments.length).toBeGreaterThan(0);
  for (const line of assignments) {
    const value = line.slice(line.indexOf("=") + 1).trim();
    expect(value).toBe("");
  }

  const ignore = readFileSync(".gitignore", "utf8");
  expect(ignore).toMatch(/^\.env\*$/m);
  expect(ignore).toMatch(/^!\.env\.example$/m);
});
