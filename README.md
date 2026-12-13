# Nexlevr — services section rebuild

A production-quality rebuild of the **“Four practices. One studio.”** services section from
[nexlevr.app](https://www.nexlevr.app), built with Next.js, TypeScript and Tailwind CSS v4.

The original section is a single interactive element that does a lot of work: on desktop it is a
horizontal accordion of four practise cards with ghosted vertical labels, and on phones it becomes a
stacked accordion. This rebuild reproduces that behaviour and the studio’s visual language — ember
gradient type, serif italic accents, generous radii and a single red glow — while keeping the markup
semantic and responsive down to 320 px.

![Desktop](screenshots/desktop-1440.png)

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build && npm start
npm run check:layout   # 75 layout / contrast / interaction assertions (needs the server running)
npm run screenshots    # writes ./screenshots
```

## What was rebuilt

| Piece | Source | Rebuild |
| --- | --- | --- |
| Section intro | eyebrow rule + `clamp()` display heading, serif italic gradient line | same scale ramp, with the rule drawing in and the heading rising on load |
| Desktop cards | horizontal accordion, `flex-grow` 4.4 vs 1, 700 ms expo easing | same, driven by hover-intent, click and keyboard |
| Desktop rail | vertical `writing-mode` label, ordinal, dot | same, plus a real `<button>` and a focus ring |
| Phone cards | stacked accordion, `+` rotating into `×`, grid-row height animation | same, restricted to one open panel at a time |
| Type & colour | Satoshi, Instrument Serif, Geist Mono, `#080808`, `#110d0d`, `#d23434` | Space Grotesk, Instrument Serif, Geist Mono, same palette |
| Gradient text | `linear-gradient(100deg, #ffd59e → #ffa36b → #ff5a4e → #d23434)` | identical, as a `text-ember` utility |

Content (four practices, headlines, copy, capabilities, links) is the live copy, kept in
`src/lib/practices.ts` as typed data. Links point at the real pages on nexlevr.app.

## Responsive behaviour

| Width | Layout |
| --- | --- |
| 320–1023 | Stacked accordion; header row is `ordinal · word · +`, panel expands beneath |
| 1024–1919 | Horizontal accordion; card height `clamp(540px, 42vw, 620px)`, detail panel `clamp(500px, 52vw, 760px)` |
| 1920+ | Same, capped by the 1400 px content column; type stops growing at 88 px / 136 px |

Everything scales with `clamp()` rather than breakpoint jumps, so the type never sits in a dead
zone between phone and desktop. At 320 px the card header, chips and both calls to action still fit
on one row each without truncation.

## Interaction notes

- **Hover intent (90 ms).** Sweeping the pointer across the row doesn’t fire four animations; the
  card only takes over once the cursor settles, and a pending hover is cancelled by a click.
- **Desktop click / keyboard.** Each collapsed rail is a real button. Pressing <kbd>Enter</kbd> opens
  the card and moves focus into the panel, so <kbd>Tab</kbd> continues through its links instead of
  dropping to `<body>`.
- **Phone.** One panel open at a time; tapping the open header closes it.
- **Motion.** Entrance animations and transitions are switched off under
  `prefers-reduced-motion: reduce`.

## Accessibility

- Disclosure semantics: `aria-expanded` + `aria-controls` on every toggle, panels are `inert` when
  closed so their links leave the tab order (desktop and phone alike).
- Off-screen desktop panels are `aria-hidden`, so assistive tech only sees the open card.
- Desktop and phone are separate subtrees (only one is displayed at a time), so no link is ever
  focusable twice.
- The open card's rail is `inert` — it has been replaced by the panel, and activating it would
  focus nothing. Focus is handed to the panel instead of being dropped on `<body>`.
- All text passes WCAG AA contrast (4.5:1 body, 3:1 large) at every tested width — verified, not
  eyeballed. Small ember labels use `#ff5a4e` rather than `#d23434` for this reason.
- Visible `focus-visible` rings on rails and headers; touch targets are ≥ 36 px.

## Verification

`npm run check:layout` drives Chromium at 320, 360, 375, 430, 768, 1024, 1180, 1280, 1440 and
1920 px and asserts:

- no horizontal document overflow;
- the open panel’s content is not clipped and its last row stays inside the card;
- the gradient display word fits its panel;
- the phone header word never collides with the `+` control;
- exactly one mobile panel is open and the rest are `0px` + `inert`;
- computed contrast for every visible text node;
- hover expands only the hovered card, and keyboard focus/`Tab` order works.

Result: **75/75 passed.**

## Deliberate deviations

- **Satoshi → Space Grotesk.** Satoshi is licensed and not on Google Fonts; Space Grotesk is the
  studio’s other display face and keeps the geometric feel. Loaded through `next/font` (self-hosted,
  no layout shift).
- **One open panel at a time on phone.** The original can expand several at once, which makes the
  page very long.
- **A short “Hover a practice to open it.” hint** on desktop, because hover-to-expand is otherwise
  invisible.
- **No `zoom: 1.1`.** The live site applies it globally; this rebuild leaves browser zoom alone.

## Structure

```
src/app/layout.tsx              fonts, metadata, dark page shell
src/app/page.tsx                renders the section
src/app/globals.css             Tailwind theme tokens, ember gradient, reveal keyframes
src/components/services-section.tsx   section heading + ambient background
src/components/practice-cards.tsx     accordion state, desktop rail, phone disclosure
src/components/icons.tsx        arrow + plus
src/lib/practices.ts            typed content
src/lib/cn.ts                   class-name helper
scripts/layout-check.mjs        responsive / contrast / keyboard checks
scripts/screenshots.mjs         reference screenshots
```
