import {
  BOOKING_STATUS_OPTIONS,
  DELAY_OPTIONS,
  type BookingStatus,
} from "@/lib/booking-options";
import { parseMoscowDateTimeInput } from "@/lib/datetime";
import type { BookingInsert } from "@/lib/types";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface BookingInputValues {
  guest_id: string;
  hotel_id: string;
  check_in_at: string;
  check_out_at: string;
  status: string;
  readiness: string;
}

export interface BookingValidationResult {
  fieldErrors: Record<string, string>;
  payload?: BookingInsert;
}

export function validateBookingInput(
  values: BookingInputValues,
): BookingValidationResult {
  const fieldErrors: Record<string, string> = {};

  if (!uuidPattern.test(values.guest_id.trim())) {
    fieldErrors.guest_id = "Выберите гостя из списка.";
  }

  if (!uuidPattern.test(values.hotel_id.trim())) {
    fieldErrors.hotel_id = "Выберите отель из списка.";
  }

  const checkIn = parseMoscowDateTimeInput(values.check_in_at.trim());
  if (!checkIn) {
    fieldErrors.check_in_at = "Укажите дату и время заезда.";
  }

  const checkOut = parseMoscowDateTimeInput(values.check_out_at.trim());
  if (!checkOut) {
    fieldErrors.check_out_at = "Укажите дату и время выезда.";
  }

  if (checkIn && checkOut && checkOut.getTime() <= checkIn.getTime()) {
    fieldErrors.check_out_at = "Выезд должен быть позже заезда.";
  }

  const statusIds = BOOKING_STATUS_OPTIONS.map((option) => option.id);
  if (!statusIds.includes(values.status as BookingStatus)) {
    fieldErrors.status = "Выберите статус из списка.";
  }

  const readinessText = values.readiness.trim();
  const readiness = /^\d+$/.test(readinessText)
    ? Number(readinessText)
    : Number.NaN;
  if (!Number.isInteger(readiness) || readiness < 0 || readiness > 100) {
    fieldErrors.readiness = "Готовность — целое число от 0 до 100.";
  }

  if (Object.keys(fieldErrors).length > 0 || !checkIn || !checkOut) {
    return { fieldErrors };
  }

  return {
    fieldErrors,
    payload: {
      guest_id: values.guest_id.trim(),
      hotel_id: values.hotel_id.trim(),
      check_in_at: checkIn.toISOString(),
      check_out_at: checkOut.toISOString(),
      status: values.status as BookingStatus,
      readiness,
    },
  };
}

export function validateTransferInput(values: {
  bookingId: string;
  delay: string;
}): { fieldErrors: Record<string, string>; delay?: string } {
  const fieldErrors: Record<string, string> = {};

  if (!uuidPattern.test(values.bookingId.trim())) {
    fieldErrors.bookingId = "Бронь не найдена. Вернитесь на главный экран.";
  }

  if (!DELAY_OPTIONS.some((option) => option.id === values.delay)) {
    fieldErrors.delay = "Выберите один из вариантов задержки.";
  }

  return Object.keys(fieldErrors).length > 0
    ? { fieldErrors }
    : { fieldErrors, delay: values.delay };
}

export function validateEmailPassword(values: {
  email: string;
  password: string;
}): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  const email = values.email.trim();

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    fieldErrors.email = "Введите email, например guest@example.com.";
  }

  if (values.password.length < 6) {
    fieldErrors.password = "Пароль должен быть не короче 6 символов.";
  }

  return fieldErrors;
}
