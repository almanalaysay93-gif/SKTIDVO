# Gate: Anti-slop (Agent 7, run a9312b0539fd5dd0a)

2026-12-24, round 1. **Verdict: FAIL.** Block 0, major 1, minor 1. No generic AI slop found; the failure is one unlabelled number.

Checked on the built app, headless Chromium, synthetic data, service worker off, external requests stubbed in the browser. All 7 screens and Welcome at 390 and 1440; Today ok, warn and danger at 320, 390 and 1440; 28 sheet and state cases at 390 and 1440. Tests 275/275, contrast 64/64. Screenshots: `/tmp/lumia-gate7/`.

## Dispatch log: PASS
- All 37 modified app and theme files, and the 7 new app files, fall under row 7, 8, 9 or 10 (row 7 through the ownership list).
- Run IDs in rows 1-10 all exist. Each record shows only `claude-opus-5-6`, matching the log.
- Integrator row 9 is present. The orchestrator session's Write, Edit and file-writing Bash calls touched only the clone and `lumia/` planning files, no app code.
- Row 11 had a pending run ID: this gate, still running. The ID is in the title.
- Note: row 10 lists `js/views/diet.js, tests`. The same agent's `.tile--note` rules are in `css/components.css`, covered only by row 7's ownership.

## Detectors
| # | Status | Evidence |
|---|---|---|
| V1 Gradient | PASS | 0 computed gradients on 29 page loads; none in css |
| V2 Card grid | PASS | Radius 0, no shadow on any page at rest; mixed wide and medium tiles |
| V3 Default palette | PASS | Six WP-derived section colours, `css/tokens.css:38-43` |
| V4 Hero | PASS | No hero. Welcome is left-aligned with the real building photo |
| V5 Icons | PASS, one exempt-by-brief | No circles. List rows repeat a 40px square section icon: DESIGN.md section 5 specifies it, as WP lists did |
| V6 Glass | PASS | 0 `backdrop-filter`, 0 blur; the scrim is flat |
| C1 Buzzwords | PASS | 0 hits in `js/i18n.js`, `index.html`, views, sheets, features |
| C2 Structure | PASS | 0 hits |
| C3 Superlatives | PASS | 0 hits |
| C4 Placeholders | PASS | 0 hits. "e.g. ..." field examples are unchanged from main |
| M1 Parallax | PASS | None; no scroll-linked motion |
| M2 Loading | PASS | No skeletons. Splash is timed at 0.7 s plus fade. Food search shows dots with text. `sync.loading` is defined but not used in js |
| M3 Animation spam | PASS | Page change: `turnstile-in` only. Sheet: `sheet-up` plus scrim `fade-in`. Reduced motion: 0 |

`css/motion.css:27` has a solid, blur-free `box-shadow` on sheets. Exempt-by-brief: it fills the gap during the springy overshoot (brief item 7) and sits off screen at rest.

## Findings

### S1. MAJOR. The Diet tile number has no meaning
- **Where:** `js/views/diet.js:206`. **Owner:** Agent 2.
- **Reproduce:** log 2 foods, approve limits, open Today. The tile reads `2 / Within approved limits / Diet`. When over: `2 / 4 over limit / Diet`. Its accessible name is `Diet today: 2 4 over limit`.
- **Why:** two unlabelled numbers sit together; 2 could be read as servings or a limit. Main shows `2 foods logged` (`diet.cardItems`). The restyle dropped that text, against brief item 9 and VOICE 1 ("Always show the unit with the number"). No screen uses the key now.
- **Replace** the `big` line in `todayTile()`:
```js
big: `${entries.length}<small> ${esc(fill(t('diet.cardItems'), { n: '' }).trim())}</small>`,
```
  and change `const { t } = H;` in that function to `const { t, esc } = H;`. No new string is needed.
- **Tried** by swapping the file in the browser only: en, ceb and tl; ok, danger and empty; 320, 390 and 1440. No overflow or clipping. The words wrap to a second line in narrow tiles. See `fix.png`.

### S2. MINOR. The Meds tile shows only a dash when there are no medicines
- **Where:** `js/views/today.js:185`. **Owner:** Agent 2.
- **Reproduce:** remove all medicines, open Today. The tile reads `— / Meds`, while Weight explains its dash.
- **Replace** with `sub: meds.length ? t('meds.taken') : t('meds.empty')`. The key exists in all three languages. Tried together with S1, same result.

## Judgements
- **Windows Phone 8 look: yes.** Black page, thin lowercase title, flat square tiles, name bottom-left, Selawik, white-outline buttons. The labelled six-tab bar is not authentic; exempt-by-brief (item 2).
- **Status warning dominates: yes.** Warn and danger are first under a reduced title (36px against a 72px number). Danger is the only large red area; warn has the only amber band.
- **Danger at 320 x 568 (en):** badge, number, limit and message clear the app bar; the advice needs a scroll. For warn, the third message line ends at 509px and the bar starts at 504px. TASTE_REVIEW's "Keep as designed" list covers danger only, so this is a note.
- **Meds number:** `0 / 4` with `Taken` is clear enough, and matches the wording under main's medicines chart. This is a judgement; no patients were asked.
- **Diet number: not clear.** See S1.

## TASTE_REVIEW amendments: 24 of 24 found
- **Measured or seen in the browser:** 1, 2, 4, 5, 6, 7, 8, 9, 10, 12, 16, 17, 20, 21, 24.
- **Confirmed in source only:** 3, 11, 13, 14, 15, 18, 19, 22, 23.
- For 8, one column was confirmed by computed style at 200% text; the saved screenshot reverted to normal text size.

## Copy compared with main
Visible text and labels on every screen, in en, ceb and tl, four data states, both versions. `js/i18n.js`, `js/store.js` and `js/limits.js` are identical to main.
- **Medical wording, advice, limits and warnings:** no change found on the screens. Sheets were compared through the source diff only.
- **Removed:** `diet.cardItems` (S1).
- **Shortened by plan:** tile names use `nav.*`; the fuller name stays for screen readers (VOICE 2, amendment 9). The Meds heading is now "Meds".
- **Also changed:** the "—" under the Other drink is gone. Icon-only calibrate and backup buttons now show their text. The medicine tick is named by the medicine, not "Toggle taken".

**Existing copy, exempt because unchanged:** "Patient Profile Customization", "Station", "Chair Time", "vs dry weight" and the "d" for days are English in every language; the "Fluid today" heading sits over a 7-day chart; the food search result line is a bare count; `install.later` looks swapped between ceb and tl (VOICE 5).

## Not run
768px, real phones, real users, live Google sign-in, screen reader software. Danger at 320 in ceb and tl was not measured by this gate.

## To pass
Fix S1, then rerun this gate on Today. S2 can go in the same edit.

---

# Round 2: 2026-12-24, 00:10

**Verdict: PASS.** Block 0, major 0, minor 0 open. Scope: S1, S2, the detectors the fix can affect, and log rows 10-14. Everything else stands from round 1.

Method: the unmodified working tree in headless Chromium; en, ceb and tl; 320, 390, 768 and 1440; five states (ok, over limit, no approved limits, zero foods, no medicines). 60 page loads. Screenshots: `/tmp/lumia-gate7/r2/`, summaries `a.png` and `b.png`.

| Finding | Status | Evidence |
|---|---|---|
| S1 Diet number | FIXED, `js/views/diet.js:206` | `2 foods logged`, `2 ka pagkaon narekord`, `2 pagkain naitala`; also with 0 foods. Accessible name when over: `Diet today: 2 foods logged 4 over limit` |
| S2 Meds dash | FIXED, `js/views/today.js:185` | `— No medications added yet.`, `Wala pa'y narekord nga tambal.`, `Wala pang naitalang gamot.` |

- **Layout:** no horizontal scroll, off-screen element or sideways clipping in 60 loads; 0 console errors. My stricter extra check flagged text boxes in all 60 loads. I put that down to letter tails passing the tight number line height: the boxes do not hide overflow, and the screenshots I opened show nothing cut.
- **V1, V2, V6:** 0 gradients, blurs, shadows or rounded corners. **C1-C4:** no new strings; `js/i18n.js` is identical to main. Other detectors not rerun: the change adds no icon, colour or motion.
- **Full `diet.noLimits` sentence:** still shown in all three languages.
- **Tests** 277/277, **contrast** 64/64.
- **Note, not a finding:** in narrow tiles the food words wrap to a second line with a loose gap. Readable, nothing lost.

## Dispatch log, rows 10-14: PASS
- Rows 10, 11 and 12: run IDs exist and the model matches. Agent 2's own record shows it writing the round 2 fix; the orchestrator's commands in that period only edited `ORCHESTRATOR.md`.
- Row 13 is this run, `a9312b0539fd5dd0a`, `claude-opus-5-6`.
- Row 14 still says pending. The Agent 8 record is `a95635c69c62b279b`, `claude-opus-5-6`: fill it in.
- Row 12 omits `lumia/DESIGN.md`, changed at 00:05 to describe the new Diet tile. Planning file, not app code.
