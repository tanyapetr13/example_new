import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * Конфигурация живого прогона тест-набора LLM-функции.
 *
 * Отдельная от обычной: эти тесты ходят в модель и требуют ключа, поэтому
 * запускаются явно — `npm run test:llm`.
 */
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    include: ["tests/llm-evals/**/*.test.ts"],
    environment: "node",
    testTimeout: 120000,
    hookTimeout: 120000,
  },
});
