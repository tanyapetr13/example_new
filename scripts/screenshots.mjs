import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const widths = [375, 768, 1440];
const heights = { 375: 812, 768: 1024, 1440: 900 };

const screens = [
  {
    name: "booking",
    allWidths: true,
    states: [
      ["success", "/"],
      ["loading", "/?state=loading"],
      ["empty", "/?state=empty"],
      ["error", "/?state=error"],
    ],
  },
  {
    name: "help",
    allWidths: false,
    states: [
      ["success", "/help"],
      ["loading", "/help?state=loading"],
      ["empty", "/help?state=empty"],
      ["error", "/help?state=error"],
    ],
  },
  {
    name: "transfer",
    allWidths: false,
    states: [
      ["idle", "/transfer"],
      ["error", "/transfer?state=error"],
      ["success", "/transfer?state=success&delay=under4"],
    ],
  },
];

await mkdir("docs/screens", { recursive: true });
const browser = await chromium.launch();
let count = 0;
let problems = 0;

for (const screen of screens) {
  for (const [state, path] of screen.states) {
    for (const width of widths) {
      if (!screen.allWidths && width !== 375 && state !== "success") continue;

      const page = await browser.newPage({
        viewport: { width, height: heights[width] },
        deviceScaleFactor: 1,
      });
      const pageErrors = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));

      const response = await page.goto(base + path, {
        waitUntil: "domcontentloaded",
      });
      await page.locator("h1").waitFor();

      if (!response || response.status() !== 200) {
        console.error(`HTTP ${response?.status()} ${path} ${width}px`);
        problems += 1;
      }
      if (pageErrors.length > 0) {
        console.error(`JS error ${path} ${width}px: ${pageErrors.join("; ")}`);
        problems += 1;
      }

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
      );
      if (overflow) {
        console.error(`Горизонтальный скролл: ${path} ${width}px`);
        problems += 1;
      }

      const file = `docs/screens/${screen.name}-${state}-${width}.png`;
      await page.screenshot({ path: file, fullPage: true, animations: "disabled" });
      count += 1;
      await page.close();
    }
  }
}

await browser.close();
console.log(`Скриншотов: ${count}, проблем: ${problems}`);
if (problems > 0) process.exitCode = 1;
