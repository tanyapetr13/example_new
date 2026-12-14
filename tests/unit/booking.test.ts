import { expect, test } from "vitest";
import {
  DELAY_OPTIONS,
  MOCK_BOOKING,
  getDelayOption,
} from "@/lib/mock-booking";

test("мок брони содержит отель, даты и готовность номера", () => {
  expect(MOCK_BOOKING.hotelName).toBe("отель Sunflower");
  expect(MOCK_BOOKING.checkIn.date).toBe("24 декабря");
  expect(MOCK_BOOKING.readiness).toBe(75);
});

test("для каждого варианта задержки есть новое время заезда", () => {
  expect(DELAY_OPTIONS).toHaveLength(3);
  for (const option of DELAY_OPTIONS) {
    expect(option.newCheckIn.length).toBeGreaterThan(0);
  }
});

test("getDelayOption находит вариант и не падает на неизвестном id", () => {
  expect(getDelayOption("under4")?.newCheckIn).toBe("до 23:30");
  expect(getDelayOption("нет-такого")).toBeUndefined();
});
