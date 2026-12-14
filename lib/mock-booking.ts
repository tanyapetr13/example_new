export interface Booking {
  guestName: string;
  hotelName: string;
  checkIn: { date: string; time: string };
  checkOut: { date: string; time: string };
  status: string;
  readiness: number;
  contacts: { phones: string[]; email: string };
}

export const MOCK_BOOKING: Booking = {
  guestName: "Анна",
  hotelName: "отель Sunflower",
  checkIn: { date: "24 декабря", time: "12:00" },
  checkOut: { date: "4 января", time: "12:00" },
  status: "Готовим Ваш номер",
  readiness: 75,
  contacts: {
    phones: ["33-353-01", "43-352-04"],
    email: "hotelpochta@mail.ru",
  },
};

export type DelayId = "under4" | "over4" | "unknown";

export interface DelayOption {
  id: DelayId;
  label: string;
  newCheckIn: string;
}

export const DELAY_OPTIONS: DelayOption[] = [
  { id: "under4", label: "До 4х часов", newCheckIn: "до 23:30" },
  { id: "over4", label: "Более 4х часов", newCheckIn: "до 02:00" },
  {
    id: "unknown",
    label: "Я не знаю насколько задержусь",
    newCheckIn: "согласуем с отелем",
  },
];

export function getDelayOption(id: string): DelayOption | undefined {
  return DELAY_OPTIONS.find((option) => option.id === id);
}

export function formatBookingDate(date: string): string {
  return new Date(date).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
  });
}
