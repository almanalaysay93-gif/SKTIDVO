# Product: SKTIDVO Lumia UI

**What it is.** A fluid and weight tracker for haemodialysis patients of the SPMC Kidney and Transplant Institute (SKTI), Davao City. It is an offline-first PWA. Sign-in and cloud sync are optional and need consent.

**Who uses it.** Elderly patients and their carers, in English, Bisaya and Tagalog. One clinician role reviews labs and limits.

**Jobs, in order**
1. See today's weight gain against the limit, and any warning.
2. Log a drink or this morning's weight.
3. Check medicines, diet and the next dialysis.

**This redesign.** All screens take the look of Windows Phone 8.0: black page, flat colour tiles, sharp corners, very large light titles. Presentation changes only. Features, saved data, sync, limits, warnings and medical wording stay the same.

**Success**
- On Today, an active gain warning is the first and largest item, and its number and limit show without scrolling.
- Every section keeps one colour on its tile, tab, page and charts.
- `node lumia/contrast.mjs` passes. No horizontal scroll at 320, 390, 768 or 1440 px.
- Existing saved data shows the same values. Tests stay at 273 or more, all green.

**Must not look like**
- Rounded cards, shadows, gradients or glass.
- An iOS or Material app painted black.
- A row of identical squares with no information.
- A colourful screen where the warning is one more coloured tile.

**Out of scope.** Flipping tiles, tiles patients can move or resize, new medical content, Android, a light theme.
