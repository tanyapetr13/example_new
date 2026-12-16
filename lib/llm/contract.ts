/**
 * Контракт серверной LLM-функции.
 *
 * Функция одна: по свободному тексту гостя («рейс задержался на 2 часа»)
 * подобрать вариант переноса заезда из трёх допустимых и объяснить выбор.
 * Контракт задаётся здесь и не зависит от провайдера модели: сетевой вызов
 * живёт в `lib/llm/client.ts`, разбор ответа — тоже здесь, чтобы его
 * можно было проверить юнит-тестами без сети.
 */

import { DELAY_OPTIONS, type DelayId } from "@/lib/booking-options";

/** Что приходит от пользователя. */
export interface DelaySuggestionInput {
  /** Свободный текст гостя: до 500 символов, без персональных данных. */
  text: string;
}

/** Что возвращает функция: вариант переноса и короткое объяснение. */
export interface DelaySuggestion {
  /** Итоговый вариант после проверки: всегда один из `DelayId`. */
  option: DelayId;
  /** Пояснение на русском, почему выбран этот вариант. */
  reason: string;
  /** Что ответила модель, если ответ не прошёл проверку формата. */
  rawOption: string;
  /** Прошёл ли ответ проверку формата и содержания. */
  valid: boolean;
}

export const DELAY_SUGGESTION_TOOL_NAME = "suggest_delay";

export const DELAY_SUGGESTION_SYSTEM_PROMPT = [
  "Ты — помощник службы заселения отеля.",
  "Гость описал задержку. Подбери один вариант переноса заезда:",
  "- under4 — задержка до 4 часов включительно;",
  "- over4 — задержка больше 4 часов;",
  "- unknown — гость не знает задержку или задержки нет.",
  "Объясни выбор одним коротким предложением на русском языке.",
  "Опирайся только на слова гостя: не выдумывай время, рейс, город и детали.",
  "Если в тексте нет точной задержки, но сказано, что она небольшая или неизвестна, выбирай unknown.",
].join(" ");

export const DELAY_SUGGESTION_TOOL = {
  name: DELAY_SUGGESTION_TOOL_NAME,
  description:
    "Вернуть вариант переноса заезда и короткое объяснение выбора для гостя отеля.",
  input_schema: {
    type: "object",
    properties: {
      option: {
        type: "string",
        enum: DELAY_OPTIONS.map((option) => option.id),
        description:
          "Вариант переноса: under4 — до 4 часов включительно, over4 — больше 4 часов, unknown — задержка неизвестна.",
      },
      reason: {
        type: "string",
        description:
          "Объяснение выбора на русском языке, одно короткое предложение без персональных данных.",
      },
    },
    required: ["option", "reason"],
  },
} as const;

const DELAY_IDS = DELAY_OPTIONS.map((option) => option.id);
const MAX_TEXT_LENGTH = 500;
const MAX_REASON_LENGTH = 200;

/** Что прислала модель в `tool_use`. */
interface RawModelAnswer {
  option?: unknown;
  reason?: unknown;
}

export type ParseResult =
  | { ok: true; suggestion: DelaySuggestion }
  | { ok: false; rawOption: string; reason: string };

/**
 * Убирает из текста гостя почту и телефон: в модель персональные данные
 * других гостей уходить не должны, а свой контакт отправлять не нужно.
 */
export function sanitizeGuestText(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "контакт")
    .replace(/\+?\d[\d\s()-]{8,}\d/g, "номер")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_TEXT_LENGTH);
}

/** Проверяет ответ модели и превращает его в контракт. */
export function parseDelaySuggestion(raw: unknown): ParseResult {
  const answer = (raw ?? {}) as RawModelAnswer;
  const rawOption = typeof answer.option === "string" ? answer.option : "";
  const rawReason = typeof answer.reason === "string" ? answer.reason.trim() : "";

  if (!rawReason) {
    return { ok: false, rawOption, reason: "Модель не объяснила выбор." };
  }

  if (!DELAY_IDS.includes(rawOption as DelayId)) {
    return {
      ok: false,
      rawOption,
      reason: `Модель вернула неизвестный вариант: ${rawOption || "пусто"}.`,
    };
  }

  const hasCyrillic = /[а-яёА-ЯЁ]/.test(rawReason);
  if (!hasCyrillic) {
    return {
      ok: false,
      rawOption,
      reason: "Объяснение вернулось не на русском языке.",
    };
  }

  return {
    ok: true,
    suggestion: {
      option: rawOption as DelayId,
      reason: rawReason.slice(0, MAX_REASON_LENGTH),
      rawOption,
      valid: true,
    },
  };
}

/**
 * Запасной вариант, когда модель недоступна или ответ не прошёл проверку:
 * гость выбирает вручную, бронь сохраняется так же.
 */
export function fallbackSuggestion(reason: string): DelaySuggestion {
  return {
    option: "unknown",
    reason,
    rawOption: "",
    valid: false,
  };
}

/** Подпись варианта для показа гостю. */
export function getDelayLabel(option: DelayId): string {
  return (
    DELAY_OPTIONS.find((item) => item.id === option)?.label ??
    "Выберите вариант вручную"
  );
}
