import { expect, test } from "@playwright/test";

const password = process.env.DEMO_PASSWORD;

test.skip(
  !password,
  "DEMO_PASSWORD не задан — живые проверки с базой пропущены",
);

async function signIn(page: import("@playwright/test").Page, email: string) {
  await page.goto("/login");
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password!);
  await page.click('button:has-text("Войти")');
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
}

// AC-1: вход под ролью гостя открывает экран блокировки с виджетом брони.
test("AC-1: гость видит свой виджет на экране блокировки", async ({ page }) => {
  await signIn(page, "guest.b@example.com");

  await expect(page).toHaveURL(/\/$/);
  const widget = page.locator('section[aria-label="Бронь"]');
  await expect(widget).toBeVisible();
  await expect(widget.getByRole("heading")).toContainText(/Sunflower/i);
  await expect(widget.getByText("Заезд", { exact: true })).toBeVisible();
  await expect(widget.getByText("Выезд", { exact: true })).toBeVisible();
  await expect(widget.getByRole("progressbar")).toBeVisible();
  // Экран блокировки — виджет без нижней панели: панель есть на внутренних экранах.
  await expect(page.getByRole("navigation")).toHaveCount(0);
  await expect(page.getByText("Нужна помощь?")).toBeVisible();
});

// AC-2: вход под администратором открывает список броней отеля.
test("AC-2: администратор попадает в список броней", async ({ page }) => {
  await signIn(page, "admin@example.com");

  await page.waitForURL(/\/bookings$/, { timeout: 30000 });
  await expect(page.getByRole("heading", { name: "Брони отеля" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Новая бронь" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Изменить" }).first()).toBeVisible();
});

// AC-6: ошибка формы с русскими подсказками, бронь не создаётся.
test("AC-6: форма брони показывает подсказки и не сохраняет", async ({ page }) => {
  await signIn(page, "admin@example.com");
  await page.goto("/bookings/new");

  await page.selectOption("#guest_id", { index: 1 });
  await page.selectOption("#hotel_id", { index: 1 });
  await page.fill("#check_in_at", "2026-12-24T12:00");
  await page.fill("#check_out_at", "2026-12-23T12:00");
  await page.fill("#readiness", "150");
  await page.click('button:has-text("Создать бронь")');

  await expect(page.getByText("Выезд должен быть позже заезда.")).toBeVisible();
  await expect(
    page.getByText("Готовность — целое число от 0 до 100."),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/bookings\/new$/);
});

// AC-8: пустое состояние выводится из ответа базы, а не из мока.
test("AC-8: гость без брони видит пустой виджет", async ({ page }) => {
  await signIn(page, "guest.c@example.com");

  await expect(page.getByRole("heading", { name: "Брони пока нет" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Связаться с отелем" })).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveCount(0);
});

// AC-10: выход удаляет сессию и возвращает на экран входа.
test("AC-10: выход из аккаунта закрывает сессию", async ({ page }) => {
  await signIn(page, "guest.b@example.com");
  await page.goto("/profile");
  await page.click('button:has-text("Выйти")');

  await expect(page).toHaveURL(/\/login\?bye=1$/);
  await expect(page.getByText("Вы вышли из аккаунта.")).toBeVisible();

  await page.goto("/");
  await expect(page).toHaveURL(/\/login/);
});
