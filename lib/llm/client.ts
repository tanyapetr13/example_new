/**
 * Сетевой вызов модели для LLM-функции.
 *
 * Запрос идёт в Anthropic Messages API с одним инструментом: модель обязана
 * вернуть `tool_use` с вариантом переноса и объяснением. Провайдер и таймаут
 * задаются переменными окружения, поэтому функцию можно перенести на другого
 * провайдера, не меняя код.
 */

import {
  DELAY_SUGGESTION_SYSTEM_PROMPT,
  DELAY_SUGGESTION_TOOL,
  DELAY_SUGGESTION_TOOL_NAME,
  sanitizeGuestText,
} from "@/lib/llm/contract";

const DEFAULT_MODEL = "claude-sonnet-5-5";
/**
 * Таймаут одного запроса. Прокси модели отвечает неравномерно: обычный
 * ответ 3–5 с, иногда до 15 с, поэтому лимит выше среднего, а сбой
 * закрывается запасным вариантом, а не ожиданием гостя.
 */
const DEFAULT_TIMEOUT_MS = 30000;
const API_VERSION = "2023-06-01";
/** Сколько раз повторяем запрос, если модель не вернула ожидаемый ответ. */
const DEFAULT_MAX_ATTEMPTS = 2;
const RETRY_DELAY_MS = 800;

/**
 * Тестовый режим без сети: `LLM_MODE=fixture` отвечает заранее
 * заданными вариантами. Нужен e2e-прогонам, чтобы они не зависели от
 * модели и не ждали её ответа. В проде режим не включается.
 */
export const FIXTURE_MODE = "fixture";

export class LlmNotConfiguredError extends Error {
  constructor() {
    super("LLM is not configured");
    this.name = "LlmNotConfiguredError";
  }
}

export class LlmRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LlmRequestError";
  }
}

/** Ответ модели в том виде, в котором приходит от API. */
interface ToolUseBlock {
  type: string;
  name?: string;
  input?: unknown;
}

interface MessagesResponse {
  content?: Array<{
    type: string;
    name?: string;
    input?: unknown;
  }>;
  error?: { message?: string };
}

export interface LlmClientConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
  timeoutMs: number;
  maxAttempts: number;
  /** `fixture` — отвечать заранее заданными вариантами, без сети. */
  mode: "live" | "fixture";
}

/** Заранее заданные ответы для тестового режима. */
const FIXTURE_ANSWERS: Array<{ match: RegExp; answer: unknown }> = [
  {
    match: /(\d+)\s*час|час[а-я]*\s*(\d+)/i,
    answer: {
      option: "under4",
      reason: "Гость указал задержку меньше 4 часов — подходит вариант «До 4х часов».",
    },
  },
  {
    match: /не знаю|неизвестно|непонятно/i,
    answer: {
      option: "unknown",
      reason: "Гость не знает задержку — подходит вариант «Я не знаю насколько задержусь».",
    },
  },
  {
    match: /задержк/i,
    answer: {
      option: "over4",
      reason: "Гость описал задержку — подходит вариант «Более 4х часов».",
    },
  },
];

function fixtureAnswer(text: string): unknown {
  const found = FIXTURE_ANSWERS.find((item) => item.match.test(text));
  if (found) return found.answer;
  return {
    option: "unknown",
    reason: "Тестовый режим: задержка без числа часов — вариант «Я не знаю насколько задержусь».",
  };
}

/** Читает настройки из окружения; если ключа нет — бросает понятную ошибку. */
export function readLlmConfig(
  env: Record<string, string | undefined> = process.env,
): LlmClientConfig {
  const mode = env.LLM_MODE === FIXTURE_MODE ? "fixture" : "live";
  const apiKey = env.ANTHROPIC_API_KEY;

  if (!apiKey && mode === "live") throw new LlmNotConfiguredError();

  return {
    apiKey: apiKey ?? "",
    baseUrl: (env.ANTHROPIC_BASE_URL || "https://api.anthropic.com").replace(
      /\/+$/,
      "",
    ),
    model: env.ANTHROPIC_MODEL || DEFAULT_MODEL,
    timeoutMs: Number(env.LLM_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS,
    maxAttempts: Number(env.LLM_MAX_ATTEMPTS) || DEFAULT_MAX_ATTEMPTS,
    mode,
  };
}

/**
 * Вызывает модель и возвращает содержимое `tool_use` — то, что разбирает
 * `parseDelaySuggestion`. Ошибки сети и лимитов приходят как
 * `LlmRequestError`, чтобы вызывающий показал гостю запасной вариант.
 */
export async function requestDelayToolInput(
  guestText: string,
  config: LlmClientConfig = readLlmConfig(),
): Promise<unknown> {
  const cleanText = sanitizeGuestText(guestText);
  if (!cleanText) {
    throw new LlmRequestError("Пустое описание задержки.");
  }

  if (config.mode === "fixture") {
    return fixtureAnswer(cleanText);
  }

  let lastError: LlmRequestError | null = null;

  for (let attempt = 1; attempt <= Math.max(1, config.maxAttempts); attempt += 1) {
    try {
      return await requestToolInputOnce(cleanText, config);
    } catch (error) {
      if (!(error instanceof LlmRequestError)) throw error;
      lastError = error;
      console.error(
        `[llm] попытка ${attempt} из ${config.maxAttempts} не удалась: ${error.message}`,
      );
      if (attempt < config.maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      }
    }
  }

  throw lastError ?? new LlmRequestError("Модель не ответила.");
}

/** Одна попытка запроса к модели. */
async function requestToolInputOnce(
  cleanText: string,
  config: LlmClientConfig,
): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${config.baseUrl}/v1/messages`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": config.apiKey,
        "anthropic-version": API_VERSION,
      },
      body: JSON.stringify({
        model: config.model,
        max_tokens: 300,
        temperature: 0,
        system: DELAY_SUGGESTION_SYSTEM_PROMPT,
        tools: [DELAY_SUGGESTION_TOOL],
        tool_choice: { type: "tool", name: DELAY_SUGGESTION_TOOL_NAME },
        messages: [
          {
            role: "user",
            content: `Гость написал о задержке: «${cleanText}».`,
          },
        ],
      }),
      signal: controller.signal,
    });
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    throw new LlmRequestError(
      aborted
        ? "Модель не ответила за отведённое время."
        : "Модель недоступна по сети.",
    );
  } finally {
    clearTimeout(timeout);
  }

  const text = await response.text();

  if (!response.ok) {
    throw new LlmRequestError(
      `Модель ответила статусом ${response.status}.`,
    );
  }

  let payload: MessagesResponse;
  try {
    payload = JSON.parse(text) as MessagesResponse;
  } catch {
    throw new LlmRequestError("Модель вернула ответ не в формате JSON.");
  }

  if (payload.error?.message) {
    throw new LlmRequestError(payload.error.message);
  }

  const blocks = (payload.content ?? []) as ToolUseBlock[];
  const toolUse = blocks.find(
    (block) => block.type === "tool_use" && block.name === DELAY_SUGGESTION_TOOL_NAME,
  );

  if (!toolUse) {
    throw new LlmRequestError(
      `Модель не вернула вариант переноса (блоки: ${blocks
        .map((block) => block.type)
        .join(",") || "нет"}).`,
    );
  }

  return toolUse.input;
}
