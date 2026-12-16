export type DelayId = "under4" | "over4" | "unknown";

export interface DelayOption {
  id: DelayId;
  label: string;
}

export const DELAY_OPTIONS: DelayOption[] = [
  { id: "under4", label: "До 4х часов" },
  { id: "over4", label: "Более 4х часов" },
  { id: "unknown", label: "Я не знаю насколько задержусь" },
];

export type BookingStatus = "preparing" | "ready" | "transferred";

export interface BookingStatusOption {
  id: BookingStatus;
  label: string;
}

export const BOOKING_STATUS_OPTIONS: BookingStatusOption[] = [
  { id: "preparing", label: "Готовим Ваш номер" },
  { id: "ready", label: "Номер готов" },
  { id: "transferred", label: "Заезд перенесён" },
];

export function getDelayOption(id: string): DelayOption | undefined {
  return DELAY_OPTIONS.find((option) => option.id === id);
}

export function getBookingStatusLabel(status: string): string {
  return (
    BOOKING_STATUS_OPTIONS.find((option) => option.id === status)?.label ??
    "Статус уточняется"
  );
}
