# Constitution — non-negotiables

1. **Contrast** (WCAG 2.x, computed by `contrast.mjs`, never guessed)
   - Body text ≥ 7:1 on its background.
   - Muted text ≥ 4.5:1; button labels ≥ 4.5:1 on their fill.
   - Component boundaries (cards, controls) and focus rings ≥ 3:1 against adjacent colour (1.4.11).
2. **Size**: body 18px; tap targets 56px (44px absolute floor for secondary icon buttons).
3. **Light theme only.** No dark tokens, no `prefers-color-scheme: dark` block, no theme picker UI. A stored `profile.theme` value stays harmless (ignored, still validated by store).
4. **Motion**: animate transform/opacity only; 60fps; no flashing (nothing > 3 flashes/s, no luminance strobing). `prefers-reduced-motion: reduce` disables ALL decorative motion (header blobs, entrances, pulses).
5. **Three-colour palette**: sky blue, polar white, hot pink (+ neutral ink). No green, amber or red. Status: ok = sky blue; warn/danger = deep magenta #7A0E3E (darker than button pink #C2185B, 1.82:1 lightness gap), ALWAYS with alert icon + text label, shown as outlined/tinted badge or bar — never a filled button shape. Warn vs danger differ by icon + label + bar fill (warn striped light, danger solid). Pink FILL is reserved for buttons/primary actions.
6. **No invented clinical content**: theme work changes presentation only — no new limits, advice, thresholds or copy.
7. **Offline-safe**: system font fallback; no new runtime network dependency.
8. **Scope**: token-first; preserve uncommitted diet feature work; mirror to `www/`; no icon PNG changes; no commits.

## Amendment 1 (2026-12-23, user-authorized)
The Lumia tile UI replaces the look defined above. The original text stays as the record.
- **Rule 3 (light theme only): superseded.** One fixed black theme. Still no theme picker, and a stored `profile.theme` value is still ignored.
- **Rule 5 (three-colour palette): superseded.** One fixed colour per section. Warning colours are never used for a section. Warnings still always carry an icon and text.
- **Clay surface recipe: superseded.** Flat, square tiles with no clay shadows, gradients or rounded corners.
- Rules 1, 2, 4, 6 and 7 stay in force.

Current design: `lumia/DESIGN.md`, as amended by `lumia/TASTE_REVIEW.md` (the review wins where they differ). User decisions: `lumia/BUILD_BRIEF.md`.
