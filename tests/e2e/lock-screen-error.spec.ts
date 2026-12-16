import { expect, test } from "@playwright/test";

const password = process.env.DEMO_PASSWORD;

test.skip(
  !password,
  "DEMO_PASSWORD не задан — живые проверки с базой пропущены",
);

// Регрессия бага «/?state=error показывает виджет вместо ошибки».
test("AC-ошибка: /?state=error показывает ошибку загрузки брони", async ({
  page,
}) => {
  await page.goto("/login");
  await page.fill('input[name="email"]', "guest.b@example.com");
  await page.fill('input[name="password"]', password!);
  await page.click('button:has-text("Войти")');
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));

  await page.goto("/?state=error");

  await expect(
    page.getByRole("heading", { name: "Не удалось загрузить бронь" }),
  ).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveCount(0);
  await expect(page.getByText("Наводим порядок в номере")).toHaveCount(0);
});
