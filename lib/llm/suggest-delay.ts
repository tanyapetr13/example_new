/**
 * LLM-функция продукта: подобрать вариант переноса заезда по тексту гостя.
 *
 * Функция никогда не блокирует сценарий: если модель недоступна, ответ не
 * прошёл проверку формата или прошло слишком много времени — гость получает
 * запасной вариант и выбирает вручную. Выбор гостя всегда сохраняется в
 * бронь, подсказка модели — только подсказка.
 */

import {
  requestDelayToolInput,
  readLlmConfig,
  LlmNotConfiguredError,
  LlmRequestError,
} from "@/lib/llm/client";
import {
  fallbackSuggestion,
  parseDelaySuggestion,
  type DelaySuggestion,
  type DelaySuggestionInput,
} from "@/lib/llm/contract";

export interface SuggestDelayResult extends DelaySuggestion {
  /** Откуда взят вариант: модель, проверка ответа или запасной путь. */
  source: "model" | "fallback";
  /** Техническая причина запасного пути — для логов, не для гостя. */
  detail?: string;
}

/**
 * Основная точка входа: текст гостя → вариант переноса с объяснением.
 * Никогда не бросает — любой сбой превращается в запасной вариант.
 */
export async function suggestDelayOption(
  input: DelaySuggestionInput,
): Promise<SuggestDelayResult> {
  const text = input.text.trim();
  if (!text) {
    return {
      ...fallbackSuggestion("Напишите, на сколько задержался рейс или поезд."),
      source: "fallback",
      detail: "empty-text",
    };
  }

  let raw: unknown;
  try {
    raw = await requestDelayToolInput(text, readLlmConfig());
  } catch (error) {
    const detail =
      error instanceof LlmNotConfiguredError
        ? "not-configured"
        : error instanceof LlmRequestError
          ? error.message
          : "unknown-error";

    console.error("[llm] suggest-delay failed:", detail);

    return {
      ...fallbackSuggestion(
        "Не смогли подсказать автоматически. Выберите вариант вручную — бронь сохранится как обычно.",
      ),
      source: "fallback",
      detail,
    };
  }

  const parsed = parseDelaySuggestion(raw);
  if (!parsed.ok) {
    console.error("[llm] suggest-delay invalid answer:", parsed.reason);
    return {
      ...fallbackSuggestion(
        "Подсказка получилась неподходящей. Выберите вариант вручную — бронь сохранится как обычно.",
      ),
      source: "fallback",
      rawOption: parsed.rawOption,
      detail: parsed.reason,
    };
  }

  return { ...parsed.suggestion, source: "model" };
}
