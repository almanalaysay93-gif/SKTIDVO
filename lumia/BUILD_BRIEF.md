# Build brief: Lumia tile UI for SKTIDVO

Date: 2026-12-23. Confirmed by the user in discovery round 1, including "You can push it immediately" (publication authorized once the gates pass).

## User decisions
| # | Decision |
|---|---|
| 1 | Restyle ALL screens and sheets: welcome, today, fluid, weight, meds, diet, session, settings, sync. |
| 2 | Tile home screen (Today) PLUS the existing bottom bar on every size. |
| 3 | Must look like an old Lumia / Windows Phone. Research the real look first. |
| 4 | Bright Lumia accent colours, one fixed colour per section, darkened where needed for contrast. |
| 5 | Black background, like the classic Lumia. |
| 6 | Sharp corners. Every button animates when pressed. |
| 7 | Press tilt, tiles opening into screens, springy sheets. NO flipping/live-rotating tiles. |
| 8 | Patients cannot move or resize tiles. |
| 9 | Keep all features, saved data, sync, limits, warnings and medical wording. Warnings keep icon + text. No section tile uses the warning colour. |
| 10 | Push to live when gates pass. |

Original request: Apple-like, snappy, modern animation; different coloured text tiles for different buttons.

## Rules replaced by this brief (record as an amendment)
speckit-theme-design/constitution.md rule 3 (light only) and rule 5 (three-colour palette), plus the clay surface recipe.

## Rules still in force
constitution.md C001-C009, C012, C014-C018; theme rules 1 (7:1 body text, 4.5:1 labels, 3:1 boundaries and focus), 2 (18px body, 56px targets), 4 (transform/opacity only, reduced motion), 6 (no invented clinical content), 7 (offline-safe).
- No framework, build step, new runtime dependency or new network origin.
- `www/`, `android/`, `apps-script/` and js/sync, js/auth, js/store.js, js/limits.js stay untouched.
- Keep every element id, data-* hook and i18n key that JS or tests use. All i18n languages must fit.
- Print output stays black on white.
- sw.js CACHE must be bumped (v35 to v36, with its test) and list every module and css file.

## Defaults taken from the repository, not asked
Users: elderly haemodialysis patients and carers; one configured clinician account. Platform: PWA on GitHub Pages, 320-1440px. Android is deferred. Data: localStorage plus optional consented sync. Accessibility: WCAG 2.2 AA. Tests: `node tests/run-all.mjs`, baseline 273/273. No analytics. Design Arena declined: direction is settled. No in-product AI feature requested: Agent 14 is BLOCKED on user input.

## Acceptance
Tests at least 273 and all green; computed contrast for every colour pair; no horizontal scroll at 320, 390, 768, 1440; zero console errors; works offline after first visit; keyboard and reduced-motion checks; existing saved data renders with the same values; UX_LAWS_AUDIT.md complete; gates 7, 8 and 10 PASS.
