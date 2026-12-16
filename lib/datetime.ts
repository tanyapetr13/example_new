export const HOTEL_TIME_ZONE = "Europe/Moscow";

const dateTimeInputPattern = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

function moscowParts(date: Date) {
  const formatter = new Intl.DateTimeFormat("ru-RU", {
    timeZone: HOTEL_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const parts = formatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
  };
}

export function toMoscowDateTimeInput(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const parts = moscowParts(date);
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export function parseMoscowDateTimeInput(value: string): Date | null {
  if (!dateTimeInputPattern.test(value)) return null;
  const date = new Date(`${value}:00+03:00`);
  if (Number.isNaN(date.getTime())) return null;
  return toMoscowDateTimeInput(date) === value ? date : null;
}

export function formatMoscowDate(value: Date | string): string {
  return new Intl.DateTimeFormat("ru-RU", {
    timeZone: HOTEL_TIME_ZONE,
    day: "numeric",
    month: "long",
  }).format(new Date(value));
}

export function formatMoscowTime(value: Date | string): string {
  return new Intl.DateTimeFormat("ru-RU", {
    timeZone: HOTEL_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(value));
}

export function formatMoscowDateTime(value: Date | string): string {
  return `${formatMoscowDate(value)}, ${formatMoscowTime(value)}`;
}

/** Дата экрана блокировки: «Пт, 24 дек.». */
export function formatMoscowLockDate(value: Date | string = new Date()): string {
  const date = new Date(value);
  const weekday = new Intl.DateTimeFormat("ru-RU", {
    timeZone: HOTEL_TIME_ZONE,
    weekday: "short",
  })
    .format(date)
    .replace(".", "");
  // В макете день недели с заглавной: «Пт, 24 дек.».
  const weekdayTitle =
    weekday.charAt(0).toUpperCase() + weekday.slice(1);
  const day = new Intl.DateTimeFormat("ru-RU", {
    timeZone: HOTEL_TIME_ZONE,
    day: "numeric",
  }).format(date);
  const month = new Intl.DateTimeFormat("ru-RU", {
    timeZone: HOTEL_TIME_ZONE,
    month: "short",
  })
    .format(date)
    .replace(".", "");
  return `${weekdayTitle}, ${day} ${month}.`;
}

/** Время экрана блокировки: «10:00». */
export function formatMoscowClock(value: Date | string = new Date()): string {
  return formatMoscowTime(value);
}

export function formatMoscowEyebrow(value: Date | string = new Date()): string {
  return `${formatMoscowLockDate(value).replace(/\.$/, "")} · ${formatMoscowTime(value)}`;
}
