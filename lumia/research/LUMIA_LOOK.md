# The Lumia look: build notes

Researched 2026-12-23. `[S1]` = source ID in SOURCE_LEDGER.md. **Derived** = my arithmetic or measurement. **Advice** = recommendation, not Microsoft's rule.
Target era: **Windows Phone 8.0** (three tile sizes, four columns, full-width grid).

**Units.** Phone numbers below use the classic 480-wide canvas. Microsoft's tile art is on a 768-wide canvas: divide by 1.6. On a 390 CSS px screen, multiply 480-canvas numbers by 0.81.

## 1. Start screen

| Item | 768 canvas [S1] | 480 canvas (derived) | Share of width | At 390 CSS px |
|---|---|---|---|---|
| Small tile | 159 x 159 | 99 x 99 | 20.7% | 81 |
| Medium tile | 336 x 336 | 210 x 210 | 43.75% | 171 |
| Wide tile | 691 x 336 | 432 x 210 | 90% | 351 x 171 |
| Gutter, both directions | 19 (691 - 2 x 336) | 12 | 2.5% | 10 |
| Side margin | 38.5 | 24 | 5% | 19.5 |

- Four small columns. Medium = 2 x 2 small, wide = 4 x 2. Ratios 1:1, 1:1, about 2.06:1. A half-scale WP8 screenshot measured 12 px margins and 5-6 px gutters, matching the derived 24 and 12 [S5].
- WP8.1 showed six small columns on some screens, with photos behind tiles [S6]. WP7 had two columns and a wide empty strip at right with a round arrow [S7]. Do not mix eras.
- Page is pure black `#000000`; tiles are flat, square-cornered, one solid colour, no border or shadow [S5, S13].
- **Text:** app name bottom-left, white, one line, 19 px inset (12 on 480) [S2, S3]. It is mixed case, as in "Local Scout"; page titles are lowercase, tile names are not [S5].
- **Icon:** plain white, flat, centred. Medium icon box 130 x 202 of 336; small 70 x 110 of 159 [S2]. Small tiles have no name [S2].
- **Live count:** large light numeral to the **right of the icon**, 19 px gap (13 on small) [S2]. Photo tiles instead use a 59 x 59 black circle, top-right [S3].
- **Wide tile:** one large line, then smaller lines, top-left; name bottom-left; small icon and count bottom-right [S2]. This suits a "today" summary.

## 2. Accent colours

Hex: Microsoft's WP8 table [S4]. Contrast computed with the WCAG 2.x formula. "Darkened" scales RGB evenly until white text reaches the target. These darkened values are mine, not Microsoft's.

| Colour | Official | White text | Black text (= tile against black page) | Darkened for white 4.5 | Darkened for white 7 |
|---|---|---|---|---|---|
| Lime | `#A4C400` | 2.01 | 10.47 | `#6B7F00` | `#505F00` |
| Green | `#60A917` | 2.92 | 7.19 | `#4B8512` | `#38640D` |
| Emerald | `#008A00` | 4.53 | 4.64 | as is | `#006800` |
| Teal | `#00ABA9` | 2.84 | 7.40 | `#008483` | `#006462` |
| Cyan | `#1BA1E2` | 2.90 | 7.24 | `#157EB2` | `#0F5F85` |
| Cobalt | `#0050EF` | 6.19 | 3.39 | as is | `#0049DC` |
| Indigo | `#6A00FF` | 6.87 | 3.06 | as is | `#6800FC` |
| Violet | `#AA00FF` | 5.06 | 4.15 | as is | `#8A00D0` |
| Pink | `#F472D0` | 2.57 | 8.16 | `#B35499` | `#873F73` |
| Magenta | `#D80073` | 5.04 | 4.17 | as is | `#AF005D` |
| Crimson | `#A20025` | 8.19 | **2.56** | as is | as is |
| Red | `#E51400` | 4.74 | 4.43 | as is | `#B30F00` |
| Orange | `#FA6800` | 2.98 | 7.05 | `#C75300` | `#963E00` |
| Amber | `#F0A30A` | 2.11 | 9.95 | `#A06C06` | `#785105` |
| Yellow | `#E3C800` | 1.68 | 12.53 | `#867600` | `#665900` |
| Brown | `#825A2C` | 6.09 | 3.45 | as is | `#765128` |
| Olive | `#6D8764` | 3.96 | 5.30 | `#657D5D` | `#4C5E46` |
| Steel | `#647687` | 4.68 | 4.48 | as is | `#4D5A68` |
| Mauve | `#76608A` | 5.51 | 3.81 | as is | `#645175` |
| Taupe* | `#87794E` | 4.31 | 4.88 | `#83764C` | `#635839` |
| Sienna* | `#A0522D` | 5.62 | 3.74 | as is | `#8A4626` |

\* Microsoft's WP8 table lists **Sienna**, not Taupe. Taupe's hex comes from Qt's Universal palette [S10]; when it reached phones is unverified. Microsoft's Pink row disagrees with itself (RGB 244,141,208 against hex F472D0 = 244,114,208); the hex is used here.

**The constraint that decides the palette (derived).** White contrast x black contrast is always 21. If white text on a tile exceeds 7:1, that tile is below 3:1 against the black page. The "7" column therefore misses the 3:1 boundary rule, by about 0.02 for most colours and by 0.44 for Crimson. **Advice:** use the 4.5 column, put only large labels and numbers on tiles, and keep 18 px body text on black. If body text must sit on a tile, use black text on the undarkened Lime, Green, Teal, Cyan, Pink, Orange, Amber or Yellow (all at least 7:1). That is less authentic, since tiles used white text.

**Advice:** the darkened colours at 4.5 all have nearly equal lightness, so hue alone separates them. Every tile needs its icon and name.

Neutrals: page `#000000`; app bar and dialogs `#1F1F1F` (white on it 16.48); secondary text white at 60% (7.37 on black); disabled white at 40% (3.66) [S11].

## 3. Type

Segoe WP Light, Semilight, Regular, Semibold. Sizes on the 480 canvas: 18.667 small, 20 normal, 22.667 medium, 25.333 medium-large, 32 large, 42.667 extra-large, **72 page title**, 186.667 huge [S8].

- Page header: small semibold app name (usually all caps), then a 72 px **semilight lowercase** title directly below, left-aligned [S8, S9]. 72 becomes 58 at 390 px wide.
- Pivot headers: 72 px, inactive ones at 40% opacity [S11]. Panorama section header: 66 px [S11].
- Hierarchy comes from size and weight, not boxes. Headings have no background, border or underline [S12].
- **Advice:** the app's 18 px body minimum wins over scaled phone sizes. Keep thin weights for text of 32 px and up.

**Font to self-host: Selawik**, Microsoft's open replacement for Segoe UI, **SIL OFL 1.1** [S14]. Release 1.01 already includes WOFF2 in Light, Semilight, Regular, Semibold and Bold, about 14.5 KB each [S15]. Covers Latin, so English, Cebuano and Tagalog fit; confirm the peso sign, arrows and maths symbols in use. Known gaps: missing kerning, weak hinting [S15]. Alternatives, both OFL: **Open Sans** (300-800) and **Source Sans 3** (200-900) [S16].
Stack (advice): `"Selawik", "Segoe WP", "Segoe UI", "Open Sans", system-ui, sans-serif`. Do not ship Segoe files.

## 4. Inner pages (480 canvas)

| Part | Spec |
|---|---|
| Margins | 24 from the left edge; spacing in multiples of 12 [S12] |
| Button | Transparent, **3 px white outline**, radius 0, semibold, 12 px invisible touch margin [S17, S18] |
| Button pressed | WP7: inverts to white fill, black text [S17]. WP8: fills with accent, white text [S18]. Instant, no fade |
| Text box | 3 px border, white at 75%, black text; focused fill is solid white [S11, S17]. Focused border colour unverified |
| Toggle | 89 x 34 track: 3 px white outline, 4 px black inset, accent fill when on; 28 x 38 block thumb including 4 px black edges; travels 69 [S19] |
| Slider | WP7: 6 px flat bar, accent fill over 20% white track; thumb is a thin block [S17] |
| Checkbox, radio | White outline square or circle, dark mark on light theme, label at right [S9] |
| App bar | 72 high at the bottom; white icons in thin circles; "..." at right reveals labels; menu text lowercase [S20]. Icon image 48 x 48, glyph 26 x 26 [S21] |
| List | Large text line, smaller grey line under it, no dividers or cards (screenshot reading, not a spec). Press = tilt [S12] |
| Busy | Five 4 x 4 dots cross the screen, 0.2 s apart, in a 4.4 s loop [S19] |
| Dialog | Full-width `#1F1F1F` panel at the **top**, page dimmed with 60% black; 32 px semibold title, 22.667 px body, two half-width buttons [S19] |
| Toast | Accent-coloured strip: small icon, bold title, plain text, about 10 s [S22]. Top placement is from general knowledge, unverified |

Conflict with the brief: phones used a hardware Back button and banned on-screen ones [S12]. This web app must keep its visible navigation. Style the bottom bar as an app bar, with **labels always shown**.

## 5. Motion

ExponentialEase 6 fits `cubic-bezier(.16,.912,.325,1)` for ease-out (maximum error 0.004, computed) and `cubic-bezier(.675,0,.84,.088)` for ease-in.

| Move | Published figures |
|---|---|
| **Tilt** | Max 0.3 rad (17.2 deg) total; 25 px push back. Release: wait 200 ms, return over 100 ms [S23] |
| **Turnstile forward** | Old page out 0 to 50 deg, 250 ms ease-in; new page in from 80 deg, 350 ms ease-out; hinge at left edge [S24, S25] |
| **Turnstile back** | Out to 80 deg, 250 ms; in from 50 deg, 350 ms [S24] |
| **Feather** (tiles leave one by one) | Same angles; 40-50 ms between items [S26] |
| **Slide up / down** | 200 px plus fade; in 350 ms, out 250 ms [S24] |
| **Swivel** (dialogs) | In from 45 deg about the horizontal axis, 350 ms; out to 90 deg, 250 ms [S24] |
| **Continuum** | Page scales .5 to 1 in 350 ms; tapped item moves separately; out 120-152 ms [S27] |

- Tilt per axis simplifies to `17.2deg x (touch position - 0.5)`, so at most **8.6 deg per axis**. The pressed point sinks away. Push is 25 px at centre and 0 at corners (derived from [S23]).
- **Sign trap:** copied XAML angles need flipping in CSS. Forward-in is `rotateY(+80deg)`, forward-out `rotateY(-50deg)`, as WinJS has it [S27].
- Principle: entering eases to a stop; leaving builds, then flies off. Motion is flat, "2.5D", with no lighting or thickness [S28].
- **Not found:** press-in duration for tilt (the Toolkit applies it at once), the OS shell's own internal timings, a published Start-tile-to-app specification, or any spring in WP motion. The brief's "springy sheets" is an addition; keep overshoot small.
- Under reduced motion: no rotation or travel; use an instant colour change.

## 6. Do / don't

| Do | Don't |
|---|---|
| Black page, flat solid tiles, radius 0 | Shadows, gradients, glass, rounded cards |
| One equal gutter everywhere, edges aligned | Uneven gaps or centred, floating tiles |
| Mix medium and wide tiles | A uniform grid of identical squares |
| Name bottom-left, white icon centred | Centred names, emoji, multicolour icons |
| Huge light lowercase page title | Bold or title-case page headings |
| Let type and space group content | Boxes around every group; hairlines everywhere |
| Outlined buttons that fill on press | Pill buttons |
| Tilt toward the finger, quick exit | Bounce on every element, flipping tiles (brief) |
| Keep medical warnings in sentence case with icon and text | Lowercasing medical text, drug names or units |
| Reserve one hue for warnings, off all tiles | Red or Crimson as a section colour |

**Open for the designer:** the current warning colour `#7A0E3E` was built for light backgrounds and needs replacing on black.
