import { test, expect } from "@playwright/test";

test("главный экран показывает бронь и переключает состояние", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Бронь" })).toBeVisible();
  await expect(page.getByText("отель Sunflower")).toBeVisible();

  await page.goto("/?state=error");
  await expect(
    page.getByRole("heading", { name: "Не удалось загрузить бронь" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Повторить" })).toBeVisible();
});

test("серверный маршрут доступен без ключей", async ({ page }) => {
  await page.goto("/api/health");
  await expect(page.locator("body")).toContainText('"ok":true');
});
