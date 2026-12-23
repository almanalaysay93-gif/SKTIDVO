## UX Laws Audit: Lumia tile UI

Agent 8, 2026-12-24. Evidence from headless browsers with synthetic data. Bug IDs refer to lumia/gates/BUGS.md.

| Law | Status | Evidence / Notes | Required Fix |
|---|---|---|---|
| Fitts's Law | Partial | No button or field under 44 px at any tested size; tiles respond at all four corners. The low-BP message blocks the BP fields | M1 |
| Hick's Law | Compliant | Today has 6 tiles; each form has one filled button | None |
| Jakob's Law | Partial | Labelled bottom bar, visible close button, Back changes page. In WebKit, sliding off a button does not cancel it | M2 |
| Miller's Law | Compliant | 6 bar items; Settings and Diet split under headings. The 8 lab fields are above 7, but are labelled and unchanged | None |
| Tesler's Law | Compliant | App works out gain, limit, amount over and glasses left; the printed summary matches main | None |
| Aesthetic-Usability Effect | Compliant | One tile grid and one colour per section on tile, page and bar; contrast 64/64 | None |
| Doherty Threshold | Compliant | Press state is applied on pointer down; saved values were on screen within the 60 ms test wait; search shows a busy state | None |
| Peak-End Rule | Partial | Saves end with a message and errors sit under the field. A Settings save can say "saved" for a cut-off number | B1 |
| Serial Position Effect | Compliant | Status comes first on Today; Today first and Dialysis last in the bar; Wipe last in its card | None |
| Von Restorff Effect | Compliant | Gain, over-limit, hold and low-BP warnings use icon, text and a colour no section uses | None |
| Pareto Principle | Compliant | Drink 2 taps, medicine 2, weigh-in 4 including the typed value | None |
| Occam's Razor | Partial | No live tiles or new gestures. Repeated low readings stack identical messages | M1 |
| Postel's Law | Violated | Blank optional fields are accepted and bad values keep the other entries, but a page rebuild while typing turns 1500 into 500 and accepts it | B1 |
| Zeigarnik Effect | Compliant | "Not weighed", medicines taken / total, checklist ticks and unsynced counts shown as text | None |

### Summary
- Violated: 1. Partial: 4. Compliant: 9.
- Fixes applied: 0 (this gate only reports).
- Re-audit required: Yes, after B1, M1 and M2.

## Round 2, 2026-12-24 (after the fixes in log rows 15 to 17)

The table above is round 1 and is kept as history. Laws not listed here keep their round 1 status; their evidence was not collected again except where BUGS.md round 2 says so.

| Law | Round 1 | Round 2 | Evidence / Notes | Required Fix |
|---|---|---|---|---|
| Fitts's Law | Partial | Compliant | Low-BP message no longer covers a field: all 6 session fields reachable at three phone sizes | None |
| Jakob's Law | Partial | Compliant | Sliding off a button cancels it in Chromium, WebKit and Firefox | None |
| Peak-End Rule | Partial | Partial | Typed numbers now save whole. Save can still confirm an old allowance that replaces a newer synced one | M3 |
| Occam's Razor | Partial | Compliant | Repeated low readings leave one message | None |
| Postel's Law | Violated | Compliant | A rebuild while typing no longer cuts the number; bad values are still refused. Lost error text is minor (m3) | None |

### Summary, round 2
- Violated: 0. Partial: 1. Compliant: 13.
- Re-audit required: Peak-End Rule, after M3.

## Round 3, 2026-12-24 (after log row 20)

| Law | Round 2 | Round 3 | Evidence / Notes | Required Fix |
|---|---|---|---|---|
| Peak-End Rule | Partial | Compliant | M3 fixed: a target that synced in is shown before Save, and Save confirms what is on screen | None |
| Postel's Law | Compliant | Compliant | An out-of-range number stays visible and is refused on Save with its message | None |

### Summary, round 3
- Violated: 0. Partial: 0. Compliant: 14. The other 12 laws were not re-audited this round.
- P9 in BUGS.md exists on main and is not counted against a law here.
