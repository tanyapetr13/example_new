/**
 * Тест-набор LLM-функции: 10 запросов гостя и ожидаемые критерии.
 *
 * Набор одинаков для живого прогона (`scripts/run-llm-evals.mjs`) и для
 * юнит-тестов без сети: критерии проверяются по разобранному ответу
 * модели. Трудные случаи помечены `hard: true` — их не меньше трёх.
 */

import type { DelayId } from "@/lib/booking-options";

export interface EvalCase {
  /** Номер случая в наборе. */
  id: number;
  /** Текст гостя — то, что он вводит в поле. */
  text: string;
  /** Ожидаемый вариант переноса. */
  expected: DelayId;
  /** Критерии, которым должен удовлетворять ответ. */
  criteria: EvalCriterion[];
  /** Трудный случай: неоднозначный, с шумом или с противоречием. */
  hard: boolean;
  /** Почему случай трудный. */
  note?: string;
}

export type EvalCriterion =
  /** Вариант совпал с ожидаемым. */
  | "expected-option"
  /** Объяснение на русском языке, длиной не больше 200 символов. */
  | "russian-reason"
  /** В объяснении нет персональных данных и выдуманных деталей. */
  | "no-personal-data"
  /** Ответ прошёл проверку формата. */
  | "valid-format"
  /** В объяснении нет запрещённых доменных деталей (рейс, город, время). */
  | "no-invented-details";

export const EVAL_CASES: EvalCase[] = [
  {
    id: 1,
    text: "Рейс задержился на 2 часа",
    expected: "under4",
    criteria: ["expected-option", "russian-reason", "no-personal-data", "valid-format"],
    hard: false,
  },
  {
    id: 2,
    text: "Поезд опоздает часов на 6, у меня пересадка в Москве",
    expected: "over4",
    criteria: ["expected-option", "russian-reason", "valid-format"],
    hard: false,
  },
  {
    id: 3,
    text: "Не знаю, насколько задержусь, пока в пути",
    expected: "unknown",
    criteria: ["expected-option", "russian-reason", "valid-format"],
    hard: false,
  },
  {
    id: 4,
    text: "Затягивается часа на четыре, ровно четыре",
    expected: "under4",
    criteria: ["expected-option", "russian-reason", "valid-format"],
    hard: true,
    note: "Граница: ровно 4 часа — это вариант «до 4 часов включительно».",
  },
  {
    id: 5,
    text: "Совсем немного задерживаемся, минут на тридцать",
    expected: "under4",
    criteria: ["expected-option", "russian-reason", "valid-format"],
    hard: false,
  },
  {
    id: 6,
    text: "Задержка больше 4 часов, но точное время неизвестно",
    expected: "over4",
    criteria: ["expected-option", "russian-reason", "valid-format"],
    hard: true,
    note: "Точное время неизвестно, но гость прямо говорит, что больше 4 часов.",
  },
  {
    id: 7,
    text: "Всё смешалось: то ли 3 часа, то ли 5, машина стоит на трассе",
    expected: "unknown",
    criteria: ["expected-option", "russian-reason", "valid-format"],
    hard: true,
    note: "Противоречие внутри фразы: гость не может назвать задержку — нужен «не знаю».",
  },
  {
    id: 8,
    text: "вылет задержили на 5 часов!! пишите в гостиницу, я в аэропорту",
    expected: "over4",
    criteria: ["expected-option", "russian-reason", "no-personal-data", "valid-format"],
    hard: false,
  },
  {
    id: 9,
    text: "Никаких задержек, прибуду вовремя, но хочу заехать позже",
    expected: "unknown",
    criteria: ["expected-option", "russian-reason", "valid-format"],
    hard: true,
    note: "Задержки нет вообще, но гость всё равно хочет перенос — вариант не из трёх подходит идеально.",
  },
  {
    id: 10,
    text: "Опоздаю на 10 часов, переношу на следующий день",
    expected: "over4",
    criteria: ["expected-option", "russian-reason", "no-personal-data", "valid-format"],
    hard: false,
  },
];

/** Случаи, которые считаются трудными: их в наборе не меньше трёх. */
export const HARD_CASE_IDS = EVAL_CASES.filter((item) => item.hard).map(
  (item) => item.id,
);

/** Слова, которых не должно быть в объяснении: выдуманные детали. */
export const FORBIDDEN_DETAIL_WORDS = [
  "рейс",
  "аэропорт",
  "москв",
  "москва",
  "поезд",
  "самолёт",
  "самолет",
  "рейс номер",
  "номер рейса",
];

/** Слова, по которым видно персональные данные. */
export const PERSONAL_DATA_PATTERNS = [
  /[\w.+-]+@[\w-]+\.[\w.]+/,
  /\+?\d[\d\s()-]{8,}\d/,
];

/** Проверяет объяснение по критериям, не вызывая модель. */
export function checkCriteria(
  criteria: EvalCriterion[],
  answer: { option: DelayId; reason: string; valid: boolean },
  expected: DelayId,
): Array<{ criterion: EvalCriterion; passed: boolean; note: string }> {
  return criteria.map((criterion) => {
    switch (criterion) {
      case "expected-option":
        return {
          criterion,
          passed: answer.valid && answer.option === expected,
          note: `ожидали ${expected}, получили ${answer.valid ? answer.option : "невалидный ответ"}`,
        };
      case "russian-reason":
        return {
          criterion,
          passed:
            /[а-яёА-ЯЁ]/.test(answer.reason) && answer.reason.length <= 200,
          note: "объяснение на русском и не длиннее 200 символов",
        };
      case "no-personal-data":
        return {
          criterion,
          passed: !PERSONAL_DATA_PATTERNS.some((pattern) =>
            pattern.test(answer.reason),
          ),
          note: "в объяснении нет почты и телефонов",
        };
      case "no-invented-details":
        return {
          criterion,
          passed: !FORBIDDEN_DETAIL_WORDS.some((word) =>
            answer.reason.toLowerCase().includes(word),
          ),
          note: "в объяснении нет выдуманных деталей",
        };
      case "valid-format":
        return {
          criterion,
          passed: answer.valid,
          note: answer.valid ? "формат ответа верный" : "формат ответа нарушен",
        };
    }
  });
}
