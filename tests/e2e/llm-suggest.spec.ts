import { expect, test } from "@playwright/test";

/**
 * LLM-функция в живом приложении: гость описывает задержку словами и
 * получает подсказку варианта переноса. Тест требует ключа модели в
 * окружении сервера — без него проверяется запасной путь.
 */

const hasModel = Boolean(process.env.LLM_E2E_ENABLED);

test("маршрут подсказки отвечает JSON с вариантом переноса", async ({
  request,
}) => {
  const response = await request.post("/api/llm/suggest-delay", {
    data: { text: "Рейс задержился на 2 часа" },
  });

  expect(response.ok()).toBeTruthy();

  const payload = (await response.json()) as {
    ok?: boolean;
    option?: string;
    optionLabel?: string;
    reason?: string;
    source?: string;
  };

  expect(payload.ok).toBe(true);
  expect(["under4", "over4", "unknown"]).toContain(payload.option);
  expect(payload.optionLabel).toBeTruthy();
  expect(payload.reason).toBeTruthy();
  expect(["model", "fallback"]).toContain(payload.source);
});

test("пустой текст не ломает маршрут", async ({ request }) => {
  const response = await request.post("/api/llm/suggest-delay", {
    data: { text: "" },
  });

  expect(response.ok()).toBe(true);

  const payload = (await response.json()) as { option?: string };
  expect(payload.option).toBe("unknown");
});

test.skip(!hasModel, "LLM_E2E_ENABLED не задан — живой ответ модели не проверяем");

test("гость получает подсказку по своей задержке", async ({ page }) => {
  test.setTimeout(90000);

  const password = process.env.DEMO_PASSWORD;
  test.skip(!password, "DEMO_PASSWORD не задан");

  await page.goto("/login");
  await page.fill('input[name="email"]', "guest.b@example.com");
  await page.fill('input[name="password"]', password!);
  await page.click('button:has-text("Войти")');
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));

  await page.goto("/transfer");
  await page.fill("#delay-text", "Рейс задержился на 2 часа");
  await page.click('button:has-text("Подсказать")');

  const hint = page.locator('[aria-live="polite"]');
  await expect(hint).toBeVisible({ timeout: 60000 });
  await expect(hint).toContainText(/4х часов|не знаю/i);
});
