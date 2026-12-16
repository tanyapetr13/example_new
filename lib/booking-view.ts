import { getBookingStatusLabel, getDelayOption } from "@/lib/booking-options";
import {
  formatMoscowDate,
  formatMoscowDateTime,
  formatMoscowTime,
} from "@/lib/datetime";
import type { BookingRecord } from "@/lib/types";

export interface BookingCardData {
  hotelName: string;
  guestName?: string;
  checkIn: { date: string; time: string };
  checkOut: { date: string; time: string };
  statusLabel: string;
  readiness: number;
  delayLabel?: string | null;
  newCheckInLabel?: string | null;
}

export function getNewCheckInLabel(booking: BookingRecord): string {
  if (!booking.delay_option) return "";
  if (booking.delay_option === "unknown") return "согласуем с отелем";
  return booking.new_check_in_at
    ? formatMoscowDateTime(booking.new_check_in_at)
    : "уточняется";
}

/** Подпись времени заезда для итогового экрана: «до 23:30». */
export function getTransferTimeLabel(booking: BookingRecord): string {
  if (!booking.delay_option) return "";
  if (booking.delay_option === "unknown") return "согласуем с отелем";
  return booking.new_check_in_at
    ? `до ${formatMoscowTime(booking.new_check_in_at)}`
    : "уточняется";
}

export function toBookingCardData(booking: BookingRecord): BookingCardData {
  return {
    hotelName: booking.hotel?.name ?? "Отель",
    guestName: booking.guest?.full_name ?? "Гость",
    checkIn: {
      date: formatMoscowDate(booking.check_in_at),
      time: formatMoscowTime(booking.check_in_at),
    },
    checkOut: {
      date: formatMoscowDate(booking.check_out_at),
      time: formatMoscowTime(booking.check_out_at),
    },
    statusLabel: getBookingStatusLabel(booking.status),
    readiness: booking.readiness,
    delayLabel: booking.delay_option
      ? (getDelayOption(booking.delay_option)?.label ?? null)
      : null,
    newCheckInLabel: booking.delay_option
      ? getNewCheckInLabel(booking)
      : null,
  };
}
