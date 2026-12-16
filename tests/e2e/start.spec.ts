import { test, expect } from "@playwright/test";

test("без входа приложение ведёт на экран входа", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole("heading", { name: "Вход" })).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Пароль")).toBeVisible();
});

test("серверный маршрут доступен без ключей", async ({ page }) => {
  await page.goto("/api/health");
  await expect(page.locator("body")).toContainText('"ok":true');
});
