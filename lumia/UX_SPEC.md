# UX spec: Lumia tile UI

Agent 4, 2026-12-23. Baseline = code before the redesign; line numbers refer to it. No app file was changed.
**[B]** = observed in desktop Chrome (mobile emulation) against this code. **[C]** = read from code only. Not run: real phone, screen reader, browser zoom, real Google sign-in, print, offline.
Gate use: every row in section 1 must still exist and work. "Same" means same id/hook, same result, same i18n string.

## 1. Parity inventory

### 1.1 Shell (index.html, router.js, main.js)
| Must survive | Where |
|---|---|
| Zoom allowed (no `maximum-scale`, no `user-scalable=no`) | index.html:8-9 |
| CSP; every css file linked; `js/main.js` as module | index.html:7, 26-31, 211 |
| `.skip-link` to `#main`; `#main` has `tabindex="-1"` | index.html:35, 177 |
| All `#i-*` symbols (JS builds names; do not prune by HTML search) | index.html:38-147, ui/icons.js:3 |
| `#splash` + `.is-done`, removed by transitionend or 600 ms fallback | index.html:150, main.js:41-52 |
| `.app-header__badge img` (removed if the image fails) | index.html:161, main.js:33-39 |
| `h1`, `#syncBadge` (`data-tone`, icon + text), `#btnSettings` | index.html:165-171, views/sync.js:44-51 |
| `#offline` with a child `span`; `noscript` message | index.html:178-183, main.js:17-27 |
| `.nav[aria-label]`; six `.nav__item[data-go]` in order today, fluid, weight, meds, diet, session; **exactly one text `span` first inside each** | index.html:187-206, router.js:55-59 |
| `aria-current="page"` on the active item | router.js:57 |
| `body.is-gate`; `inert` on `.nav`, `#btnSettings`, `#syncBadge` | router.js:46-50, css/views.css:164-166 |
| `#toasts` live region outside `#main` | index.html:209, ui/toast.js:7 |
| Document title per view; hash routes for all eight views; focus to `#main`, scroll to top | router.js:19-39, 53; main.js:95 |
| `view:rendered` event after render | router.js:65, views/sync.js:235 |

### 1.2 Today (views/today.js)
| Item | Where |
|---|---|
| Local-only note `#localOnlyNote`, `data-sync="consent"` or `"goSignin"` | sync.js:84-91 |
| iOS hint `#a2hsBanner`, `#btnA2hsDismiss` | today.js:20-23 |
| Backup reminder `#backupBanner`, `#btnExport` | today.js:25-28 |
| Calibration nudge, `#btnCalibrate` | today.js:280-284 |
| Status card `.status--ok/warn/danger`: badge icon + word, gain, gap days, meter, limit, message, advice, `#statusMsg` | today.js:35-78 |
| Empty status, `data-empty-action="weigh"` or `"session"` | today.js:81-93 |
| Fluid tile `data-go="fluid"`; over limit = `#i-alert` + "over" text + `reminder__icon--danger` (**tested**, tests/today.test.js:11-31) | today.js:161-182 |
| Weight tile `data-go="weight"`, value or "—" + not-weighed text | today.js:184-195 |
| Diet tile `data-go="diet"`, count + no-limits / over / OK text | diet.js:199-216 |
| Next dialysis tile `data-go="session"`, schedule, time, station | today.js:197-205 |
| Calendar: `data-cal-nav="-1"/"1"` with labels, scheduled / today / logged marks, legend | today.js:218-266 |
| Trends (only with enough data): fluid, weight, meds, UF; each `data-go`; limit or dry-weight line; over-limit bars | charts.js:34-99, today.js:268-275 |

### 1.3 Fluid, weight, meds
| Item | Where |
|---|---|
| Fluid left / over, total, glasses left, no-fluid-left text | today.js:95-121 |
| Eight drink/food buttons: `data-ml` + `data-key`; `data-ml="0"` opens the custom sheet | fluid.js:10-43, events.js:77-80 |
| "Food is fluid too" banner; log rows; `data-del-intake` with Undo; empty state | fluid.js:51, 61-77; events.js:96-100 |
| Weight chart; `#btnWeigh`; last 30 rows, difference from dry weight; `data-del-weight`; empty states | weight.js:14-42 |
| `#btnAddMed`; six timing groups; name, dose, notes, **hold-on-dialysis tag**; `data-toggle-med`; `data-edit-med`; empty state | meds.js:13-55 |

### 1.4 Dialysis (views/session.js)
| Item | Where |
|---|---|
| Empty status; next date, schedule, chair time, station | 46-57 |
| Checklist rows `data-toggle-chk`, done state | 59-67 |
| BP hint, rows, **Low tag**, `data-del-hdbp` with Undo, `#btnLogHdBp`, empty state | 9-35, events.js:56-60 |
| `#btnSession`; last 20 sessions (post weight, UF, BP); `data-del-session`; empty state | 71-92 |

### 1.5 Diet (views/diet.js)
All actions use `data-diet`, some with `data-id`, `data-i`, `data-tab` (handler: 770-814).
| Item | Where |
|---|---|
| Banners: no approved limits; limits pending | 100-102 |
| Five nutrient rows: total / limit, meter, no-limit text, missing-data text, **icon + warning text when over** | 69-90 |
| Approver and date; `add`; log rows, `del-food` with Undo | 110-126 |
| Custom foods: `new-custom`, `edit-custom`, `del-custom` (confirm), `csv`, `#dietCsvFile`, `#csvReport` | 137-161 |
| Labs: status chips, approval hint, `del-lab` (confirm), `lab-import`, `lab-manual`, `#dietLabFile` | 169-194 |
| Settings part: `#pFdcKey` (saves on change), credit, clinic login hint, current / pending limits, `rules-edit`, `compute` | 726-763, 816-821 |

### 1.6 Settings (views/settings.js)
| Item | Where |
|---|---|
| `data-lang` buttons with `aria-pressed` | 17-21 |
| `#pName #pBooklet #pDoctor #pStation #pNurse #pEmerg` | 23-53 |
| `#pDry #pAllow #pIdwg`, matching `-err`, hints; `#pSave` | 55-97, events.js:104-132 |
| `data-sched` MWF/TTS/CUSTOM; `data-custom-day` 0-6 | 78-94 |
| Scale offset, date, `#btnCalibrate` | 100-120 |
| `#pSessionTime #pWeighTime` (save on change); `#btnCalSchedule #btnCalWeigh #btnCalGoogle #btnCalSessions`; health-data warning | 122-155, main.js:69-75 |
| `#installCard #btnInstall #installIos #installManual #installDone` | 161-176, install.js:16-27 |
| `#btnExport #btnImport #importFile #persistState` | 178-197 |
| `#btnPrint`; `#btnWipe` (confirm); privacy and medical disclaimer banners | 199-211 |

### 1.7 Welcome and sync
| Item | Where |
|---|---|
| Welcome: hero, value text, `data-lang`, `data-sync="signin"` (disabled + reason offline), `#btnWelcomeSkip`, privacy link; signed-in state with `data-go="today"` | welcome.js:23-46 |
| `#syncCard`, `#syncStatusLine[data-tone]`, `#syncQuotaLine` | sync.js:116-151, 54-64 |
| `data-sync`: `goSignin signin now consent signout withdraw deleteme privacy clin-load clin-open` | sync.js:357-373 |
| Nine sync states, each icon + text | sync.js:23-35 |
| Clinician: `#clinCard #clinList`, `data-email`, `data-clin` approve/reject/saveLimits with `data-entity` + `data-id`, `#cl_na #cl_k #cl_p #cl_protein #cl_fluid`, `#clinErr` | sync.js:258-352 |

### 1.8 Sheets (engine: ui/sheet.js)
Engine contract: `#sheet` and `#scrim` are children of `body`; `role="dialog"`, `aria-modal`, `aria-label`; `#sheetClose`; Escape and scrim close; Tab trapped; body scroll locked; `onClose` runs. `document.getElementById('sheet')` is also a state flag (main.js:118, sync.js:377), so a closing animation **must drop the id at once**.
| Sheet | Controls | File |
|---|---|---|
| Weight | `#wKg #wSave` | sheets/weight.js |
| Custom drink | `#dMl #dSave` | sheets/drink.js |
| Dialysis | `#sPost #sPre #sUf #sSys #sDia #sSave`; BP errors | sheets/session.js |
| BP | `#hSys #hDia #hPulse #hNote #hSave`; low-BP advice | sheets/hdbp.js |
| Medication | `#mName #mDose #mTiming #mNotes #mHold #mSave #mDel` | sheets/medication.js |
| Calibrate | `#cHome #cSave`, clinic weight | sheets/calibrate.js |
| Add food | tabs `#ftab-*`, panels `#fpanel-*`, `#foodQ #foodStatus #foodResults #btnScan #scanWrap #scanVideo #barcodeIn #barcodeStatus #barcodeResult #customList #fChosen #foodGrams`, `nf*` fields | diet.js:236-296 |
| Custom food | `cfName`, `cf-{na,k,p,protein,water}` | diet.js:507-557 |
| Lab entry | `#labDate`, `lab-{key}`, `#labErr` | diet.js:563-583 |
| Limit rules | `r-{na,k,p}-{base,lab,thr,then}`, `#r-gpk` | diet.js:641-688 |
| Consent / privacy | `#consentYes #consentNo #consentErr`, ten notice parts | sync.js:155-196 |
| Delete cloud data | `#delYes #delNo` | sync.js:205-218 |
| Patient (clinician) | see 1.7 | sync.js:292-352 |
| Install popup | `#btnInstallNow #btnInstallLater` | installPopup.js:23-43 |

Every `-err` element id must stay `<input id>-err` (`readNumber`, sheet.js:71-86).

### 1.9 Warnings: icon and text both required
| Warning | Trigger | Where |
|---|---|---|
| Gain: Safe / Careful / Too much + message + advice | up to 70% of limit / up to limit / above | store.js `band()`, today.js:35-78 |
| Fluid over | intake above allowance | today.js:99-119, 171-181 |
| Nutrient over | above approved limit | diet.js:88 |
| Hold on dialysis morning | medication flag | meds.js:45 |
| Low BP tag and advice | systolic below 90 | session.js:16-23, hdbp.js:53 |
| Health data leaves for Google | always shown | settings.js:154 |
| Medical disclaimer | always shown | settings.js:211 |
| Backup, calibration, local-only, offline | see 1.1, 1.2 | |

### 1.10 Native confirms and print
Confirms stay: wipe, restore, withdraw, delete cloud data, switch account, delete custom food, delete lab. Print: `#printOnly` stays black on white (features/print.js, css/print.css:4-30). New tile, page-title and dark surfaces need print overrides.

## 2. Journeys

Step counts start on Today, app already set up, and count taps plus one per typed value.

| Journey | Steps today | Risk in a tile UI | Acceptance check |
|---|---|---|---|
| **Log a drink** | 2: Fluid, drink button. Custom: 4 | Tile on Today reads as "log now" but opens Fluid. Double tap logs twice. Scrolling over tiles logs by mistake | 2 taps or fewer; one tap adds exactly one entry; toast shows amount and Undo; a scroll that starts on a tile logs nothing; remaining fluid updates at once |
| **Weigh in** | 4: Weight, Weigh, value, Save. From the empty status card: 3 | Weight tile hides that no weight exists | "Not weighed yet" text visible on the tile; error appears under the field; status card shows new gain after save |
| **Log medication** | 2: Meds, tick | Whole-row tile makes tick and edit easy to confuse; taken shown by colour only | Tick and edit are separate 56 px targets; taken = tick mark + state; hold tag visible before and after ticking |
| **Log food** | 5+: Diet, Add food, search, pick, grams, Add | Picked food not visible under the keyboard; three tabs look like tiles | Chosen food name visible beside grams; offline, busy and no-result messages visible; Add without a food explains why |
| **Record dialysis** | 4: Dialysis, Record, post weight, Save | Primary button sits below checklist and BP | Button found without help; only post weight required; a bad optional value keeps all other values |
| **Read a warning** | 0: top of Today when a session and today's weight exist | Bright tiles outshout the warning; title and tiles push it down | At 390 x 844 with no banner, badge, number and message are visible without scrolling; warning precedes all section tiles in DOM and on screen; no section uses its hue; greyscale still tells the three bands apart |
| **Sign in / sync** | Badge, Sign in, Google popup, consent | Animation delay breaks the popup's link to the tap; gate shows nav | Google opens from the same tap; gate hides nav, gear and badge; closing the popup leaves the page usable; consent never auto-accepted; skip works offline |
| **Back up** | 3: gear, scroll, Save backup. From the reminder: 1 | Export tile looks the same as Restore or Wipe | File downloads; toast confirms; Restore still asks first; Wipe looks destructive and is last |
| **Change language** | 2: gear, language | Longer words clip in tiles; unsaved profile text is lost (5.1, D3) | Every view at 320 px in en, ceb, tl: no clipped tile name, value or nav label |

## 3. Accessibility requirements

### 3.1 Keyboard and focus
- Every action works with Tab, Shift+Tab, Enter and Space. Tiles are real `button`s in visual order. Tab order: skip link, header, main, nav.
- Focus ring: at least 3 px, at least 3:1 against **both** the black page and every tile colour. Suggested: white ring with a black inner gap. Never clipped by `overflow: hidden` or by the sticky header or bottom bar (`scroll-padding`).
- Sheet: focus enters, stays inside, Escape closes, focus returns to the opener. If a render replaced the opener, find it again by id or data hook, else focus `#main`.
- After ticking a medication or checklist item, focus stays on that same item.
- Tilt is pointer-only decoration. Keyboard activation gets the colour change without tilt.

### 3.2 Tile accessible names
Let the visible content form the name; use existing strings; hide icons. An `aria-label` on a tile replaces its content, so if one is used it must hold every value and warning and be built in the current language. Separate parts with punctuation or whitespace. Do not make tiles live regions.

| Tile | Required name (English example, invented values) |
|---|---|
| Fluid | "Fluid, 750 / 1000 mL, 1 glass left" (use the string `glassWord()` returns) |
| Fluid, over | must contain total, allowance, amount over, "over" and "No fluid left for today." |
| Weight | title + "64.5 kg", or title + the not-weighed string |
| Meds | title + "2 / 3" + taken string |
| Diet | title + item count + the no-limits, over or OK string |
| Dialysis | title + next date label + schedule and time |
| Drink button | drink name + "250 mL" |

Test: read each computed name in the browser's accessibility tree, in all three languages, in empty, normal and over states. The visible text must be part of the name (WCAG 2.5.3).

### 3.3 Screen reader
- One `h1`; each view title `h2`; no skipped levels. Lowercase page titles by CSS only, never by editing strings. Never lowercase warnings, drug names or units.
- Status meter keeps name, value, min and max. Chart cards need text for what they show: a graphic's label inside a button is not a reliable name.
- Toasts and errors announced once. Toasts never take focus.
- Medication tick: `aria-pressed` + medication name. Checklist: `button` with `aria-pressed`, or a real checkbox.

### 3.4 Zoom, size, landscape
- Body text 18 px computed. Targets 56 x 56 px. At 320 px, six nav items cannot each be 56 wide (measured 53-55); 53 wide by 56+ high is accepted there only.
- 200% zoom at 640 px wide and 400% at 1280 px wide (both = 320 CSS px): one column of content, no horizontal scroll, no clipped text. Two-up tiles fall back to one column when a name or value does not fit. Tile height is a minimum, never fixed.
- WCAG 1.4.12 text spacing: nothing clipped.
- Landscape 640 x 320: today the header (97 px) and nav (66 px) leave 157 px for content **[B]**. Under 480 px height the header must stop being sticky or shrink. Every sheet scrolls to its Save button with the keyboard open. Safe-area insets kept at left, right and bottom.

### 3.5 Motion
- Reduced motion: no tilt, rotation, travel, overshoot, stagger, splash pulse or smooth scroll. Instant colour change remains.
- **Entrance motion runs only in `go()`, not in `render()`.** `render()` replaces `#main` on every store event, so CSS entrance animations replay after each drink or tick.
- Content readable from the first frame: no `opacity: 0` start for status, warnings or values.
- Actions fire on `click`, with no wait for animation. Tilt must not block scrolling or call `preventDefault`.
- No `transform`, `perspective` or `filter` on an ancestor of `.nav`, `#sheet`, `#scrim` or `#toasts`; it breaks `position: fixed`. Animate `#main` or its children.
- Nothing pulses or loops, including the danger badge (components.css, `badgePulse`).

### 3.6 Colour
- Body text 7:1, labels 4.5:1, boundaries and focus 3:1, on each actual background, including disabled-looking secondary text.
- Over-limit on a section tile: keep the section colour and add a separate warning strip inside it (neutral or warning surface, alert icon, text). The tile must not simply turn red.
- `forced-colors: active`: tiles, selected nav item, ticks and meters stay visible.

## 4. UX laws map

| Law | Applied here | Testable check |
|---|---|---|
| Fitts | Big tiles, bottom bar | Every target 56 px (nav exception 3.4); 8 px or more between separate actions; delete never touches a primary action |
| Hick | Section tiles, few actions | Today shows at most 7 section tiles; each sheet has one primary button |
| Jakob | Known web navigation | Labels always shown on the bar; visible close button; browser Back changes view |
| Miller | Chunking | No unlabelled group above 7 items; settings keep section headings |
| Tesler | App does the sums | Gain, limit and glasses left shown without user arithmetic; same values as baseline for the same saved data |
| Aesthetic-usability | One tile grid | One gutter, radius 0, one colour per section on tile, page title and nav |
| Doherty | Instant feedback | Press feedback within 100 ms; new value on screen within 400 ms of a local save; busy text for network calls |
| Peak-end | Safe endings | Each save ends with a toast and the new value; each error says what to fix; no celebration on health results |
| Serial position | Order | Status first on Today; Today first and Dialysis last in the bar; Wipe last in its card |
| Von Restorff | Warning stands out | With one warning active, nothing else on screen uses its hue or icon |
| Pareto | Daily tasks first | Drink 2 taps, medication 2, weigh-in 4 or fewer; admin stays in Settings |
| Occam | No extra parts | No live tiles, tile editing or new gestures; no duplicate tile for the same destination and value |
| Postel | Forgiving input | Blank optional fields accepted; errors keep typed values; ranges unchanged from baseline |
| Zeigarnik | Unfinished work visible | Not-weighed, meds taken/total, checklist and unsynced counts visible as text |

## 5. Defects

### 5.1 Fix inside this redesign
| ID | Defect | Evidence | Smallest fix | Owner |
|---|---|---|---|---|
| D1 | Low-BP advice appears with a **tick icon** and vanishes in 5 s | [B] hdbp.js:53, toast.js:11, 20 | Alert icon for this message; also show the same string by the Low row | 2 |
| D2 | `hidden` ignored: `.banner` and `.btn` set `display`, so iOS, manual and "installed" messages show together, plus a dead Install button | [B] install.js:16-27 | `[hidden] { display: none !important; }` | 2 |
| D3 | Changing schedule erases unsaved Settings fields; any store event has the same effect, language included | [B] schedule, [C] others; events.js:82-93 | Preserve typed values across `render()` on Settings | Integrator |
| D4 | Focus falls to `body` after saving a sheet or ticking a medication | [B] sheet.js:66, router.js:43 | Restore focus by id or hook | Integrator (render), 2 (sheet) |
| D5 | Checklist rows are `div`s: no keyboard, no role | [B] session.js:62 | `button` + `aria-pressed`, same hook | 2 |
| D6 | Medication tick is named "Toggle taken", in English, with no state or drug name | [B] meds.js:47-50 | Name from the drug, `aria-pressed` | 2 |
| D7 | Offline banner is deleted by the first render and never appears | [B] main.js:20, router.js:43 | Move `#offline` outside `#main` | 2 (markup), Integrator |
| D8 | Computed body text is 16 px, captions 13.3 px, nav 12.8 px; tokens assume an 18 px root that is never set | [B] tokens.css `--t-*` | Set root to 112.5% so user font settings still apply; recheck 320 px | 2 |
| D9 | Targets under 56 px: row buttons and medication tick 44, calendar arrows 40 | [B] | Use `--tap` | 2 |
| D10 | In the BP sheet, Enter on the Close button **saves the reading** | [B] with a synthetic key event; hdbp.js:57 | Listen on inputs only | 2 |
| D11 | Entrance animations replay after each logged item | [C] views.css:38, layout.css:131, router.js:43 | See 3.5 | 5, Integrator |
| D12 | Taken medication and done checklist text fades (opacity .85 and .75) | [C] components.css | Tick and state; keep full contrast | 2 |

### 5.2 Needs a decision, not a silent change
| Item | Evidence | Recommendation |
|---|---|---|
| Deleting a weight, dialysis record or medication has no confirm and no Undo; weight also shows no message | [B] weight, [C] others; events.js:101-102, medication.js:66 | Highest data-loss risk for unsteady hands. Reuse the existing Undo toast; needs restore support, and `js/store.js` is frozen |
| Back leaves an open sheet above the new view | [B] main.js:95 | Close the sheet on `hashchange` |
| Undo lasts 5 s | [C] toast.js:20 | Lengthen toasts that carry an action |
| `accountBar()` is never called, so a previously signed-in patient sees no sign-in prompt in Today's content; the header badge still shows status | [C] sync.js:88, 103 | Ask the owner whether removal was intended |

### 5.3 Out of scope
- Hard-coded English: profile labels, "Chair Time", "Station", "vs dry weight", checklist items, print labels, medication error. Checklist and print text need clinic review.
- One-tap drink logging from Today; reminders; tile editing; live tiles; changed limits or thresholds.
- Replacing native confirms; sync, store, auth or Android changes.
