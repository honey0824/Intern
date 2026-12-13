/**
 * Captures reference screenshots into ./screenshots.
 *
 *   npm run build && npm start
 *   npm run screenshots
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const DIR = "screenshots";
mkdirSync(DIR, { recursive: true });

const browser = await chromium.launch();
const shots = [
  { name: "phone-320", width: 320, height: 720 },
  { name: "phone-375", width: 375, height: 812 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "wide-1920", width: 1920, height: 1080 },
];

for (const shot of shots) {
  const page = await browser.newPage({
    viewport: { width: shot.width, height: shot.height },
    reducedMotion: "reduce",
  });
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${DIR}/${shot.name}.png`, fullPage: true });

  if (shot.width >= 1024) {
    await page.locator("article").nth(2).hover();
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${DIR}/${shot.name}-hover-Amplify.png`, fullPage: true });
  } else {
    await page.locator('button[aria-controls$="-panel-mobile"]').nth(2).click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${DIR}/${shot.name}-open-Amplify.png`, fullPage: true });
  }
  await page.close();
}

await browser.close();
console.log(`Saved ${shots.length * 2} screenshots to ./${DIR}`);
