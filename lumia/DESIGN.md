# Design: SKTIDVO as Windows Phone 8.0

Sources: BUILD_BRIEF.md (wins), research/LUMIA_LOOK.md, VOICE.md. Motion belongs to Agent 5 and 11, journeys to Agent 4, copy to Agent 9.
Check colours with `node lumia/contrast.mjs css/tokens.css`. Sizes are starting values unless marked **fixed**.

**The one idea.** The page is black and quiet, and colour means "where you are". Warnings use a different language: they change shape and fill, not just hue.

**Fixed rules**
1. Radius 0. No `box-shadow`, gradient, `backdrop-filter`, `text-shadow` or blur anywhere. Google's own button and the round SKTI seal artwork are the only exceptions.
2. Text is white on black. 18px body text never sits on a section colour. Tiles carry only names, numbers and short labels.
3. Red, crimson, orange, amber and yellow appear only in warnings and errors. One exception: the orange bands on the 3D building on the welcome page, because the real building has them.
4. Every warning has icon + text. Never shorten, clip or lowercase it.
5. One primary (filled) button per screen or sheet.
6. No text is cut with an ellipsis. It wraps and the box grows.

## 1. Tokens (`css/tokens.css`)

Set `html { font-size: 112.5% }` so 1rem = 18px. **It is missing today, so body text renders at 16px.** Keep the percentage so browser text settings still work.

### Colour
| Token | Value | Use |
|---|---|---|
| `color-scheme` | `dark` | on `:root`; `.input` uses `light` so date and time icons stay dark on grey |
| `--bg` | `#000000` | page, header, cards |
| `--surface`, `--surface-2` | `#1F1F1F` | sheets, app bar |
| `--fg` | `#FFFFFF` | text, icons, outlines |
| `--fg-muted` | `#BFBFBF` | hints, captions, reference lines. Never on a tile or the danger card |
| `--border`, `--border-strong` | `#FFFFFF` | control outlines, 3px |
| `--hairline` | `transparent` | WP lists have no dividers |
| `--disabled` (new) | `#8C8C8C` | disabled text and outline |
| `--on-light` (new) | `#000000` | text on white, amber or input grey |
| `--input-bg` / `--input-focus` / `--placeholder` (new) | `#BFBFBF` / `#FFFFFF` / `#404040` | inputs |
| `--focus` (new) | `#FFFFFF` | focus ring |
| `--ok` | `#FFFFFF` | ok = white outline + check |
| `--warn` | `#F0A30A` | careful; text on it is `--on-light` |
| `--danger` | `#FF8A7A` | danger text, icons, outlines and bars on black |
| `--danger-fill` (new) | `#A20025` | status card fill only; always has a white outline |
| `--ok-tint`, `--warn-tint`, `--danger-tint` | `var(--bg)` | kept so old rules resolve |
| `--accent` (new) | per section, default `var(--sec-fluid)` | the current section's colour |
| `--brand`, `--brand-dark`, `--cta`, `--cta-dark` | `var(--accent)` | kept names. Redeclare them wherever `--accent` is set |
| `--brand-tint`, `--brand-tint-2` | `var(--bg)`, `var(--accent)` | kept names |
| `--on-brand`, `--on-cta` | `#FFFFFF` | |

Delete `--stripe`, `--clay-hi` and all `--shadow*` tokens together with their uses.

### Section colours (**fixed**)
| Section | Token | Value | WP colour | White text | On black |
|---|---|---|---|---|---|
| Fluid | `--sec-fluid` | `#157EB2` | Cyan, darkened | 4.51 | 4.66 |
| Weight | `--sec-weight` | `#6B7F00` | Lime, darkened | 4.51 | 4.66 |
| Meds | `--sec-meds` | `#AA00FF` | Violet | 5.06 | 4.15 |
| Diet | `--sec-diet` | `#0050EF` | Cobalt | 6.19 | 3.39 |
| Dialysis | `--sec-dialysis` | `#B35499` | Pink, darkened | 4.52 | 4.64 |
| Settings | `--sec-settings` | `#657D5D` | Olive, darkened | 4.52 | 4.64 |
| Calendar | `--sec-calendar` | `#008483` | Teal, darkened | 4.54 | 4.63 |

- Colours were chosen by comparing tiles that share an edge, in simulated protan, deutan and tritan vision. Closest pair is fluid and dialysis (6.0, project floor 5). Nearly equal lightness is unavoidable here, so **icon, visible name and black gutter are required on every tile**.
- Never use a section colour as text. On `#1F1F1F` some fall below 3:1, so there they only fill shapes that also have a white outline or white bar.
- Set the accent with selectors, no new page hooks: `[data-go="fluid"] { --accent: var(--sec-fluid) }` and so on (`session` = dialysis) for tiles, tabs and chart cards. The router sets `document.body.dataset.view = view` for pages and sheets. Today and Welcome use the default.

### Type
Family: `"Selawik", "Segoe WP", "Segoe UI", "Open Sans", system-ui, sans-serif`. Self-host weights 300, 350, 400 and 600 as WOFF2 with `font-display: swap`. Remove the Google Fonts link and preconnects.

| Token | Size | Weight | Use |
|---|---|---|---|
| `--t-xs` | .833rem, 15px | 400 | times, legends, tile sub-lines, tab labels |
| `--t-sm` | .944rem, 17px | 600 | tile names, field labels, chips |
| `--t-md` | 1rem, 18px | 400 | body, **hints, banners, warnings** |
| `--t-lg` | 1.222rem, 22px | 600 | card and section headings, status message |
| `--t-xl` | 1.556rem, 28px | 350 | sheet titles, wide-tile text value |
| `--t-2xl` | 2rem, 36px | 350 | tile numbers, stats |
| `--t-hero` | 4rem, 72px | 350 | status number |
| `--t-title` (new) | `clamp(2.5rem, 14.9vw, 4rem)` | 300 | page title |

Line height: 1.5 body, 1.2 headings, 1 numbers. Letter spacing 0. Weights below 400 only at 28px and up. Remove `text-transform: uppercase` from `.status__badge` and `.section-title`.

### Space, size, layers
- `--s-1` to `--s-8` keep 4, 8, 12, 16, 24, 32, 48, 64. `--radius*` = 0. `--tap` = 56px.
- New: `--margin` and `--gutter` (section 2), `--stroke: 3px`.
- z-index: `--z-nav` 40, `--z-scrim` 90, `--z-sheet` 100, `--z-toast` 200, `--z-splash` 1000 (replaces the literal).
- Keep `--dur` and `--ease-out` until Agent 5 replaces them.

## 2. Home (Today)

### Order
1. Page title. 2. **Status card**. 3. Calibration note, if due. 4. Tiles. 5. Other banners (local-only, install, backup). 6. Month calendar. 7. Trends.

The status card moves above every banner. With no session logged there is no card, as today.

### Tiles
One tile per destination, in this DOM order at every width:

| # | Tile | Size | Icon | Large value | Second line | Goes to |
|---|---|---|---|---|---|---|
| 1 | Fluid | wide | droplet | today's mL, then `/ allowance mL` smaller | glasses left | `fluid` |
| 2 | Weight | medium | scale | today's kg, or `—` | `reminder.notWeighedYet` if none | `weight` |
| 3 | Meds | medium | pill | `taken / total` active meds, or `—` | `meds.taken`; `meds.empty` if none | `meds` |
| 4 | Dialysis | wide | calendar | `nextHdLabel()` | line above: `session.nextDue`; below: schedule · time · station | `session` |
| 5 | Diet | medium; wide below 768 when no limits are approved (`.tile--note`), and Settings goes wide with it | bowl | number of foods, then the words of `diet.cardItems` smaller | `diet.cardOk`, or the full `diet.noLimits` sentence when no limits are approved | `diet` |
| 6 | Settings | medium | settings | none; icon 48px, centred | none | `settings` |

- **Next dialysis is the Dialysis tile, not a second tile.** Both would open the same page, and a tile must match the colour of the page it opens. The calendar colour marks the month calendar card and the next-dialysis card on the Dialysis page.
- **No small tiles.** WP small tiles have no name. Here a visible name in three languages is required, and a 66px tile cannot hold it. `.tile--small` is not built.
- The name is `nav.*`, bottom-left. The accessible name keeps the fuller text (VOICE.md section 2). The full `diet.noLimits` sentence shows on both the Diet tile and the Diet page.

### Exact sizes (CSS px)
| Viewport | Columns | Margin | Gutter | Medium | Wide | Rows |
|---|---|---|---|---|---|---|
| 320 | 2 | 16 | 8 | 140 x 140 | 288 x 140 | Fluid / Weight, Meds / Dialysis / Diet, Settings |
| 390 | 2 | 20 | 10 | 170 x 170 | 350 x 170 | same |
| 768 | 4 | 24 | 12 | 171 x 171 | 354 x 171 | Fluid, Weight, Meds / Dialysis, Diet, Settings |
| 1440 | 4 + side column | 40 | 12 | 168 x 168 | 348 x 168 | same as 768 |

- Both layouts fill every cell. No holes.
- Breakpoints: 360px (margin 20, gutter 10), 768px (margin 24, gutter 12, four columns), 1200px (side column). From 480 to 767 the shell stays 480px wide and centred.
- `--shell-max`: 480px; 768px from 768; 1200px from 1200.
- At 768 to 1199: status, then tiles full width (720), then calendar and trends in two 354 columns. Below 1200, `.view--today` is one column.
- From 1200: `.view--today` is `708px 1fr`, gap 32, so the side column is 380. Status and tiles go left; calendar and trends go right.
- `.tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--gutter) }`, four from 768. Wide spans 2. Row height is a **minimum**: `grid-auto-rows: minmax(140px, auto)`, then 170, 171, 168. Tiles grow for long or enlarged text.

### Tile anatomy
- Hooks: keep `button.reminder.reminder--tile[data-go]`, add `.tile` and `.tile--wide`. Replace `.today-grid-2` with `.tiles`. Keep the `reminder__*` classes and `reminder__icon--danger`, which tests read.
- Fill `--accent`, white text, no border. Padding 12, or 10 below 360px. Left-aligned column; the name is pushed to the bottom.
- Top row: icon 32px (24 below 360), 8px gap, number `--t-2xl` with tabular figures, unit `--t-sm`. The unit may wrap below. Wide Fluid number: 56px (44 below 360).
- Remove the inline `color: var(--fg-muted)` in `fluidReminder` and `weightReminder`; it fails on a tile. All tile text is `--fg`.
- No icon box, chevron or glow.

**Tile warning.** Fluid over its allowance, or diet with a nutrient over. The tile keeps its section colour and adds a notice strip:
- Full tile width, directly above the name, black fill, 8px 12px padding.
- `alert` icon 24px and the existing text in `--danger`, `--t-md`, weight 600. Fluid: `N mL over · No fluid left for today.` Diet: `diet.cardOver`.
- The strip wraps and the tile grows. The top-row icon also becomes `alert`, white.

**States.** Hover (mouse only): 3px white inner outline. Pressed: tilt from Agent 5; with reduced motion, the 3px inner outline. Focus: ring in the gutter. Empty: `—` as above. Tiles are never disabled.

## 3. Status card (most important item)

Full content width, padding 16 (24 from 768), text left-aligned. Order: badge, number, label, meter, message, advice. Rising severity adds **more filled area**:

| State | Card | Badge | Text |
|---|---|---|---|
| ok | black, 3px white outline | `check-circle`, white text | white |
| warn | black, 6px `--warn` outline | full-width `--warn` band flush to the card edges, 56px high, `alert` 32px, black text | white |
| danger | **whole card `--danger-fill`**, 6px white outline | full-width white band, 56px high, `alert-octagon` 32px, black text | all white, including label and scale |
| empty | black, 3px dashed `--fg-muted` outline | `info`, white text | white, plus its one button |

- Badge text `--t-lg`, 600. Number `--t-hero`. Message `--t-lg`. Advice `--t-md` with a 24px `info` icon and no box.
- Nothing else on Today may be larger than the status number, except the page title when the state is ok. **When warn or danger is active, the title drops to `--t-2xl`** (`render()` adds `.page-title--quiet` when `S.band()` is `warn` or `danger` and the view is Today).
- Meter (`.meter`): 20px track, black fill, 3px white outline. Fill: ok white, warn `--warn`, danger white. `meter--brand` fills with `--accent`. The scale line always shows `0 kg` and the limit.
- At 320 x 568 with danger, the badge, number, label and limit must show above the app bar. If not, reduce the gaps, never the number.
- Empty button colour: `weigh` uses weight, `session` uses dialysis.

## 4. Page frame

**Header** (`.app-header`): sticky, black, 64px plus safe area, no border. Seal 40px on a white square, `SKTIDVO` at `--t-sm` 600, sync badge, gear. The name becomes a `p.app-header__title`; keep `#syncBadge` and `#btnSettings`. The institute name moves to the line above the page title.

**Page title**: `render()` adds it before the view: institute name (`app.sub`, `--t-xs`, muted), then `h1.page-title` with `nav.*`, or `welcome.title`. Weight 300, line height 1.1, bottom margin 16. It scrolls away. `text-transform: lowercase` goes on `.page-title` **only**. Everything else keeps its case. The visible title replaces the `h2` in `viewMeds` and `.welcome__title`.

**App bar** (`.nav`): fixed to the bottom, full viewport width, `--surface`, six equal items inside `--shell-max`, 64px high plus safe area. Icon 24px above an **always visible** label (`--t-xs`; 13px below 360px; no ellipsis).
| State | Look |
|---|---|
| Normal | `--fg-muted` icon and label |
| Current | 4px white bar on top, section fill, white icon and label at 600 |
| Pressed | white fill, black icon and label |
| Focus | ring inset 3px, inside the item |

No "..." menu and no circles around icons. On the Settings page no tab is current; the gear shows as current instead (white fill, black icon). At 320px each item is 53px wide: see Risks.

**Main**: side padding `--margin`; bottom padding 64px + 48px + safe area. Non-Today pages: 720px maximum, left-aligned to the shell margin.

## 5. Components

**Focus, all controls**: `outline: 3px solid var(--focus); outline-offset: 3px`. The gap keeps it separate from the control's own white outline. Never remove it.
**Hover** only inside `@media (hover: hover)`. **Disabled** uses `--disabled`, never opacity.

### Buttons and inputs
| Component | Normal | Pressed | Disabled |
|---|---|---|---|
| `.btn--primary` | `--accent` fill, 3px white outline, white 600 text | white fill, black text | transparent, `--disabled` outline and text |
| `.btn--ghost` | transparent, 3px white outline, white text | `--accent` fill, white text | same |
| `.btn--danger` | transparent, 3px `--danger` outline, `--danger` text, `trash` or `x` icon | `--danger-fill`, white outline and text | same |
| `.row__btn`, `#btnSettings`, `.cal__navbtn`, `#sheetClose` | 56 x 56, no outline, white 24px icon | white fill, black icon | `--disabled` icon |
| `.linklike`, toast action | white underlined text, 56px high | white fill, black text | not used |
| `.drink` | flat `--accent` tile, minimum 112px high; icon 32, name `--t-md` 600, mL `--t-xs`; 2 columns, 4 from 768 | as home tiles | not used |

- `.btn`: minimum 56px high, padding 12 24, icon 24px, label may wrap. Full width on phones; from 768 a lone button is 354px wide.
- `.btn-pair`: two equal columns; one column below 360px. Gap is always 12 or more.
- Busy: the button is disabled and keeps its label.

**Text, number, date, time, select (`.input`)**: `--input-bg` fill, 3px outline of the same colour, black `--t-lg` text, 56px high. Add `.form-group select`.
| State | Look |
|---|---|
| Focus | white fill, white outline, focus ring |
| Error | 6px `--danger` left bar plus the `.err` line below: `alert` icon + text, `--danger`, `--t-md` |
| Disabled | `--disabled` fill, black text |
| Empty | `--placeholder` example text; the label is always visible above |

`.input--big`: 36px, centred, 72px high. `.field-row`: one column below 360px. `.req` is `--danger`.

**Checkbox and checklist** (`#mHold`, `.chk-item`, `.med-check-btn`): 32px square in a 56px target, 3px white outline, black inside. On: white square with a black check. The whole row is the target. Done text stays full strength with a strike-through; medicines are never struck through. Give `.chk-item` and `.med-check-btn` a real checked state (`role="checkbox"`, `aria-checked`, keyboard) and keep `data-toggle-chk` and `data-toggle-med`.

**Toggle switch**: the app has none today. If one is needed, 72 x 32 track, 3px white outline, accent fill when on, white 12 x 32 thumb, visible on or off text.

**Segmented (`.seg`, tabs, weekdays)**: separate boxes, 8px gap, no tray. Off: 3px white outline, white text. On (`aria-pressed` or `aria-selected`): white fill, black 600 text. Pressed: `--accent` fill. Weekdays: seven boxes, wrapping to 4 + 3 below 480px.

### Content
| Component | Spec |
|---|---|
| `.card` | No box: black, no border, padding 0, bottom margin 32. Heading `--t-lg` with a 24px white icon |
| `.section-title` | `--t-lg`, 600, white, margin 32 0 12 |
| `.row`, `.med-row`, `.lab` | No divider or box. Minimum 72px, 12px padding top and bottom. Title `--t-md` 600, sub-line `--t-xs` muted, value right at `--t-lg`. `.row__icon`: 40px `--accent` square, white icon. Tappable rows press like tiles |
| `.med-row--taken` | Same text at full opacity; the checked box shows the state |
| `.fitem` | As a row with 3px white outline; chosen: 3px `--accent` bar at left, white fill, black text |
| `.stat` | No box. Number `--t-2xl` 350, key `--t-xs`. Over: `alert` + text in `--danger` |
| `.empty` | Left-aligned 48px muted icon, then `--t-md` text. No box |
| `.banner` | 3px outline, black fill, 24px icon, `--t-md` text, action below the text at full width. Info: `--fg-muted` outline. `data-tone="warn"`: `--warn` outline and icon, white text |
| `.chip`, `.med-tag` | 3px outline, `--t-sm` 600, always icon + text. Pending `info` white; approved `check-circle` white; rejected `x` `--danger`; hold and low BP `alert` `--warn` |
| `.dbar` | As `.meter`, 16px. ok `--accent`; warn `--warn` with an `alert` icon beside the value; danger `--danger` with the existing `.dnut__warn` line at `--t-md` |
| `.rule`, `.pending`, `.limits`, `details` | `.rule`: 3px muted outline. Others: no box, 24px gap. `summary` 56px high with a white icon |
| `.fstatus--busy` | five 6px white dots in a row; motion from Agent 5; the text stays |
| `.scan` | 3px white outline |

### Sheets (WP panels)
- Full-width panel attached to the bottom, `--surface`, 3px white top border, padding 16 `--margin` 24 plus safe area, maximum height 92dvh, scrolls inside. From 768: 560px wide, centred, 3px white outline on three sides.
- Head: title `--t-xl` in its own case, 56px close button at right. Hide `.sheet__grip`.
- The accent is the page the sheet opened from. Drinks use fluid, and so on.
- Scrim: `rgba(0,0,0,.6)`, no blur. Keep `#sheet`, `#scrim`, `#sheetClose`, focus trap (visible, enabled controls only) and Escape.
- Short viewport with the keyboard open: the panel scrolls; the primary button is not pinned.

### Toast
Full-width strip 8px above the app bar, 560px maximum. White fill, black `--t-md` text, 24px icon, 56px action. Phones put it at the top; here the bottom keeps Undo in reach and never covers the status card. 
- **Sheet open:** toasts move into the sheet, above its title, in normal flow. They cover no field or button, and focus and screen readers can reach them. When the sheet closes they go back to the strip.
- **Low-BP warning:** `alert` icon, stays until Close, one copy only. A repeat replaces the old copy, so it is announced again.
- **200% text on a phone:** the action moves under the message.

### Sync badge (`#syncBadge`)
56px high, no outline, 24px icon, `--t-xs` label that wraps to two lines, 9.5rem maximum.
| `data-tone` | Look |
|---|---|
| `ok`, `info` | white icon and label |
| `off` | muted icon and label |
| `warn` | 3px `--warn` outline, `--warn` icon, white label |

`#syncStatusLine` follows `.banner` with the same tones.

### Charts (black, flat, own section colour)
| Chart | Spec |
|---|---|
| `.chart-card` | `.card` as a button; 3px white outline on hover; pressed as a tile |
| `.minibars` | 120px high, bars `--accent`, square corners (`rx="0"`) |
| Bar over the limit | `--danger` fill with a 4px white cap. Add a legend entry: `alert` icon + `fluid.over`, shown only when such a bar exists |
| `.spark` | 140px high, 4px `--accent` line, 5px white dots |
| `.spark__dry`, limit line | 3px dashed `--fg-muted`, named in the legend with its value |
| `.chart-legend` | `--t-xs`, muted, 16px square keys |
| Fewer than 2 points | Today omits the chart; the Weight page shows `.empty` |

### Month calendar (calendar colour)
Heading `--t-lg`; previous and next buttons 56px. Seven columns, 2px gap, square cells, `--t-md`. Dates are not buttons.
| Cell | Look |
|---|---|
| Plain | white on black |
| Dialysis day | `--sec-calendar` fill, white 600 |
| Today | white fill, black 600 |
| Today and dialysis day | white fill, 4px `--sec-calendar` inner border |
| Logged | 12 x 4px bar at the bottom: white, or black on a white cell |

The legend uses the same shapes. Set `--accent: var(--sec-calendar)` on this card and on the next-dialysis card in `viewSession`.

### Splash, welcome, install, Google
- **Splash**: black, 120px seal on a white square, centred. `theme-color`, manifest `background_color` and `theme_color` become `#000000`; `color-scheme` meta becomes `dark`.
- **Welcome gate**: no header controls or app bar. Order: title, building (flat 3D model, 16:9, no border, on black), language boxes, value line, primary sign-in, ghost skip, privacy line and link. Offline: sign-in is disabled with its existing text. Left-aligned. Phones: one column, building to both screen edges. From 1200px, and on landscape tablets (from 768px) and phones: building left, the rest right (400px from 1200px).
- **Google sign-in slot** (`.gis-slot`): the app uses its own primary button. If Google's button is ever rendered here, leave its look unchanged, centred, minimum 56px slot height, 24px from other buttons.
- **Install popup**: a normal sheet. Primary `#btnInstallNow` when available, otherwise the hint; ghost `#btnInstallLater`.

## 6. Per screen
| Screen | First | Primary button | Notes |
|---|---|---|---|
| Fluid | mL left or over, as two stats | none; the drink tiles are the actions | over: `alert` + text in `--danger` above the fold |
| Weight | chart | `#btnWeigh` | history as rows |
| Meds | groups by time | `#btnAddMed`, below the title | hold tag stays visible |
| Diet | today's nutrients | `data-diet="add"` | custom foods and labs follow |
| Dialysis | next-dialysis card | `#btnSession` | then checklist, BP, history. An empty status card replaces the primary when no session exists |
| Settings | language | `#pSave` | all other buttons there become ghost; sync, export and calendar included |
| Sync and clinician | status line | sign in, or sync now | a separate group inside Settings: exception to one primary |

## 7. Print
Black on white, as now. In `@media print` reset `:root`: `color-scheme: light`; `--bg`, `--surface`, `--surface-2`: `#FFFFFF`; `--fg`, `--fg-muted`, `--border`, `--ok`, `--warn`, `--danger`: `#000000`. Status and tiles print as white boxes with a 1px black outline, keeping icon and text. Hide `.nav`, `.app-header`, `.btn`, `.drinks`, toasts, sheets and scrim. Cards get `border: 1px solid #999`. Nothing may depend on a printed fill: selected options are black on white with a 6px outline and underline, ticks are black on white, and in the calendar a box is a dialysis day and an underline is today.

## 8. Risks and checks
- **320px app bar**: six tabs give 53px each, below the 56px target width but above the 44px floor. Height is 64px. Six visible labels cannot reach 56px at this width in one row.
- **Selawik**: confirm tabular figures and the glyphs `— · … ≥` before release. If `tnum` is missing, numbers may shift slightly.
- **Low BP advice**: resolved, see Toast.
- **Offline banner** (`#offline`) is removed by the first render. Existing bug; the sync badge still shows offline.
- Check at 200% text size, in all three languages, at 320, 390, 768 and 1440.
