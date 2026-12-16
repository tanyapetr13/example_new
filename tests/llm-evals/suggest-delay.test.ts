import { writeFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import type { DelayId } from "@/lib/booking-options";
import {
  EVAL_CASES,
  HARD_CASE_IDS,
  checkCriteria,
} from "@/lib/llm/eval-cases";
import { getDelayLabel, parseDelaySuggestion } from "@/lib/llm/contract";
import { requestDelayToolInput, readLlmConfig } from "@/lib/llm/client";

/**
 * Живой прогон тест-набора: модель отвечает по-настоящему, ответ
 * разбирается тем же кодом, что и в продукте. Отчёт сохраняется в
 * `docs/llm-evals-report.json` — это и есть результат для сдачи.
 *
 * Запуск: `npm run test:llm` (нужен `ANTHROPIC_API_KEY`).
 */

interface CaseResult {
  id: number;
  hard: boolean;
  text: string;
  expected: string;
  expectedLabel: string;
  got: string;
  gotLabel: string;
  reason: string;
  valid: boolean;
  passed: boolean;
  durationMs: number;
  checks: Array<{ criterion: string; passed: boolean; note: string }>;
  error?: string;
}

const results: CaseResult[] = [];

describe("тест-набор LLM-функции на живой модели", () => {
  it("отвечает модель, настроенная через окружение", () => {
    expect(() => readLlmConfig()).not.toThrow();
  });

  for (const item of EVAL_CASES) {
    it(`случай #${item.id}${item.hard ? " (трудный)" : ""}: ${item.text}`, async () => {
      const startedAt = Date.now();
      let raw: unknown = null;
      let error: string | undefined;

      try {
        raw = await requestDelayToolInput(item.text, readLlmConfig());
      } catch (caught) {
        error = caught instanceof Error ? caught.message : String(caught);
      }

      const parsed = parseDelaySuggestion(raw);
      const answer: {
        option: DelayId;
        reason: string;
        rawOption: string;
        valid: boolean;
      } = parsed.ok
        ? parsed.suggestion
        : { option: "unknown", reason: "", rawOption: "", valid: false };

      const checks = error
        ? item.criteria.map((criterion) => ({
            criterion: criterion as string,
            passed: false,
            note: `ошибка вызова: ${error}`,
          }))
        : checkCriteria(item.criteria, answer, item.expected);

      const passed = checks.every((check) => check.passed);

      results.push({
        id: item.id,
        hard: item.hard,
        text: item.text,
        expected: item.expected,
        expectedLabel: getDelayLabel(item.expected),
        got: answer.option,
        gotLabel: getDelayLabel(answer.option),
        reason: answer.reason,
        valid: answer.valid,
        passed,
        durationMs: Date.now() - startedAt,
        checks: checks.map((check) => ({
          criterion: check.criterion as string,
          passed: check.passed,
          note: check.note,
        })),
        error,
      });

      expect(error ?? "").toBe("");
      expect(passed).toBe(true);
    });
  }

  it("сохраняет отчёт прогона", async () => {
    const passed = results.filter((item) => item.passed).length;
    const hardTotal = results.filter((item) => item.hard).length;
    const hardPassed = results.filter((item) => item.hard && item.passed).length;

    await writeFile(
      "docs/llm-evals-report.json",
      JSON.stringify(
        {
          ranAt: new Date().toISOString(),
          model: readLlmConfig().model,
          total: results.length,
          passed,
          hardTotal,
          hardPassed,
          hardCaseIds: HARD_CASE_IDS,
          results,
        },
        null,
        2,
      ),
      "utf8",
    );

    console.log(
      `Прогон: ${passed} из ${results.length}, трудных ${hardPassed} из ${hardTotal}`,
    );

    expect(results).toHaveLength(10);
    expect(passed).toBe(results.length);
  });
});
