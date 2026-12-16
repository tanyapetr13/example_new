import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const password = process.env.DEMO_PASSWORD;

if (!password) {
  throw new Error("Задайте DEMO_PASSWORD — пароль тестового пользователя.");
}

// Базовый размер — 390 × 844, как в макетах; 1440 × 900 — проверка десктопа.
const widths = [390, 1440];
const heights = { 390: 844, 1440: 900 };

const shots = [
  { name: "booking", path: "/bookings", login: "admin@example.com", width: 1440 },
  { name: "booking", path: "/bookings", login: "admin@example.com", width: 390 },
  { name: "booking-guest", path: "/", login: "guest.b@example.com", width: 1440 },
  { name: "booking-guest", path: "/", login: "guest.b@example.com", width: 390 },
  { name: "booking-empty", path: "/", login: "guest.c@example.com", width: 1440 },
  { name: "booking-empty", path: "/", login: "guest.c@example.com", width: 390 },
  { name: "help", path: "/help", login: "guest.b@example.com", width: 1440 },
  { name: "help", path: "/help", login: "guest.b@example.com", width: 390 },
  { name: "transfer", path: "/transfer", login: "guest.b@example.com", width: 1440 },
  { name: "transfer", path: "/transfer", login: "guest.b@example.com", width: 390 },
  {
    name: "transfer-success",
    path: "/transfer?state=success",
    login: "guest.b@example.com",
    width: 390,
    needsDelay: true,
  },
  { name: "profile", path: "/profile", login: "guest.b@example.com", width: 390 },
  { name: "login", path: "/login", login: "", width: 390 },
  { name: "booking-new", path: "/bookings/new", login: "admin@example.com", width: 1440 },
  { name: "booking-new", path: "/bookings/new", login: "admin@example.com", width: 390 },
];

await mkdir("docs/screens", { recursive: true });
const browser = await chromium.launch();
let count = 0;
let problems = 0;

async function signIn(page, email) {
  await page.goto(`${base}/login`, { waitUntil: "domcontentloaded" });
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button:has-text("Войти")');
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), {
    timeout: 60000,
  });
}

for (const shot of shots) {
  const width = shot.width;
  const page = await browser.newPage({
    viewport: { width, height: heights[width] },
    deviceScaleFactor: 1,
  });
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  if (shot.login) {
    await signIn(page, shot.login);
  }

  const response = await page.goto(base + shot.path, {
    waitUntil: "domcontentloaded",
  });
  await page.locator("h1").waitFor();

  if (!response || response.status() !== 200) {
    console.error(`HTTP ${response?.status()} ${shot.path} ${width}px`);
    problems += 1;
  }
  if (pageErrors.length > 0) {
    console.error(`JS error ${shot.path} ${width}px: ${pageErrors.join("; ")}`);
    problems += 1;
  }
  if (shot.needsDelay) {
    const hasSuccess = await page
      .locator('section[aria-live="polite"]')
      .count();
    if (!hasSuccess) {
      console.error(
        `${shot.path}: у гостя нет варианта переноса — кадр покажет форму`,
      );
      problems += 1;
    }
  }

  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );
  if (overflow) {
    console.error(`Горизонтальный скролл: ${shot.path} ${width}px`);
    problems += 1;
  }

  const file = `docs/screens/${shot.name}-${width}.png`;
  await page.screenshot({ path: file, fullPage: true, animations: "disabled" });
  count += 1;
  await page.close();
}

await browser.close();
console.log(`Скриншотов: ${count}, проблем: ${problems}`);
if (problems > 0) process.exitCode = 1;
