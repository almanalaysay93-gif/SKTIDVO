# Gate 10: performance and accessibility

## Round 2: 2026-12-24. Verdict: PASS (0 block, 0 major, 5 new minor)
Independent re-check by Agent 10 (claude-opus-5-6), on the uncommitted working tree served directly. Synthetic data. All non-local requests were blocked; the only host the app tried was accounts.google.com. No app code edited.
Tools: Playwright 1.64.1 (Chromium, WebKit, Firefox), axe-core. Scripts: `/tmp/lumia-gate10b/tools/`. Screenshots: `/tmp/lumia-gate10b/`.

### Status of round 1 findings
| ID | Status | Measured |
|---|---|---|
| A1 | **Fixed** | Chromium. Light: not done is white with a 3px black border and no tick; done adds a black tick. Dark: not done is black with a white border; done is white with a black tick. Same for medicines, checklist and form checkbox. Selected language (Settings and welcome) and schedule are filled and bold; the others are outlined |
| a2 | **Fixed** | Today while current: rest white on black, pressed black on white (21:1), pressed and focused has a black ring. Normal mode in 3 engines; forced colors in Chromium light and dark. Fluid and Meds behave as before |
| a3 | **Fixed** | 864 header measurements: 3 engines, 320/360/390, normal and WCAG 1.4.12 spacing, 3 languages, 7 screens and 9 backup states. No sideways scroll; gear 56 x 56 with its right edge at 320/356/386; no label cut or overlapping. The three engines agree. Side effect: a7 |
| a4 | **Fixed** | Light and dark: calendar marks (plain, dialysis and today cells), legend mark, chart dots and status meter fill are all black on white or white on black |

### New findings, all minor
| ID | Where | Finding | Fix (CSS below) |
|---|---|---|---|
| a5 | css/components.css:268 | Light forced colors: the keyboard focus ring is white on white (1:1) on the selected language or schedule button and on form checkboxes. Other controls are fine. WCAG 2.4.7 | `outline-color: CanvasText`. Tested |
| a6 | css/components.css:266 | Forced colors, light and dark: today and dialysis days have the same thin box, so today can read as a dialysis day. The pink "Dialysis day" key matches nothing. "Next dialysis" is correct in text on the same screen. Main marks no dialysis days in this mode. WCAG 1.4.1 | Keep the calendar's own colours. Tested |
| a7 | css/layout.css:14-17 | 320px: the title splits ("SKTIDV / O") in 10 of 27 language and backup-state pairs, including consent and error. With text spacing it can take up to 4 lines, and it also splits at 360. Not at 360 or 390 with normal spacing. Nothing is lost | Smaller title and gaps below 360px. Tested at 320, normal spacing: one line in all 27 |
| a8 | css/components.css:204 | Builder leftover, confirmed. Light forced colors: the white cap on over-limit bars vanishes (1:1). Bar colour, limit line, "over" with its icon and the fluid tile text remain | `fill: CanvasText`. Tested |
| a9 | css/components.css:207, 212 | Builder leftover, confirmed. Light forced colors: the dashed limit and dry-weight lines are #BFBFBF on white, 1.84:1 (3:1 needed). Values are in the legend. WCAG 1.4.11 | `CanvasText`. Tested |

a5, a6, a8 and a9 need a high-contrast theme, which few phones use, and the clinical facts stay available as text. That is why they are minor.

```css
/* components.css, at the end of the forced-colors block */
.cal__cell--sched, .cal__cell--today { forced-color-adjust: none; }
.cal__cell:is(.cal__cell--sched, .cal__cell--today) .cal__dot { background: currentColor; }
.bar__cap { fill: CanvasText; }
.spark__dry { stroke: CanvasText; }
.chart-legend .key--line { border-color: CanvasText; }
.seg button:focus-visible, .check input:focus-visible { outline-color: CanvasText; }

/* layout.css */
@media (max-width: 359px) {
  .app-header__row { gap: var(--s-1); }
  .app-header__title { font-size: var(--t-xs); }
  .app-header__sync { padding-inline: var(--s-1); gap: var(--s-1); }
}
```

**E9, pre-existing, somewhat worse:** when the daily sync limit is reached, the header shows the full sentence (`sync.quotaReached`, js/views/sync.js:31) and stays fixed on screen. Bisaya header height: 276px at 320 (main 241), 150px at 390 (main 134). At 320 x 568 it covers about half the screen. Fix: a short header label; keep the sentence in Settings.

### Other checks
| Check | Result |
|---|---|
| Normal rendering, 7 screens at 320, 390, 1280 | No sideways scroll in ok, danger and empty data. Danger screenshots reviewed: no regression seen |
| axe-core, 68 states (7 screens x 3 widths x 3 data sets, 4 sheets, welcome) | 0 violations. Control: removing the gear's label was detected |
| `keepField()`, 3 engines | Focus kept on every key while the page re-rendered after each one (5 fields). 62.5, 1500, 2.5, name and phone saved exactly. Caret position kept |
| Stored value changes during typing | Allowance 1000, "1" typed, store changes to 800: field shows 800, later keys go nowhere, Save keeps 800. Focus moves to the page. An unrelated change does not interrupt typing |
| Performance, 4x CPU, 7 tab changes and one sheet | No layout shift, no long task, 239 frames, median 16.7 ms, worst 16.8 ms |
| `node tests/run-all.mjs` | 287/287 |
| `node lumia/contrast.mjs css/tokens.css` | 64/64 |

### Not checked in round 2
Lighthouse; real phones, screen readers and Windows high contrast (Chromium emulation only). Light forced colors in Firefox and WebKit: Firefox emulated only a dark palette, and WebKit does not replace colours. Real signed-in sync: header states were painted directly and store changes were simulated. The a5 to a9 fixes were tested by injection only.

---

# Round 1 (history; A1 to a4 are fixed, see above)

Agent 10, 2026-12-24, round 1. Uncommitted feat/lumia-tiles against main 42d03b4. **Verdict: PASS** (0 block, 1 major, 3 minor; 8 pre-existing).
Synthetic data. All external hosts blocked. No app code edited. The tested copy matched the working tree at the end (shasum).
Tools: Lighthouse 13.9.1, axe-core 4.14.1, Chromium 156 headless, Apple M6. Agent 8 ran at the same time. Scripts: `/tmp/lumia-gate10/tools/`. Screenshots: `/tmp/lumia-gate10/shots/`.

**All timings are lab data. They do not certify field Web Vitals, above all INP.** Main's Google Fonts request was blocked, which flatters main.

## Lighthouse, mobile (slow 4G, 4x CPU)
Two runs each. LCP in ms, `run 1 / run 2`. HTTP/2 is the reference on the assumption that GitHub Pages serves it; the live site was not contacted.

| Setup | Page | main LCP | branch LCP | Budget 2500, worst run |
|---|---|---|---|---|
| Default (simulated), HTTP/2 | Welcome | 2205 / 2204 | 1877 / 1903 | pass |
| Default (simulated), HTTP/2 | Today, danger data | 1817 / 1817 | 2103 / 2103 | pass |
| Default (simulated), HTTP/1.1 | Welcome | 2376 / 2359 | 2486 / 2484 | pass, by 14 ms |
| Default (simulated), HTTP/1.1 | Today, danger data | 1517 / 1516 | **3015** / 1052 | **miss** |
| Applied throttling, HTTP/2 | Welcome | **4178 / 4160** | **4303 / 4319** | **miss, both** |
| Applied throttling, HTTP/2 | Today, danger data | 1388 / 1388 | **3480 / 3484** | **miss** |

- HTTP/1.1 Today was repeated five times: branch 3013, 3015, 1052, 3010, 3010; main 2046, 1517, 2046, 2046, 2047.
- **Why the Today misses are not a block:** the two versions measure different elements. Main's LCP is the splash logo (or not reported); the branch's is the patient's gain number. So the time until that number is visible, with the splash gone, was measured directly:

| Gain number visible, ms (2 runs) | main | branch |
|---|---|---|
| First load, HTTP/2, slow 4G, 4x CPU | 4537 / 4545 | **4311 / 4331** |
| First load, same, 6x CPU | 4531 / 4532 | **4331 / 4330** |
| Repeat visit from the service worker, 4x | 1227 / 1211 | **961 / 978** |
| Repeat visit from the service worker, 6x | 1249 / 1245 | **996 / 981** |

  Patients with stored data normally load from the service worker.

| Other metrics, worst run | main | branch | Budget |
|---|---|---|---|
| CLS | 0 | 0.0007 | 0.1 |
| Total blocking time | 0 ms | 0 ms | none |
| JS transferred, gzip | 109.1 KB, 44 files | 113.2 KB, 45 files | 250 KB |
| Total transferred | 177 KB | 223 KB (adds 4 fonts, about 59 KB; main's web font was blocked) | none |
| Lighthouse accessibility | 100 | 100 | none |

Best practices is 96 on both: console errors, consistent with the blocked requests.

## Interaction and motion (seeded danger data)
| Check | main 4x / 6x | branch 4x / 6x |
|---|---|---|
| Slowest event (tabs, tiles, drink, typing, save, sheets, tick), lab only; INP budget 200 ms | 56 / 80 ms | 48 / 64 ms |
| Page entrance and sheets | 59 to 60 fps | 60 fps, worst frame 17 ms |
| Tilt press, drag and return | no tilt | worst frame 17 ms |
| Long tasks over 50 ms during these | 0 | 0 |

Readings are in the page from the first entrance frame. The page starts nearly edge-on: 11% of full width at first, 50% after 33 ms, 85% after 100 ms. Frame counts come from `requestAnimationFrame` on a fast GPU; a cheap phone's GPU is not simulated.

## Findings from the redesign
| ID | Severity | Where | Reproduce | Exact fix | Owner |
|---|---|---|---|---|---|
| A1 | **major** | css/components.css:265-269 | **Light high-contrast theme: a medicine or checklist item that is not done shows a solid black box, and a done one shows a bare tick with no box.** An untaken medicine can look marked. The selected language and schedule also lose their outline. The dark high-contrast theme is fine, and main shows an empty circle. WCAG 1.4.1, 1.4.11. Reach is probably small: phones rarely use this mode. Shot: `branch-fl-meds.png` | CSS below. Tested by injection: `fix-meds.png` | Agent 2 |
| a2 | minor | css/layout.css:84-85 | Press the Today tab while on Today: icon and label turn black on black (1:1) until release, and with the keyboard the focus ring does too. The other tabs are correct. WCAG 1.4.3, 2.4.7. Shot: `nav-press-today.png` | CSS below. Tested | Agent 2 |
| a3 | minor | css/layout.css:13 | 320px with WCAG text spacing: the settings gear is 14px off screen and the page scrolls sideways (334px). 360 and 390 are fine. Main does not do this. WCAG 1.4.12, 1.4.10 | CSS below. Tested: 320px | Agent 2 |
| a4 | minor | css/components.css:267 | Light high-contrast theme: the white "Logged" marks on the calendar and the white chart dots disappear | Use `CanvasText`. Calendar part is in the CSS below; `.spark__dot` still needs it | Agent 2 |

```css
/* layout.css */
.app-header__title { min-width: 0; overflow-wrap: anywhere; }
.nav__item[data-go="today"][aria-current="page"]:is(:active, .is-press) { background: var(--fg); }

/* components.css, at the end of the forced-colors block */
.chk-box, .check input { background-color: Canvas; border-color: CanvasText; }
[aria-pressed="true"] > .chk-box, .check input:checked { background-color: Highlight; color: HighlightText; }
.seg :is([aria-pressed="true"], [aria-selected="true"]) { background: Highlight; color: HighlightText; border-color: CanvasText; }
.status .meter__fill, .cal__dot, .chart-legend .key--logged { background: CanvasText; }
```

## Pre-existing (not made worse; do not fail the gate)
| ID | Where | Finding | Fix |
|---|---|---|---|
| **E1** | js/store.js:164, 276-281; js/views/fluid.js:28; js/sheets/weight.js:33 | **False success. If the phone's storage is full, the app says "Added 250 mL" or "Saved" with a check, but nothing is stored.** Shown on main and branch by making `localStorage.setItem` throw. The most serious item here; store.js is out of scope for this build, so it needs a user decision | Return the `writeRaw` result from the log functions; call `toastError` when false |
| E2 | js/views/today.js:65, js/views/diet.js:83 | Over the limit, screen readers get the limit as the value: 3.2 of 2.0 kg reads as 2. Nearby text is right. WCAG 4.1.2 | Add `aria-valuetext` with the real value and limit |
| E3 | js/ui/charts.js:29, 123 | Chart names are English in every language, with no unit or daily values ("7 bars, most recent 1500"). WCAG 1.1.1, 3.1.2 | Translate; name the values |
| E4 | js/views/today.js:231-235 | Calendar: dialysis day, today and logged are visual only. WCAG 1.3.1 | Add `.sr-only` text; `aria-current="date"` |
| E5 | js/views/settings.js, checklist and some placeholders | English text inside Bisaya and Tagalog pages. WCAG 3.1.2 | Translate or mark `lang="en"` |
| E6 | js/views/fluid.js:29, js/sheets/weight.js:33 | Going over a limit announces only "Added" or "Saved" with a check. The warning is on the page but is not announced. WCAG 4.1.3 | Add the warning to the message, with the alert icon |
| E7 | js/sheets/medication.js:67; js/ui/toast.js:37 | After deleting a medicine the message is "Delete", not "Deleted". Undo leaves after 5 s. WCAG 2.2.1 | New string; longer time |
| E8 | js/ui/sheet.js:88; js/sheets/medication.js | Errors are announced but not tied to their field. The empty medicine form marks no field and its message is English only. WCAG 3.3.1 | `aria-describedby`, `aria-invalid` |

In the light high-contrast theme the danger meter also looks empty on both versions; the CSS above fixes it.

## Checks run
| Check | Result |
|---|---|
| axe-core, 98 states: 7 screens and 15 sheet views in ok, warn, danger and empty; field error; toast; welcome online and offline; install | Branch: no real violation. One `target-size` report is a button behind an open sheet, a false positive. Main: 1 critical rule (`aria-allowed-attr` on food tabs), fixed by the branch. The calibrate sheet cannot open in the empty state |
| Keyboard, 7 screens and 13 sheets, 390 and 320 | Every control reached in order, visible ring, none hidden by the bars. Sheets keep Tab and Shift+Tab inside; Escape returns to the opener |
| Headings | One `h1` per screen, no skipped level |
| Accessibility tree | Tiles carry value and warning in 3 languages. Ticks, language, schedule and food tabs expose state |
| Live regions | Toasts polite; offline line and Settings sync line are `role="status"`; field errors are alerts. The header sync badge is not live |
| Contrast from computed colours, 131 to 136 pairs per state | Rest and disabled: all pass, lowest 4.50. Pressed: only a2 fails |
| Touch targets | All 56px or more, except the accepted 53 x 64 tabs at 320. Main had 40 and 44px targets |
| 200% text at 390 and 320; 320 x 256 (400% zoom); landscape 640 x 320 and 844 x 390; 3 languages | No sideways scroll or cut text; Save reachable. Main overflows at 200% |
| Reduced motion | No animation or tilt |
| `lang` | `en`, `ceb`, `fil` |
| Colour as the only signal | None found, apart from A1 |
| Offline reload | Works: 4 fonts, seal, reading, offline line, 65 cached files, no script errors |

## Not run
Real phones; field Web Vitals; real screen readers (accessibility tree only); browser zoom itself (equivalent viewport used); Firefox and WebKit; Agent Desktop; signed-in, syncing, sync-error and clinician screens; camera scanning; food results list; live site.
