import { chromium } from "@playwright/test";
import fs from "node:fs";

const OUT = process.env.DEMO_OUT ?? "C:/Users/Public/opencode-temp/demo";
fs.mkdirSync(OUT, { recursive: true });

const BASE = process.env.DEMO_BASE_URL ?? "http://127.0.0.1:3000";
const PASSWORD = process.env.DEMO_PASSWORD;

if (!PASSWORD) {
  throw new Error("Задайте DEMO_PASSWORD — пароль тестового пользователя.");
}

const browser = await chromium.launch({
  args: ["--autoplay-policy=no-user-gesture-required"],
});
const context = await browser.newContext({
  viewport: { width: 1280, height: 860 },
  recordVideo: { dir: OUT, size: { width: 1280, height: 860 } },
  permissions: ["microphone"],
});
const page = await context.newPage();

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (name) => {
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log("shot:", name);
};

async function signIn(email) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', PASSWORD);
  await page.click('button:has-text("Войти")');
  await page.waitForURL(`${BASE}/`, { timeout: 60000 });
  await wait(2500);
}

async function signOut() {
  await page.click('button:has-text("Выйти")');
  await page.waitForURL(/login/, { timeout: 60000 });
  await wait(1500);
}

async function setField(name, value) {
  const el = page.locator(`[name="${name}"]`);
  await el.fill(value);
}

async function selectOption(name, label) {
  await page.selectOption(`select[name="${name}"]`, { label });
}

console.log("1. вход администратором");
await signIn("admin@example.com");
await shot("01-admin-list");

console.log("2. новая бронь — ошибка формы (выезд раньше заезда, готовность 150)");
await page.goto(`${BASE}/bookings/new`, { waitUntil: "networkidle" });
await wait(1500);
await selectOption("guest_id", "guest.b");
await selectOption("hotel_id", "отель Sunflower");
await setField("check_in_at", "2026-12-28T12:00");
await setField("check_out_at", "2026-12-25T12:00");
await setField("readiness", "150");
await page.click('button:has-text("Создать бронь")');
await wait(3000);
await shot("02-form-errors");

console.log("3. новая бронь — успешное создание");
await setField("check_in_at", "2026-12-29T12:00");
await setField("check_out_at", "2026-12-31T12:00");
await setField("readiness", "70");
await page.click('button:has-text("Создать бронь")');
await page.waitForURL(`${BASE}/`, { timeout: 60000 });
await wait(2500);
await shot("03-admin-created");

console.log("4. редактирование брони");
const editHref = await page
  .locator('a:has-text("Изменить")')
  .last()
  .getAttribute("href");
await page.goto(`${BASE}${editHref}`, { waitUntil: "networkidle" });
await wait(1500);
await setField("readiness", "95");
await page.click('button:has-text("Сохранить изменения")');
await page.waitForURL(`${BASE}/`, { timeout: 60000 });
await wait(2500);
await shot("04-admin-edited");

console.log("5. удаление брони");
await page.goto(`${BASE}${editHref}`, { waitUntil: "networkidle" });
await wait(1500);
await page.click('button:has-text("Удалить")');
await page.waitForURL(`${BASE}/`, { timeout: 60000 });
await wait(2500);
await shot("05-admin-deleted");

console.log("6. выход из аккаунта администратора");
await signOut();
await shot("06-signed-out");

console.log("7. вход гостем");
await signIn("guest.a@example.com");
await shot("07-guest-booking");

console.log("8. перенос заезда гостем");
await page.goto(`${BASE}/transfer`, { waitUntil: "networkidle" });
await wait(1500);
await page.locator('label:has(input[name="delay"][value="over4"])').click();
await page.click('button:has-text("Отправить")');
await page.waitForURL(/transfer\?state=success/, { timeout: 60000 });
await wait(2500);
await shot("08-guest-transfer-success");

console.log("9. гость без брони — пустое состояние");
await signOut();
await signIn("guest.c@example.com");
await shot("09-guest-empty");

console.log("10. серверная ошибка: админ удаляет бронь, гость шлёт перенос");
await signOut();
await signIn("guest.a@example.com");
await page.goto(`${BASE}/transfer`, { waitUntil: "networkidle" });
await wait(2000);
const guestBookingId = await page
  .locator('input[name="booking_id"]')
  .getAttribute("value");

// второй контекст: администратор удаляет бронь гостя
const adminContext = await browser.newContext({ viewport: { width: 1280, height: 860 } });
const adminPage = await adminContext.newPage();
await adminPage.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await adminPage.fill('input[name="email"]', "admin@example.com");
await adminPage.fill('input[name="password"]', PASSWORD);
await adminPage.click('button:has-text("Войти")');
await adminPage.waitForURL(`${BASE}/`, { timeout: 60000 });
await wait(2000);
await adminPage.goto(`${BASE}/bookings/${guestBookingId}/edit`, { waitUntil: "networkidle" });
await wait(2000);
await adminPage.click('button:has-text("Удалить")');
await adminPage.waitForURL(`${BASE}/`, { timeout: 60000 });
await wait(2000);
await adminContext.close();

// гость отправляет перенос по уже удалённой бронье
await page.locator('label:has(input[name="delay"][value="under4"])').click();
await page.click('button:has-text("Отправить")');
await wait(5000);
await shot("10-server-error");

console.log("11. гость после ошибки — главный экран");
await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
await wait(2000);
await shot("11-guest-empty-after-delete");

await context.close();
await browser.close();
console.log("ГОТОВО");
