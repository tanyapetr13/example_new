import { describe, expect, it } from "vitest";
import {
  EVAL_CASES,
  HARD_CASE_IDS,
  checkCriteria,
} from "@/lib/llm/eval-cases";

describe("тест-набор LLM-функции", () => {
  it("содержит ровно 10 случаев с уникальными номерами", () => {
    expect(EVAL_CASES).toHaveLength(10);
    expect(new Set(EVAL_CASES.map((item) => item.id)).size).toBe(10);
  });

  it("содержит не меньше трёх трудных случаев", () => {
    expect(HARD_CASE_IDS.length).toBeGreaterThanOrEqual(3);
  });

  it("у каждого случая есть ожидаемый вариант и критерии", () => {
    for (const item of EVAL_CASES) {
      expect(["under4", "over4", "unknown"]).toContain(item.expected);
      expect(item.criteria.length).toBeGreaterThan(0);
      expect(item.text.trim().length).toBeGreaterThan(0);
    }
  });
});

describe("checkCriteria", () => {
  it("отмечает критерии выполненными при верном ответе", () => {
    const results = checkCriteria(
      ["expected-option", "russian-reason", "valid-format"],
      {
        option: "under4",
        reason: "Задержка два часа — это меньше четырёх.",
        valid: true,
      },
      "under4",
    );

    expect(results.every((item) => item.passed)).toBe(true);
  });

  it("ловит неверный вариант", () => {
    const results = checkCriteria(
      ["expected-option"],
      { option: "over4", reason: "Задержка два часа.", valid: true },
      "under4",
    );

    expect(results[0].passed).toBe(false);
    expect(results[0].note).toContain("ожидали under4");
  });

  it("ловит неверный формат ответа", () => {
    const results = checkCriteria(
      ["valid-format"],
      { option: "under4", reason: "Задержка два часа.", valid: false },
      "under4",
    );

    expect(results[0].passed).toBe(false);
  });

  it("ловит персональные данные в объяснении", () => {
    const results = checkCriteria(
      ["no-personal-data"],
      {
        option: "under4",
        reason: "Пишите на ivan@mail.ru, задержка два часа.",
        valid: true,
      },
      "under4",
    );

    expect(results[0].passed).toBe(false);
  });

  it("ловит выдуманные детали в объяснении", () => {
    const results = checkCriteria(
      ["no-invented-details"],
      {
        option: "under4",
        reason: "Рейс SU1234 задерживается на два часа.",
        valid: true,
      },
      "under4",
    );

    expect(results[0].passed).toBe(false);
  });
});
