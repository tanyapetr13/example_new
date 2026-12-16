import { describe, expect, it } from "vitest";
import {
  DELAY_SUGGESTION_TOOL,
  fallbackSuggestion,
  getDelayLabel,
  parseDelaySuggestion,
  sanitizeGuestText,
} from "@/lib/llm/contract";

describe("sanitizeGuestText", () => {
  it("убирает почту и телефон из текста гостя", () => {
    const clean = sanitizeGuestText(
      "Задержка 2 часа, пишите на ivan@mail.ru или +7 999 123 45 67",
    );

    expect(clean).not.toContain("ivan@mail.ru");
    expect(clean).not.toContain("123 45 67");
    expect(clean).toContain("Задержка 2 часа");
  });

  it("обрезает слишком длинный текст", () => {
    expect(sanitizeGuestText("а".repeat(900))).toHaveLength(500);
  });
});

describe("parseDelaySuggestion", () => {
  it("принимает корректный ответ с вариантом и объяснением", () => {
    const result = parseDelaySuggestion({
      option: "under4",
      reason: "Задержка 2 часа — это меньше 4 часов.",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.suggestion.option).toBe("under4");
      expect(result.suggestion.valid).toBe(true);
    }
  });

  it("отклоняет неизвестный вариант", () => {
    const result = parseDelaySuggestion({ option: "five", reason: "Что-то" });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.rawOption).toBe("five");
  });

  it("отклоняет объяснение не на русском", () => {
    const result = parseDelaySuggestion({
      option: "under4",
      reason: "Delay is less than four hours",
    });

    expect(result.ok).toBe(false);
  });

  it("отклоняет ответ без объяснения", () => {
    expect(parseDelaySuggestion({ option: "under4" }).ok).toBe(false);
  });

  it("обрезает слишком длинное объяснение", () => {
    const result = parseDelaySuggestion({
      option: "under4",
      reason: `я${"я".repeat(400)}`,
    });

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.suggestion.reason).toHaveLength(200);
  });
});

describe("fallbackSuggestion", () => {
  it("возвращает вариант «не знаю» и помечает ответ как невалидный", () => {
    const suggestion = fallbackSuggestion("Модель недоступна.");

    expect(suggestion.option).toBe("unknown");
    expect(suggestion.valid).toBe(false);
    expect(suggestion.reason).toBe("Модель недоступна.");
  });
});

describe("getDelayLabel", () => {
  it("возвращает подпись варианта", () => {
    expect(getDelayLabel("over4")).toBe("Более 4х часов");
  });
});

describe("контракт инструмента", () => {
  it("требует вариант и объяснение и ограничивает варианты тремя", () => {
    expect(DELAY_SUGGESTION_TOOL.input_schema.required).toEqual([
      "option",
      "reason",
    ]);
    expect(DELAY_SUGGESTION_TOOL.input_schema.properties.option.enum).toEqual([
      "under4",
      "over4",
      "unknown",
    ]);
  });
});
