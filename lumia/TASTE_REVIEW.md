# Taste review: Lumia tile UI

Agent 3, 2026-12-23. **Verdict: build it, with the amendments below.** They override DESIGN.md, VOICE.md and UX_SPEC.md where they differ. BUILD_BRIEF.md and the ORCHESTRATOR decisions still win.

**Evidence.** Throwaway mock with real Selawik 1.01 and the app's icons, headless Chromium, 320 x 568, 390 x 844, 1440 x 900. Screens: Today (ok, warn, danger) and Fluid. English everywhere; Cebuano danger at 320 and 390. No horizontal scroll or clipped tile in the mock. Contrast uses the maths in `contrast.mjs`.
**Not checked:** 768px, Tagalog, 200% text, landscape, real phones, motion, sheets, real users.

| Question | Finding |
|---|---|
| Reads as an old Lumia? | Yes, at once: black page, thin lowercase title, flat mixed tiles, name bottom-left |
| Bright, distinct accents? | **No.** Lime, pink and olive went muddy when darkened. Fixed in 1 |
| Varied, aligned grid? | Yes. Wide and medium tiles fill every row |
| Warning beats the tiles? | Status card: yes. Tile strip: **no**, it looked like a gap splitting the tile. Fixed in 5 |
| Generic dark dashboard? | No. No cards, glow, gradients or rounded boxes |
| Readable for elderly users? | Mostly. 15px text on coloured tiles is too small. Fixed in 6 |

## Colour

1. **MUST. Replace the section colours.** Even darkening dulled them; these keep more colour at the same contrast.

| Token | Old | New | White text | On black |
|---|---|---|---|---|
| `--sec-fluid` | `#157EB2` | `#007AC2` | 4.60 | 4.56 |
| `--sec-weight` | `#6B7F00` | `#4B8512` (WP Green, darkened) | 4.50 | 4.66 |
| `--sec-meds` | `#AA00FF` | unchanged | 5.06 | 4.15 |
| `--sec-diet` | `#0050EF` | unchanged | 6.19 | 3.39 |
| `--sec-dialysis` | `#B35499` | `#C838A0` | 4.64 | 4.53 |
| `--sec-settings` | `#657D5D` | `#5F6F7F` (WP Steel, darkened) | 5.16 | 4.07 |

   Closest touching pair is fluid and weight: 5.9 in simulated tritan vision (project floor 5; the old worst was 6.0). Do not swap the weight and diet colours: weight and meds then fall to 1.7 in protan vision. Put these values in `lumia/contrast.mjs` and rerun it.
2. **MUST. Green never means "safe".** It is only the Weight colour. Ok states stay white with a check, so a green Weight tile beside a red card carries no message.
3. **MUST. Delete `--sec-calendar`.** Dialysis days and the next-dialysis card use `--sec-dialysis`. Teal on the pink Dialysis page breaks "colour means where you are", and teal against the old fluid blue measured 2.0 in tritan vision. The calendar cell shapes stay.
4. **MUST. Current Today tab:** `#000000` fill, 4px white top bar, white label. With the default accent it was the same blue as the Fluid tab. Other tabs keep their section fill.

## Tiles

5. **MUST. The tile warning is an inset box, not a full-width band.** Inside the tile padding: black fill, 3px `--danger` outline, padding 10px, 8px gap above and below. Keep the 24px `alert` icon and full text at `--t-md` 600 in `--danger`. The section colour must show on all four sides.
6. **MUST. Second lines on tiles and the mL on `.drink` use `--t-sm` (17px), weight 400.** `--t-xs` is not allowed on a section colour. Longest tested line (Cebuano, 320px) fits because the tile grows.
7. **MUST. The Dialysis tile uses the `activity` icon**, the same as its tab, not `calendar`. One section, one icon. The month calendar card keeps no icon.
8. **MUST. Large text falls back to one column.** `@media (max-width: 17.5em)`: `.tiles` one column, `.tile--wide` spans 1. Normal text at 320px stays two columns. This settles DESIGN (always two) against UX_SPEC 3.4.
9. **MUST. Tile accessible name.** No `aria-label`. Put the full key (`fluid.title`, `weight.entryTitle`, `diet.cardTitle`) in a `.sr-only` span and set `aria-hidden="true"` on the visible short name. Values and warnings are read from the visible text. This meets both VOICE 2 and UX_SPEC 3.2. Meds, Dialysis and Settings use the visible name.

## Status card and meters

10. **MUST. Meters: 26px high, 3px white outline, 3px black inner gap, then the fill.** `.dbar`: 22px, same build. Without the gap, a full danger meter looked like an empty white text box.
11. **MUST. `alert-octagon` is used only by the danger status card.** Other warnings use `alert`. This replaces the UX_SPEC Von Restorff check "nothing else uses its hue or icon", which the tile warnings cannot meet. New check: nothing else is a filled `--danger-fill` or `--warn` area larger than the status card.
12. **MUST. The calibration button shows `scale.calibrate` as visible text**, 56px high, full width below the note. DESIGN's banner rule and today's icon-only button disagree.

## Type

13. **MUST. Number alignment.** Selawik 300 and 350 have no tabular figures; 400 and 600 do. Use 400 for values in rows and lists. Single large numbers stay 350.
14. **MUST. Tab labels below 360px stay weight 400 when current.** At 13px semibold, "Timbang" measured 53px in a 53px tab. The fill and white bar already show the state.
15. **NICE.** Selawik lacks `−` (U+2212) and `₱`. Neither is in the UI strings today (one `−` in a store.js comment). Use a hyphen for negatives.

## Contradictions settled

16. **MUST. Headings.** The page title is the only `h1`; the header name becomes a `p`. Sections are `h2`, including the Meds time groups (now `h3`). This replaces "view title `h2`" in UX_SPEC 3.3. Never leave a screen without an `h1`.
17. **MUST. Page titles are always white.** UX_SPEC's "one colour on tile, page title and nav" applies to the tile, tab, buttons and charts only.
18. **MUST. Ticks.** Checklist: the whole row is one `button` with `aria-pressed`. Medicines: the tick is its own 56px `button` with `aria-pressed`, named by the medicine; edit is a separate 56px button. The medicine row itself is not a target. Do not use `role="checkbox"`.
19. **MUST. Focus ring on white.** Inside a toast the ring is `#000000`, offset -3px; a white ring there is invisible. Everywhere else DESIGN's white ring with a 3px gap satisfies UX_SPEC 3.1. Add `scroll-padding` for the header and app bar.
20. **MUST. Short screens.** `@media (max-height: 480px)`: `.app-header` is `position: static`. DESIGN omitted this UX_SPEC 3.4 rule.
21. **MUST. Offline banner.** Move `#offline` out of `#main`, directly above it, so a render cannot delete it (UX_SPEC D7). It may sit above the status card; no other banner may.
22. **MUST. Scope.** ORCHESTRATOR wins over UX_SPEC 5: unsaved Settings fields (D3), delete confirm or undo, and closing sheets on Back are out. Low-BP advice (icon, persistent), 18px body text and the install banners are in.
23. **MUST. Accent inheritance.** `--brand: var(--accent)` on `:root` resolves there and will not follow a section. Redeclare `--brand`, `--brand-dark`, `--cta`, `--cta-dark` and `--brand-tint-2` in the same rule that sets `--accent`, or use `var(--accent)` directly.
24. **MUST. High-contrast mode.** `@media (forced-colors: active)`: 1px solid border on tiles and the status card; `forced-color-adjust: none` on meter fills, chart bars and the current tab. DESIGN omitted UX_SPEC 3.6.

## Keep as designed

- Tile order, sizes and gutters; the Settings tile; no small tiles.
- The danger card. At 320 x 568 the badge, number, label, limit and message all clear the app bar.
- The quiet title for warn and danger, and labels always shown on the app bar.
