# Gate 8: bug hunt

Agent 8, 2026-12-24. Uncommitted work on feat/lumia-tiles against main 42d03b4. **Verdict: FAIL** (1 block, 2 major).
All data was synthetic. Every external request was stubbed or blocked. No app code or test was edited.
Retest scripts (temporary): `/tmp/lumia-gate8/t/`. Screenshots: `/tmp/lumia-gate8/shots/`.

## Block

### B1. Settings silently saves a cut-off clinical target
- **Where:** js/router.js:58 with js/ui/format.js:23 (`refocus`).
- **Reproduce end to end (Chromium, stub server):** no allowance stored, signed in and consented. Tap schedule TTS, then type `1500` slowly in Daily fluid allowance while the 3 s delayed sync runs, then Save. Field shows `500`; **500 mL is saved**, with no error. Main: field empty, null saved.
- **Reproduce every time:** clear the field, type the first character, call `render()`, type the rest, Save.

| Field (stored value) | Typed | Main saves | Branch, Chromium | Branch, WebKit |
|---|---|---|---|---|
| Dry weight (none) | 162.5 | none | **62.5** | **62.5** |
| Allowance (1000) | 1500 | 1000 | error shown, 1000 kept | **500** |
| Allowance (800) | 1200 | 800 | error shown, 800 kept | **200** |
| Gain limit (2) | 2.5 | 2 | **0.52** | **0.5** |
| Emergency phone (none) | 09171234567 | none | **9171234567** | **9171234567** |

- **Root cause:** any store or sync event rebuilds the page and restores the stored value. Main then drops focus, so later keys go nowhere. The branch puts focus back in the rebuilt field, so later keys form a shorter number that passes the range check.
- **On main:** typed text is also lost (known D3, out of scope), but no wrong value is stored. The redesign adds the harm.
- **Owner:** Integrator (js/router.js). Smallest safe fix: in `render()`, carry the focused field's typed value and caret across, or do not refocus text inputs. Preserving all unsaved Settings fields also closes D3.
- **Retest:** `node type2.mjs`, `node sync.mjs`. No row may save a value the user did not type.

## Major

### M1. Low-BP warning covers the blood pressure fields of the next form
- **Where:** js/sheets/hdbp.js:53, js/ui/toast.js:24, css/components.css `.toast-wrap`.
- **Reproduce (390 x 844):** Dialysis, log BP 85/50, then Record a dialysis. The sticky warning sits over `#sSys` and `#sDia`. The sheet does not scroll at this size, so neither can be tapped until Close is pressed.
- **Worse with repeats:** each low reading adds another copy. Three copies cover UF and both BP fields at 320 x 568 (`sticky-branch-320.png`).
- **Root cause:** the warning is now permanent, sits above sheets and is not de-duplicated. The persistence itself was requested.
- **On main:** no. The message leaves after 5 s.
- **Owner:** Agent 2. Keep one copy only, and keep it clear of sheet controls (for example, at the top while a sheet is open).
- **Retest:** `node edge.mjs`, line B1: one toast, every field reachable.

### M2. WebKit with a mouse: sliding off a button still activates it
- **Where:** js/ui/motion.js:54 (`setPointerCapture`) and :34.
- **Reproduce (Playwright WebKit):** Weight, press the mouse on a bin, drag 150 px left, release. **The weight is deleted, with no Undo.** The same action on Glass logs a drink (6 of 7 drag paths).
- **Root cause:** releasing capture does not cancel the click in WebKit. Fails WCAG 2.5.2 and contradicts lumia/MOTION.md ("Dragging off a button cancels the press").
- **On main:** no. Not seen in Chromium or Firefox. Touch does not use capture. Not checked in real Safari.
- **Owner:** Agent 5.
- **Retest:** `node e2.mjs`, `node e3.mjs`: all drag-off counts 0, edge clicks still 1.

## Minor
| ID | Where | Reproduce | Cause | On main | Owner |
|---|---|---|---|---|---|
| m1 | js/router.js:58 | Focus Glass, hold Enter: 6 key events log 6 drinks. Held Enter in the weight sheet saves, then reopens it | Focus now survives the render, so key repeat fires again | 1 drink, no reopening | Integrator |
| m2 | css/print.css:6-9 | Print with background graphics on: selected language and schedule are black on black | `--fg` and `--on-light` are both black | No | Agent 2 |

## Pre-existing (same on main, do not fail the gate)
| ID | Where | Finding |
|---|---|---|
| P1 | js/ui/sheet.js:50 | Tab leaves every open sheet. `[href]` also matches the icon's `<use href>`, so the "last control" is never the focused one. UX_SPEC 1.8 wrongly records Tab as trapped. Fix: `a[href]` |
| P2 | sw.js:93, 101 | If one file fails to download during an update, the old complete cache is still deleted. With no network the app then stays on the splash. Shown for main code with a bumped cache name and for this branch. Data is kept and the app returns with the network. Any release can trigger this, **including this one** |
| P3 | js/router.js:53 | `#constructor` opens a blank page: `VIEWS` lookup finds an inherited property |
| P4 | js/store.js `read` | A stored list of `null` stops the first render |
| P5 | css, station and lab unit text | A very long unbroken word (47 characters) causes sideways scroll. Main also overflows, in partly different places |
| P6 | js/main.js:97 | Back leaves an open sheet above the new page |
| P7 | js/events.js:448-449 | Deleting a weight or dialysis record has no confirm or Undo |
| P8 | js/features/print.js | The nurse summary prints together with the current page |

## Splash hang: cause shown
The Google Fonts stylesheet was answered at once, or never answered. 30 loads each, 3 s limit, Chromium.

| Version | Stylesheet | Splash stuck | App not started | Clicks dead |
|---|---|---|---|---|
| main | answered | 0/30 | 0/30 | 0/30 |
| main | never answered | **30/30** | **30/30** | **30/30** |
| branch | answered | 0/30 | 0/30 | 0/30 |
| branch | never answered | 0/30 | 0/30 | 0/30 |

On main, releasing the stalled request cleared the splash 1.3 s later. The branch made 0 font requests, so this cause is gone. A failed or stalled app file (P2) can still hold the splash. Whether the earlier headless hangs had this cause was not checked.

## Checks run
| Check | Result |
|---|---|
| tests/run-all.mjs, check-i18n, check-modules, contrast.mjs | 277/277; 0 missing keys; PASS (2 warnings); 64/64 |
| browser-qa.mjs, 5 widths | 0 findings. It starts with empty storage, so it only saw the welcome page |
| Code diff | store, limits, sync, auth, events, i18n, food, calendar, www, android and apps-script unchanged. No unescaped user text found |
| 38 journey steps, stored data and export compared with main | No difference: Chromium touch and keyboard, WebKit touch, Firefox keyboard. The touch runs cleared toasts between steps, after M1 blocked the first run |
| Backup fixture import, bad file, exported file, .ics files, CSV | Same as main |
| Welcome gate, consent, decline, withdraw, delete, sign out, quota, error, offline, clinician approve and set limits, 403 | Same states and calls as main; no token in storage |
| Sync while a sheet is open | Typed value and focus kept |
| Hostile names | No script ran |
| Rapid taps, quick navigation, Back and Forward, tap during entrance, scroll from a tile, tile edges | Pass |
| 320 to 1440, landscape 740 x 360, 3 languages; 200% default font size at 320 and 390 | No sideways scroll with normal-length data; Save reachable |
| v35 to v36 update (Chromium) | Data unchanged; "App updated." shown; new UI on the next load; works offline |
| WebKit 2370 and Firefox 157 smoke: tilt, entrance, sheet, date input, reduced motion | Pass |

The Firefox keyboard run needed a direct click for some controls: Tab does not wrap past the end of the page in that harness, on main as well.

## Not run
Real phones, real Safari, screen readers, real Google sign-in and clinic server, camera scanning, paper printing, browser zoom, service worker in WebKit and Firefox, clinician Reject, lab file import, Agent Desktop.

---

# Round 2 re-check

Agent 8, 2026-12-24. Same uncommitted branch after fixes in log rows 15 to 17. **Verdict: FAIL** (0 block, 1 major, 2 minor). The major is new and comes from the B1 fix.
Synthetic data only; external requests stubbed or blocked; no app code or test edited. Row 17 ran on claude-opus-5-6 where the rule names 5.5: recorded, not counted in this verdict.

## Status of round 1 findings (own reproductions)

| ID | Status | Evidence |
|---|---|---|
| B1 | Fixed | 6 Settings fields with a rebuild after the first key: branch saves what was typed in Chromium and WebKit. 3 fields typed during a real stub sync: saved correctly (Chromium). Caret mid-word held through 5 rebuilds in all 3 engines. See M3 and m4 for side effects |
| M1 | Fixed | 3 low readings leave 1 message; all 6 session fields reachable at 320x568, 360x640 and 390x844 (Chromium). In Tagalog at 320x568, tested controls of 6 sheets reachable in all 3 engines |
| M2 | Fixed | Sliding off the weight bin deletes nothing (WebKit, Chromium); sliding off a drink tile logs nothing in all 3 engines |
| m1 | Fixed | Held Enter or Space logs 1 drink, as on main; the weight sheet does not reopen |
| m2 | Fixed | Print styles: selected option is black on white, 6px border, underlined (Chromium) |
| P1 | Fixed | Tab and Shift+Tab stay in the sheet in all 3 engines |
| P2 | Fixed | One file failing: v35 keeps working, also with the server gone. Next load installs v36, all 3 engines |

## Major (new)

### M3. A focused Settings field keeps the old value after sync, and Save writes it back over the new one
- **Where:** `js/ui/format.js:41` `keepField()`, called from `js/router.js` `render()`.
- **On main:** no. Main shows and saves the new value.
- **Repro (Chromium, WebKit, Firefox):** signed in with consent. Allowance is 1000. Open Settings, tap Daily fluid allowance, type nothing. A sync brings 800 from another device on the same account. Tap Save.
- **Result:** the store holds 800 but the field still shows 1000. Save stores 1000 and sends 1000 to the server, so the newer value is replaced there too. The app says it saved. Main ends at 800.
- **Same path:** Dry weight, IDWG limit and the other typed Settings fields use the same code (only allowance was tested).
- **Root cause:** the live element always replaces its rebuilt copy, even if the user has not edited it.
- **Why major:** it can silently undo a lower fluid allowance. Not a block: it needs two devices, a sync while that field is focused, and then Save.
- **Fix idea:** keep the live field only if the user has edited it, or if its stored value did not change. Count unreadable input such as "2." as edited (`validity.badInput`). Decide what happens when the user edited it and the stored value also changed. After a Save, the kept field must count as unedited.
- **Owner:** Integrator.
- **Retest:** steps above end at 800; the B1 table still passes; add a unit test for "untouched, stored value changed".

## Minor (new)

### m3. Error text disappears but the field stays marked wrong
- `js/ui/format.js:41`. Type 9999 in Dry weight, Save, focus the field again, then any rebuild: 9999 and the invalid mark stay, the message is gone. Save shows it again and nothing wrong is stored. Main drops the typed value and the mark. All 3 engines. Owner: Integrator.

### m4. An interrupted input-method word switches off the B1 protection
- `js/ui/format.js` `composing`. If a rebuild removes the field in the middle of a composed word, the end event never arrives and `composing` stays true. Later fields are then not kept until another composed word finishes: 1500 typed over 1000 leaves 1000, the same as main. No wrong number is stored. Shown in Chromium with simulated composition; not tried on a real phone keyboard. Owner: Integrator. Fix idea: reset the flag when the composing field is removed.

## Regression hunt

| Area | Result |
|---|---|
| Rebuild moves the field | Language change, changing page while typing, import, wipe, repeated Save, time field: no stored-data difference from main, no duplicate fields. Problems: M3, m3, m4 |
| Key guard | Repeated letters, Backspace, arrows, Enter to save weight and BP, single Enter and Space: same as main in all 3 engines |
| Drag-off guard | File picker, backup and calendar downloads, scripted click, next real click, slide off and back: same as main in all 3 engines |
| `sw.js` | First install caches 65 files with no "App updated"; failed first install recovers on the next visit; v35 to v36 keeps data and says "App updated"; server gone afterwards works. All 3 engines |
| Toasts in sheets | Undo works inside a sheet and after closing it; Tab reaches the message; it sits in a polite live region; expiry does not move the tested controls; low-BP warning survives a rebuild and a page change. Real screen reader not run |
| Ten rapid Glass taps | Branch 6, main 5, at 0, 80, 150 and 300 ms gaps, 3 runs each, 3 engines. The message count equals the drink count, consistent with stacked messages covering the tile. The Glass centre sits 19 px higher on the branch (438 against 457). Every logged tap has its own Undo. **Not a defect** |

## Checks run
- Tests 284/284. i18n 0 missing. Modules PASS (0 failures, 2 warnings). Contrast 64/64.
- 38 journey steps, exported data the same as main: Chromium touch and keyboard, WebKit touch, Firefox keyboard.
- 200% text at 320 and 390 px in 3 languages: no sideways overflow (Chromium).

## Not run
- Real phones, real phone keyboards, real screen readers, a paper print.
- Live Google sign-in, clinic server or food APIs (blocked on purpose).
- Not repeated in round 2: splash-hang reload test, `browser-qa.mjs`.

---

# Round 3 re-check

Agent 8, 2026-12-24. After log row 20. **Verdict: PASS** (0 block, 0 major, 1 minor open: m4). One new pre-existing risk needs a product decision: P9.
Synthetic data only; external requests stubbed or blocked; no app code or test edited. Rows 17 and 20 ran on claude-opus-5-6 where the rule names 5.5: with the user, not counted here.

## Status

| ID | Status | Evidence |
|---|---|---|
| M3 | Fixed | Allowance, dry weight and gain limit, each untouched, fully typed and half typed when a newer value syncs in: field shows the new value, Save stores it, the stub server's last received profile has it. Same as main, 3 engines |
| B1 | Still fixed | 6-field table passes in Chromium and WebKit. Three target fields with a sync attempt and a rebuild after every key save as typed in 3 engines |
| m3 | Fixed | After a rebuild 9999 stays, with no error mark and no text. Save refuses it, marks it again, and the stored value stays 60 |
| m4 | Open, minor | Interrupted composed word (Chromium, simulated): 1500 typed over 1000 still leaves 1000, as on main. No wrong number is stored |

**Side effect of m3:** accepted, not a defect. The out-of-range number is visible, cannot be saved, and the message returns on Save. Main drops the typed number instead.

## Attempts to break it (3 engines, against main)

- Both changed at once: the synced value replaces the typed one and is shown before Save. Same as main; the user's typing is lost visibly.
- Remote 800, then back to 1000; Save, then sync; saving the same value, then sync; Enter in the field, then more typing; "2." then a rebuild; cleared field; language or schedule change while typing; leave and return; backup import with the field focused: no stale value saved.
- Clearing the allowance, then a rebuild, then Save stores a blank allowance. That is what the user entered and sees.
- With the 4 daily syncs used up while typing, the typed value is stored and stays queued with the "limit reached" notice. That sync code is the same as on main.
- **No sequence found where the redesign saves a value the user neither typed nor saw, or overwrites a target already synced to the phone, beyond what main does.** P9 is the one overwrite found, and main has it too.

## Pre-existing (new find, does not fail the gate)

### P9. Saving any Settings field can overwrite a newer target this phone has not synced yet
- **Repro (main and branch, 3 engines):** another device sets the allowance to 800. This phone still shows 1000 and has not synced. Change only the name, Save, then sync. 1000 is stored and sent to the server; 800 is lost with no warning.
- **Root cause:** Save stamps the whole profile as one record and the newest record wins (`js/events.js` pSave; `js/store.js` and `js/sync/`, all unchanged from main).
- **Risk:** can undo a lowered fluid allowance. The redesign does not make it more likely. Fixing it means changing the frozen sync or store code, so it needs the user's decision.

## Checks run
- Tests 287/287. i18n 0 missing. Modules PASS (0 failures, 2 warnings). Contrast 64/64.
- 38 journey steps in Chromium, touch and keyboard: exported data the same as main.
- By file time, only `js/ui/format.js`, `tests/focus.test.js` and files in `lumia/` changed since round 2. Row 20 also lists `js/router.js`; its file time is older than round 2.

## Not run
- Real phones, phone keyboards and screen readers; live services. Journeys were not repeated in WebKit or Firefox this round.
