# Voice and tile copy: SKTIDVO Lumia UI

Languages: `en`, `ceb` (Bisaya), `tl` (Tagalog). Text copied from `js/i18n.js` on 2026-12-23.
**No clinical wording, warning, advice, limit or number changes. New strings needed: 0.**

## 1. Voice

We talk like a calm dialysis nurse at the bedside, not like a fitness app.

| Rail | Do | Don't |
|---|---|---|
| Plain | "Enter weight" | "Log your biometrics" |
| Calm | "No weight today" | "Oops! You missed your weigh-in!" |
| Direct | Say the one next step: "Weigh yourself this morning, then enter it here." | Hints, jokes, praise for a medical number |

- One idea per sentence. Buttons say what happens.
- Use the word the patient already sees in the bottom bar. Do not add synonyms.
- Never blame. Never reassure beyond what the existing `band.*` text says.
- Always show the unit with the number.
- No emoji or exclamation marks in new text.

**Banned in new copy:** unlock, elevate, revolutionize, seamless, cutting-edge, world-class, game-changer, empower, robust, leverage, innovative, next-level, stunning, discover, transform, best-in-class, journey, wellness, optimize, smart, effortless, streak, goal crushed, oops, failed you, cheat, bad, non-compliant.
The list applies to new copy only. It is not a reason to edit existing medical text.

## 2. Tile labels and page titles

Use one key for both the tile name and the large page title: `nav.*`. It matches the bottom bar in all languages.

| Section | Key | en | ceb | tl |
|---|---|---|---|---|
| Today (page title, no tile) | `nav.today` | Today (5) | Karon (5) | Ngayon (6) |
| Fluid | `nav.fluid` | Fluid (5) | Tubig (5) | Tubig (5) |
| Weight | `nav.weight` | Weight (6) | Timbang (7) | Timbang (7) |
| Medicines | `nav.meds` | Meds (4) | Tambal (6) | Gamot (5) |
| Diet | `nav.diet` | Diet (4) | Pagkaon (7) | Pagkain (7) |
| Dialysis | `nav.session` | Dialysis (8) | Dialysis (8) | Dialysis (8) |
| Settings | `nav.settings` | Settings (8) | Settings (8) | Settings (8) |
| Welcome (page title, no tile) | `welcome.title` | Welcome (7) | Welcome (7) | Welcome (7) |
| Sync (section heading, no route or tile) | `sync.title` | Account & cloud backup (22) | Account ug cloud backup (23) | Account at cloud backup (23) |

**Fit.** Widths are estimates in Arial Bold 18px, because Selawik is not in the repo yet. Recheck in a browser with the final font, and at larger text settings.
- Widest tile label: Timbang and Pagkaon, 75px. All fit 115px and 144px on one line.
- Widest `nav.*` page title at 58px (Arial Regular): Pagkaon, 229px. Welcome is 242px. Both fit a 288px column (320px screen, 16px margins).
- `sync.title` is about 211-220px at 18px. Use it only as a full-width heading that may wrap.

### Keys that do not fit a medium tile

| Existing key | Longest text (count) | Width at 18px: en / ceb / tl | 144px | 115px | Use on the tile |
|---|---|---|---|---|---|
| `fluid.title` | Tubig karong adlawa (19) | 96 / 179 / 175 | no: ceb, tl | no: ceb, tl | `nav.fluid` |
| `weight.entryTitle` | Timbang karong buntag, Timbang ngayong umaga (21) | 174 / 205 / 218 | no: all | no: all | `nav.weight` |
| `diet.cardTitle` | Pagkain ngayon (14) | 87 / 129 / 138 | tight: tl | no: ceb, tl | `nav.diet` |
| `today.title` | Karong adlawa (13) | 53 / 128 / 123 | yes | no: ceb, tl | `nav.today` |
| `session.nextDue` | Susunod na dialysis (19) | 110 / 164 / 174 | no: ceb, tl | no: ceb, tl | `nav.session`, or keep on a wide tile |
| `meds.title` | Medications (11) | 104 / 104 / 98 | yes | tight | `nav.meds` |
| `settings.title` | Mga Setting (11) | 71 / 102 / 102 | yes | tight | `nav.settings` |

At 58px, `today.title`, `fluid.title`, `meds.title` and `settings.title` also overflow 288px in ceb and tl, so do not use them as large titles.

### Keep the lost meaning
- Shorter labels drop "today", "this morning" and "next". Keep the full key in the button's accessible name, with the value, unit and status: `fluid.title`, `weight.entryTitle`, `diet.cardTitle`. Each contains the visible label in every language.
- A Dialysis tile that shows the next date must also show `session.nextDue` as visible text. Otherwise the date could be read as the last session. Use a wide tile.
- Leave the `VIEWS` titles in `js/router.js` as they are. They feed `document.title`.

### Tile second lines
- Meds: `n / total` with `meds.taken`: Taken (5), Nainom na (9), Nainom na (9). Fits.
- `reminder.notWeighedYet` (21 / 31 / 33) and `fluid.logTitle` (11 / 20 / 19) must wrap or sit on a wide tile.
- Fluid over the limit: `fluid.over` plus `fluid.noneLeft` (24 / 42 / 40) does not suit a medium tile. Show it full width, with the alert icon and full text.
- Never use an ellipsis, clipping or smaller text for a warning, value or unit.

## 3. Letter case

Lowercase is a CSS effect only (`text-transform: lowercase`). Never edit the stored strings.

| May be lowercase | Never lowercase |
|---|---|
| The large page title only, when it renders `nav.*` or `welcome.title` | Everything else |

Never lowercase, including through inheritance:
- Medical text: `band.*`, `checklist.*`, `hdbp.*`, `lab.*`, advice, limits, `today.*` messages.
- Warnings, errors, banners, consent and privacy text.
- Units: kg, mL, L, mg, mmHg. BP, BUN and other abbreviations.
- Patient names, medicine names, food names, clinic and station names, SKTIDVO, SPMC, SKTI, Google, USDA.
- Tile names, bottom bar labels, buttons, form labels, sheet titles, dates.

Put the rule on the title's own class, never on a container.

**Existing uppercase to remove in the restyle:** `.status__badge` (`css/components.css:48`) capitalises warning text, and `.section-title` (`css/layout.css:135`) capitalises medical headings. Show both as written.

## 4. New strings

None. No translation in this plan needs native review.

## 5. Existing copy problems, not changed here

- `install.later` looks swapped: ceb has "Mamaya na" (Tagalog) and tl has "Ulahi na" (Bisaya). Needs native review before swapping.
- `sync.popupBlocked` in ceb says "para sites", likely a typo. Needs native review.
- Hardcoded English shows in every language: "Patient Profile Customization" (`js/views/settings.js:23`), and "Station" and the "d" for days in `js/views/today.js`. Translating these would need new keys, so it is left out of the restyle.
