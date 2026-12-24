# Motion

Files: `css/motion.css` (tokens, animations, reduced-motion gate), `js/ui/motion.js` (press, page entrance). Independent code, no dependency. Contract: `research/FEATURE_REVIEWS.md`.

| Motion | Trigger | Time | Why | Reduced motion |
|---|---|---|---|---|
| Tilt | pointer down on any `button` or `[data-tilt]` | instant, 100ms return | shows which control was pressed | colour only |
| Page rises from the bottom | `go()` to a different view | 400ms | shows a new page opened | none |
| Loading ring + logo heartbeat | app opening | 1.5s loop, shown for at least one turn | the app is opening | still logo, 700ms |
| Building rises and turns once to face the patient (pre-rendered WebP, `lumia/building/`) | app opening on the welcome page, after the splash | 1.4s, once | shows the place this app is for | still, last frame |
| Sheet up 200px, 8px overshoot; scrim fade | `openSheet()` | 350ms; 200ms | shows a layer on top | none |
| Toast up 16px | `toast()` | 200ms | draws the eye to Undo | none |
| Five dots | food search running | 2s loop | shows it is working | static dots |
| Splash fade | boot done | 200ms | avoids a hard cut | instant |

Enter and Space give the pressed colour without tilt. A mouse press released outside the button is cancelled: `motion.js` drops that one click, because WebKit fires it even after pointer capture is released. Keyboard and scripted clicks are never dropped. Sheets close instantly. Browser Back, Forward and store re-renders do not animate. The page title stays still so it can be read at once.

## Welcome building
- The hero is hidden while `#splash` exists (`css/motion.css`): a hidden image does not start, so the move is not lost behind the splash.
- `viewWelcome()` uses the animated file only while `#splash` exists, else the still. Language, online/offline, sync and return visits do not replay it.
- Reduced motion gets the still through `<picture>`.

## Integration
**index.html**, between `views.css` and `print.css`:
```html
<link rel="stylesheet" href="css/motion.css">
```
**js/main.js**, import, then in `boot()` after `document.addEventListener('click', onClick);`:
```js
import { wireMotion } from './ui/motion.js';
wireMotion();
```
**js/router.js**, import, then the start of `go()`:
```js
import { enterView } from './ui/motion.js';

const prev = view;
view = VIEWS[name] ? name : 'today';
location.hash = '#' + view;
render();
if (view !== prev) enterView();
```
**js/ui/sheet.js**: no change.
**sw.js**, in `SHELL`; also set `CACHE` to `sktidvo-v36` here and in `tests/sw.test.js`:
```js
'./css/motion.css',
'./js/ui/motion.js',
```
**css/layout.css, components.css, views.css**: replace every `:active` once with `:is(:active, .is-press)`. Without this, Enter shows no pressed colour:
```sh
perl -pi -e 's/:active/:is(:active, .is-press)/g' css/layout.css css/components.css css/views.css
```

## Keep true
- No `transform`, `perspective` or `filter` on `body`, `.shell` or `.main`.
- No `transition` on a button's `transform`, and no `:active` scale: edge taps get lost.
- The solid `box-shadow` on `.sheet` is needed. It fills the gap during the overshoot and is off screen at rest.
- Do not add `overflow-x: clip` to `.main`. It is not needed and would cut the tile focus ring.
