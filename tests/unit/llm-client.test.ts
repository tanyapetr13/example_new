import { describe, expect, it } from "vitest";
import {
  FIXTURE_MODE,
  LlmNotConfiguredError,
  readLlmConfig,
  requestDelayToolInput,
} from "@/lib/llm/client";

describe("readLlmConfig", () => {
  it("требует ключ модели в живом режиме", () => {
    expect(() => readLlmConfig({})).toThrow(LlmNotConfiguredError);
  });

  it("в тестовом режиме ключ не нужен", () => {
    const config = readLlmConfig({ LLM_MODE: FIXTURE_MODE });

    expect(config.mode).toBe("fixture");
    expect(config.apiKey).toBe("");
  });

  it("в живом режиме читает модель и лимиты", () => {
    const config = readLlmConfig({
      ANTHROPIC_API_KEY: "test-key",
      ANTHROPIC_MODEL: "test-model",
      LLM_TIMEOUT_MS: "5000",
      LLM_MAX_ATTEMPTS: "3",
    });

    expect(config.mode).toBe("live");
    expect(config.model).toBe("test-model");
    expect(config.timeoutMs).toBe(5000);
    expect(config.maxAttempts).toBe(3);
  });
});

describe("тестовый режим без сети", () => {
  const config = readLlmConfig({ LLM_MODE: FIXTURE_MODE });

  it("отвечает заранее заданным вариантом", async () => {
    const input = await requestDelayToolInput("Рейс задержался на 2 часа", config);

    expect(input).toMatchObject({ option: "under4" });
  });

  it("для неизвестной задержки предлагает «не знаю»", async () => {
    const input = await requestDelayToolInput("Не знаю на сколько задержусь", config);

    expect(input).toMatchObject({ option: "unknown" });
  });

  it("не ходит в сеть и не падает без ключа", async () => {
    const input = await requestDelayToolInput("Опоздали сильно", config);

    expect(input).toMatchObject({ option: expect.any(String) });
  });
});
