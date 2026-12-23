# Feature reviews: tilt press and page/sheet motion

Agent 11, 2026-12-23. Sources: FEATURE_APPROACHES.md, REPOSITORIES.md, SOURCE_LEDGER.md (S-numbers). Upstream sources were not reopened; their facts come from Agent 15.
**Tested** = headless Chromium 156 on a scratch page and a patched scratch copy of this app, 320 x 640 unless stated. App files were not edited.

## Verdict
- **A:** delegated pointer tilt with CSS variables. Needs two additions, or taps near button edges are lost.
- **B:** incoming turnstile, forward direction only, on `.view`, started by navigation and never by `render()`. Sheets slide up 200px with an 8px overshoot and close instantly.
- Both: independent code. No dependency, no copied source, no attribution needed.
- Research gate: **READY**.

## A. Tilt press

| Approach | Fit with this code | Result |
|---|---|---|
| Delegated listener + variables (S23 formula) | One listener on `document` survives every `innerHTML` render | **Use**, with the fixes below |
| `:active` scale (S27) | No JS, but no tilt. The app's current `.97` scale already loses mouse clicks at edges | Rejected, even as a fallback: use a colour change |
| Listeners per component (S29) | Must be re-bound after each render; its Z sign is reversed (REPOSITORIES.md) | Rejected |

**Signs: tested correct.** On a 171px tile each pressed corner sinks about 10.5px (x plus y) and the opposite corner rises about 3.5px. A centre press sinks evenly.

**Lost taps: the main finding.** Tilt shrinks the button away from the finger, so release lands outside it. Hits out of 16 presses, 1 to 8px inside the edge:

| Case | Touch | Mouse |
|---|---|---|
| Scratch page, no effect | 16 | 16 |
| Scratch page, tilt with a 100ms CSS return, 171px tile | **7** | **7** |
| Same, 288px wide tile | **5** | **5** |
| App today, `.97` scale | 16 | **10** |
| App, contract below | 16 | 16 |
| App, contract without mouse capture | 16 | **10** |

Fixes: remove the transform immediately on `pointerup` and play the return with `element.animate()`; call `setPointerCapture` for mouse. Capture alone did not help touch.

## B. Page change and sheets

| Approach | Fit with this code | Result |
|---|---|---|
| Incoming turnstile, +80deg to 0 (S24, S27) | One element, data already rendered | **Use** |
| Back from -50deg | Right edge swings toward the viewer: page 343px wide at -25deg on a 320px screen. `hashchange` cannot tell Back from Forward | Rejected |
| Out then in, 600ms (S24) | `render()` destroys the old screen at once; needs a clone and delays data | Rejected |
| Feathered tiles (S26) | About 350ms extra for eight tiles (Agent 15's estimate) | Rejected |
| Continuum (S27) | Three moving parts, same clone problem | Rejected |
| View Transitions | Not a Windows Phone effect; not tested | Rejected |
| Sheet exit animation | `#sheet` is also a state flag (`main.js`), and `openSheet()` calls `closeSheet()` first | Rejected: close instantly |

**Today's app replays motion:** one plain `render()` started 8 animations on Today. The contract starts 0. A re-render 100ms into a page change shows the finished page and does not restart.

**Fixed positioning:** animate `.view` only. `.nav` sits in `.shell`; sheets and toasts sit in `body`, so they are not descendants. Never put `transform`, `perspective` or `filter` on `body` or `.shell`. Tested: the nav moved 0px.

## Contract
Files follow ORCHESTRATOR.md: Agent 5 owns `css/motion.css` and `js/ui/motion.js`; the Integrator adds the hooks. This is the code that was tested, except where marked.

### `css/motion.css`
```css
.main { overflow-x: clip; }
.view.is-entering { transform-origin: 0 40vh; animation: turnstileIn 350ms cubic-bezier(.16,.912,.325,1); }
@keyframes turnstileIn {
  from { transform: perspective(600px) rotateY(80deg); }
  to   { transform: perspective(600px) rotateY(0deg); }
}
.is-tilt {
  transition: none !important;
  transform: perspective(600px) translateZ(var(--tz)) rotateX(var(--rx)) rotateY(var(--ry)) !important;
}
.sheet { animation: sheetUp 350ms cubic-bezier(.16,.912,.325,1); box-shadow: 0 32px 0 var(--surface); }
@keyframes sheetUp {
  from { transform: translate(-50%, 200px); opacity: 0; }
  70%  { transform: translate(-50%, -8px); opacity: 1; }
  to   { transform: translate(-50%, 0); }
}
@media (prefers-reduced-motion: reduce) {
  .view.is-entering, .sheet, .scrim { animation: none !important; }
  .is-tilt { transform: none !important; }
}
```
- The sheet's solid shadow is meant to fill the 8px gap under it during the overshoot (gap measured, fill not checked by eye). Keep it.
- `.is-press` is the colour hook for touch, mouse, Space and Enter. Pair it with each `:active` rule in DESIGN.md. Colours are not tested here.

### `js/ui/motion.js`
```js
const SEL = 'button:not(:disabled), [data-tilt]';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let el = null;

function release(ease = true) {
  if (!el) return;
  const t = el; el = null;
  const from = getComputedStyle(t).transform;
  t.classList.remove('is-tilt', 'is-press');      // untransformed at once, so the tap still hits
  if (!ease || calm.matches || from === 'none') return;
  setTimeout(() => t.isConnected &&
    t.animate([{ transform: from }, { transform: 'none' }], { duration: 100, easing: 'ease-out' }));
}

function press(e) {
  if (!e.isPrimary || e.button) return;
  const t = e.target.closest?.(SEL);
  if (!t) return;
  release(false);
  const r = t.getBoundingClientRect();
  const x = (e.clientX - r.x) / r.width, y = (e.clientY - r.y) / r.height;
  const k = Math.min(1, 180 / Math.max(r.width, r.height));   // smaller angle on wide buttons
  t.style.setProperty('--rx', `${(.5 - y) * 17.2 * k}deg`);
  t.style.setProperty('--ry', `${(x - .5) * 17.2 * k}deg`);
  t.style.setProperty('--tz', `${-25 * k * (1 - Math.abs(x - .5) - Math.abs(y - .5))}px`);
  t.classList.add('is-tilt', 'is-press');
  el = t;
  if (e.pointerType === 'mouse') t.setPointerCapture(e.pointerId);
}

export function wireMotion() {
  document.addEventListener('pointerdown', press);
  document.addEventListener('pointerup', () => release());
  document.addEventListener('pointercancel', () => release());
  document.addEventListener('scroll', () => release(), { capture: true, passive: true });
  document.addEventListener('keydown', e => {
    if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
    const t = e.target.closest?.(SEL);
    if (!t) return;
    release(false); el = t; t.classList.add('is-press');
  });
  document.addEventListener('keyup', () => release());
  addEventListener('blur', () => release(false));
}

/** Call after render(), only when the view really changed. */
export function enterView() {
  document.querySelector('#main .view')?.classList.add('is-entering');
}
```

### Hooks
```js
// router.js
import { enterView } from './ui/motion.js';
// in go(name)
const prev = view;            // before view is reassigned
render();
if (view !== prev) enterView();
// main.js, in boot()
wireMotion();
```
Browser Back and Forward run `setView(); render()` in `main.js`, so they change instantly. That is acceptable. To animate them, call `enterView()` after that `render()` (not tested).

### Must be removed, or the contract fails
1. `.view { animation: viewIn }`, `.view:not(.view--today) > .card { animation: cardUp }`, and every `.today-col` animation and delay, **including `opacity: 0`**, which would otherwise leave Today blank.
2. Every `transform` in a button's `transition`. With `.btn`'s 120ms transform transition left in, touch hits fell to 7 of 16 (that run still had rounded corners, which also cost some hits).
3. Every `:active { transform: scale() }`, and hover `translateY` on pressable cards.

## Risks
- **iOS Safari, Firefox and real phones: not tested.** Edge taps on an iPhone are the first thing to check.
- Frame rate on low-end phones not measured. If it stutters, drop the turnstile before the tilt.
- `overflow-x: clip` support in old browsers not checked. Forward-only turnstile did not overflow without it, so it is only a safeguard.
- A store update during a press replaces the button, so its return is cut short. Harmless.
- Comfort for elderly users is a judgement, not tested. The angle shrinks on wide buttons and nothing waits for motion.
- **Test trap:** in some scratch runs, including the unmodified app, the splash was still up after 3 seconds and clicks did nothing. Cause not found; it may be the scratch server. Tests must wait for `#splash` to go. If it recurs on the real server, treat it as a bug.

## Validation
Already passing on the scratch copy: no sideways scroll during a page change at 320, 390, 768 and 1440; focus lands on `#main` after `go()` and on the first field in a sheet; scrolling from a button leaves nothing tilted; Space opens the sheet; no page errors; reduced motion gives no tilt and no sheet travel (0.01ms leftovers from the existing global rule may still be listed as animations).

Repeat after integration, and add:
1. Edge taps, 1 to 8px inside, on a tile, wide button, nav item and sheet button: 16 of 16 for touch and mouse.
2. Log a drink and tick a medicine: 0 animations start in `#main`.
3. Double-tap a tile, and press Back during the animation.
4. Enter key gives a visible colour change.
5. Print output has no transform.
6. iPhone Safari and a low-end Android phone.
