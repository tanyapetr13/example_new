import { expect, test } from "vitest";
import { DELAY_OPTIONS, getDelayOption } from "@/lib/booking-options";
import {
  formatMoscowDateTime,
  parseMoscowDateTimeInput,
  toMoscowDateTimeInput,
} from "@/lib/datetime";
import { validateBookingInput, validateTransferInput } from "@/lib/validation";

test("для каждого варианта задержки есть подпись", () => {
  expect(DELAY_OPTIONS).toHaveLength(3);
  for (const option of DELAY_OPTIONS) {
    expect(option.label.length).toBeGreaterThan(0);
  }
});

test("getDelayOption находит вариант и не падает на неизвестном id", () => {
  expect(getDelayOption("under4")?.label).toBe("До 4х часов");
  expect(getDelayOption("нет-такого")).toBeUndefined();
});

test("московское время разбирается и форматируется без сдвига", () => {
  const parsed = parseMoscowDateTimeInput("2026-12-24T12:00");
  expect(parsed?.toISOString()).toBe("2026-12-24T09:00:00.000Z");
  expect(toMoscowDateTimeInput(parsed!)).toBe("2026-12-24T12:00");
  expect(formatMoscowDateTime("2026-12-24T09:00:00.000Z")).toBe(
    "24 декабря, 12:00",
  );
  expect(parseMoscowDateTimeInput("2026-02-31T12:00")).toBeNull();
  expect(parseMoscowDateTimeInput("24.12.2026 12:00")).toBeNull();
});

test("серверная проверка брони ловит пустые поля, даты и готовность", () => {
  const result = validateBookingInput({
    guest_id: "не-uuid",
    hotel_id: "",
    check_in_at: "2026-12-24T12:00",
    check_out_at: "2026-12-23T12:00",
    status: "unknown",
    readiness: "101",
  });

  expect(result.payload).toBeUndefined();
  expect(result.fieldErrors.guest_id).toBeTruthy();
  expect(result.fieldErrors.hotel_id).toBeTruthy();
  expect(result.fieldErrors.check_out_at).toBe("Выезд должен быть позже заезда.");
  expect(result.fieldErrors.status).toBeTruthy();
  expect(result.fieldErrors.readiness).toBeTruthy();
});

test("серверная проверка принимает корректную бронь", () => {
  const result = validateBookingInput({
    guest_id: "00000000-0000-4000-8000-000000000002",
    hotel_id: "00000000-0000-4000-8000-000000000001",
    check_in_at: "2026-12-24T12:00",
    check_out_at: "2026-12-27T12:00",
    status: "preparing",
    readiness: "75",
  });

  expect(result.fieldErrors).toEqual({});
  expect(result.payload?.readiness).toBe(75);
  expect(result.payload?.check_in_at).toBe("2026-12-24T09:00:00.000Z");
});

test("серверная проверка переноса не принимает чужой вариант", () => {
  const invalid = validateTransferInput({ bookingId: "bad", delay: "forever" });
  expect(invalid.delay).toBeUndefined();
  expect(invalid.fieldErrors.bookingId).toBeTruthy();
  expect(invalid.fieldErrors.delay).toBeTruthy();

  const valid = validateTransferInput({
    bookingId: "00000000-0000-4000-8000-000000000002",
    delay: "under4",
  });
  expect(valid.fieldErrors).toEqual({});
  expect(valid.delay).toBe("under4");
});
