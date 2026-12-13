/**
 * Layout, contrast and interaction checks for the services section.
 *
 *   npm run build && npm start
 *   npm run check:layout            # BASE_URL defaults to http://localhost:3000
 */
import { chromium } from "playwright";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const WIDTHS = [320, 360, 375, 430, 768, 1024, 1180, 1280, 1440, 1920];

const results = [];
const assert = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
};

const browser = await chromium.launch();

/* ---------------------------------------------------------------- geometry */
for (const width of WIDTHS) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    reducedMotion: "reduce",
  });
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(150);

  const m = await page.evaluate(() => {
    const box = (el) => {
      const b = el.getBoundingClientRect();
      return { right: b.right, bottom: b.bottom, width: b.width, height: b.height, x: b.x };
    };
    const cards = [...document.querySelectorAll("article")];
    const active = cards.find(
      (c) => c.querySelector('button[aria-controls$="-panel"]')?.getAttribute("aria-expanded") === "true",
    );
    const desktopPanel = active.querySelector('[id$="-panel"]');
    const desktop = getComputedStyle(desktopPanel).display !== "none";
    const panel = desktop ? desktopPanel : active.querySelector('[id$="-panel-mobile"]');
    const rows = [...panel.children];
    const word = panel.querySelector("p.text-ember");
    const header = active.querySelector('button[aria-controls$="-panel-mobile"]');
    const headerWord = header?.querySelector("span[class*='clamp']");
    const plus = header?.querySelector("span[aria-hidden]");

    return {
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      desktop,
      panelClipped: panel.scrollHeight > panel.clientHeight + 1,
      lastRowInside:
        !desktop || box(rows[rows.length - 1]).bottom <= box(panel).bottom + 0.5,
      wordFits: !desktop || word.scrollWidth <= word.clientWidth + 1,
      headerCollision:
        desktop || !headerWord || !plus ? false : box(headerWord).right > box(plus).x,
      collapsed: [...document.querySelectorAll('[id$="-panel-mobile"]')].map((p) => ({
        h: Math.round(p.getBoundingClientRect().height),
        inert: p.hasAttribute("inert"),
      })),
      cardW: Math.round(box(cards[0]).width),
    };
  });

  assert(`[${width}] no horizontal overflow`, m.overflow === 0, `overflow=${m.overflow}`);
  assert(`[${width}] active panel not clipped`, !m.panelClipped);
  assert(`[${width}] last row inside panel`, m.lastRowInside);
  assert(`[${width}] gradient word fits`, m.wordFits);
  assert(`[${width}] mobile header has no collision`, !m.headerCollision);
  const openPanels = m.collapsed.filter((c) => !c.inert);
  assert(
    `[${width}] one mobile panel open, the rest 0px + inert`,
    m.desktop ||
      (openPanels.length === 1 &&
        openPanels[0].h > 0 &&
        m.collapsed.filter((c) => c.inert).length === m.collapsed.length - 1),
    JSON.stringify(m.collapsed),
  );

  /* ------------------------------------------------------------- contrast */
  const contrast = await page.evaluate(() => {
    // Sample the colour through a canvas so oklab()/color-mix() values are
    // resolved to real sRGB bytes instead of being skipped by a regex.
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const cache = new Map();
    const parse = (cssColor) => {
      if (cache.has(cssColor)) return cache.get(cssColor);
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = "#000";
      ctx.fillStyle = cssColor;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      const value = { r, g, b, a: a / 255 };
      cache.set(cssColor, value);
      return value;
    };
    const over = (fg, bg) => ({
      r: fg.r * fg.a + bg.r * (1 - fg.a),
      g: fg.g * fg.a + bg.g * (1 - fg.a),
      b: fg.b * fg.a + bg.b * (1 - fg.a),
      a: 1,
    });
    const lum = (c) => {
      const ch = (v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
      return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
    };
    const ratio = (a, b) => {
      const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
      return (l1 + 0.05) / (l2 + 0.05);
    };
    const bgOf = (el) => {
      let node = el;
      let acc = null;
      while (node && node !== document.documentElement) {
        const bg = parse(getComputedStyle(node).backgroundColor);
        if (bg.a > 0) acc = acc ? over(acc, bg) : bg;
        if (acc && acc.a >= 1) break;
        node = node.parentElement;
      }
      return acc ?? { r: 8, g: 8, b: 8, a: 1 };
    };

    const failures = [];
    let checked = 0;
    for (const el of document.querySelectorAll("body *")) {
      if (el.closest("[inert], [aria-hidden='true']")) continue;
      const text = [...el.childNodes]
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent.trim())
        .join(" ")
        .trim();
      if (!text) continue;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (cs.display === "none" || +cs.opacity === 0 || r.width === 0) continue;
      const fg = parse(cs.color);
      if (fg.a === 0) continue;
      const bg = bgOf(el);
      const size = parseFloat(cs.fontSize);
      const large = size >= 24 || (+cs.fontWeight >= 700 && size >= 18.66);
      const cr = ratio(over(fg, bg), bg);
      checked += 1;
      if (cr < (large ? 3 : 4.5) - 0.05) {
        failures.push(`${text.slice(0, 30)} (${cr.toFixed(2)}:1 @ ${size}px)`);
      }
    }
    return { failures, checked };
  });

  assert(
    `[${width}] WCAG AA text contrast`,
    contrast.failures.length === 0,
    `${contrast.checked} nodes checked; ${contrast.failures.join("; ")}`,
  );
  await page.close();
}

/* ------------------------------------------------------------ interactions */
const desktop = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "reduce",
});
await desktop.goto(BASE_URL, { waitUntil: "networkidle" });

await desktop.locator("article").nth(2).hover();
await desktop.waitForTimeout(700);
const hovered = await desktop.evaluate(() => {
  const cards = [...document.querySelectorAll("article")];
  return cards.map((c) => ({
    expanded:
      c.querySelector('button[aria-controls$="-panel"]')?.getAttribute("aria-expanded") === "true",
    grow: +getComputedStyle(c).flexGrow,
  }));
});
assert(
  "desktop hover expands the hovered card only",
  hovered.filter((c) => c.expanded).length === 1 && hovered[2].expanded && hovered[2].grow > 4,
  JSON.stringify(hovered),
);

const rail = desktop.locator('article button[aria-controls$="-panel"]').nth(1);
await rail.focus();
await desktop.keyboard.press("Enter");
await desktop.waitForTimeout(500);
const focused = await desktop.evaluate(() => ({
  id: document.activeElement?.id,
  role: document.activeElement?.getAttribute("role"),
}));
assert(
  "keyboard: Enter on a rail moves focus to the opened panel",
  Boolean(focused.id?.endsWith("-panel")),
  JSON.stringify(focused),
);

await desktop.keyboard.press("Tab");
const firstLink = await desktop.evaluate(() => ({
  href: document.activeElement?.getAttribute("href") ?? "",
  text: document.activeElement?.textContent?.trim().slice(0, 20) ?? "",
}));
assert(
  "keyboard: Tab lands on the panel's first link",
  firstLink.text.startsWith("Learn more"),
  JSON.stringify(firstLink),
);
await desktop.keyboard.press("Tab");
const secondLink = await desktop.evaluate(() => document.activeElement?.textContent?.trim());
assert("keyboard: second Tab reaches Start a project", secondLink === "Start a project", secondLink);
await desktop.close();

const phone = await browser.newPage({ viewport: { width: 375, height: 812 }, reducedMotion: "reduce" });
await phone.goto(BASE_URL, { waitUntil: "networkidle" });
await phone.locator('button[aria-controls$="-panel-mobile"]').nth(3).click();
await phone.waitForTimeout(600);
const accordion = await phone.evaluate(() => {
  const btns = [...document.querySelectorAll('button[aria-controls$="-panel-mobile"]')];
  return btns.map((b) => {
    const panel = document.getElementById(b.getAttribute("aria-controls"));
    return { expanded: b.getAttribute("aria-expanded"), inert: panel.hasAttribute("inert") };
  });
});
assert(
  "phone: tapping a header opens exactly one panel",
  accordion.filter((a) => a.expanded === "true").length === 1 &&
    accordion[3].expanded === "true" &&
    !accordion[3].inert,
  JSON.stringify(accordion),
);
await phone.close();

/* ------------------------------------------------------------------ report */
await browser.close();

const failed = results.filter((r) => !r.ok);
const groups = [...new Set(results.map((r) => r.name.split("]")[0] + "]"))];

for (const group of groups) {
  for (const r of results.filter((x) => x.name.startsWith(group))) {
    console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.ok || !r.detail ? "" : ` — ${r.detail}`}`);
  }
}

console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length === 0 ? 0 : 1);
