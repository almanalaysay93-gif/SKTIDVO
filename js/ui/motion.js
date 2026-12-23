/* ui/motion.js — press tilt and page entrance. Styles and the reduced-motion
   gate are in css/motion.css. Nothing here delays a click; only the click of a
   press that was slid off its button is dropped. No DOM access on import: the
   tests load modules in Node. */

const PRESSABLE = 'button:not(:disabled), [data-tilt]';
const MAX_DEG = 17.2;   // 8.6deg each way at the edge
const PUSH_PX = 25;     // at the centre

let el = null;      // element being pressed
let held = null;    // same element, kept until the pointer is lifted
let box = null;     // its rectangle before the tilt
let swallow = false; // the next mouse click belongs to a cancelled press
let back = null;    // return animation

function release(ease = true) {
  if (!el) return;
  const t = el;
  el = null;
  const cs = getComputedStyle(t);
  const from = cs.transform;
  const duration = parseFloat(cs.getPropertyValue('--m-return'));
  // Untransformed at once: a tilted button shrinks away from the finger and
  // taps near its edge would miss. The return is played separately, afterwards.
  t.classList.remove('is-tilt', 'is-press');
  if (!ease || from === 'none') return;
  setTimeout(() => {
    if (!t.isConnected || el === t) return;
    back = t.animate([{ transform: from }, { transform: 'none' }], { duration, easing: 'ease-out' });
  });
}

/** Is the pointer off the pressed button? 1px of slack: Firefox rounds coordinates. */
const outside = e => e.clientX < box.left - 1 || e.clientX > box.right + 1 ||
  e.clientY < box.top - 1 || e.clientY > box.bottom + 1;

function press(e) {
  if (!e.isPrimary) return;
  swallow = false;
  if (e.button) return;
  release(false);
  held = null;
  const t = e.target.closest?.(PRESSABLE);
  if (!t) return;
  back?.cancel();
  box = t.getBoundingClientRect();
  const x = (e.clientX - box.x) / box.width;
  const y = (e.clientY - box.y) / box.height;
  const size = Math.max(box.width, box.height);
  const k = size <= 200 ? 1 : Math.min(.5, 180 / size);   // wide buttons: half or less
  t.style.setProperty('--rx', `${(.5 - y) * MAX_DEG * k}deg`);
  t.style.setProperty('--ry', `${(x - .5) * MAX_DEG * k}deg`);
  t.style.setProperty('--tz', `${-PUSH_PX * k * (1 - Math.abs(x - .5) - Math.abs(y - .5))}px`);
  t.classList.add('is-tilt', 'is-press');
  el = held = t;
  // Without capture, a mouse release near the edge lands outside the tilted button.
  if (e.pointerType === 'mouse') t.setPointerCapture(e.pointerId);
}

function track(e) {
  if (el && held && e.isPrimary && outside(e)) release();
}

/** Capture sends the click to the button even after sliding off it, and WebKit
    does so even if capture was released. So drop that one click here. */
function lift(e) {
  release();
  if (held && e.pointerType === 'mouse' && outside(e)) {
    swallow = true;
    setTimeout(() => { swallow = false; }, 50);   // it follows pointerup at once
  }
  held = null;
}

function filterClick(e) {
  // Keyboard and scripted clicks have detail 0 or are untrusted: let them pass.
  if (!swallow || !e.isTrusted || !e.detail) return;
  swallow = false;
  e.preventDefault();
  e.stopImmediatePropagation();
}

function scrolled() {
  release();
  if (held) box = held.getBoundingClientRect();   // the button moved under the pointer
}

function keyPress(e) {
  if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
  const t = e.target.closest?.(PRESSABLE);
  if (!t) return;
  release(false);
  el = t;
  t.classList.add('is-press');   // colour only, no tilt
}

/** Call once at boot. Listeners sit on document, so they survive every render. */
export function wireMotion() {
  document.addEventListener('pointerdown', press);
  document.addEventListener('pointermove', track, { passive: true });
  document.addEventListener('pointerup', lift);
  document.addEventListener('pointercancel', () => { release(); held = null; });
  addEventListener('click', filterClick, true);   // window, so it runs first
  document.addEventListener('contextmenu', () => release());
  document.addEventListener('scroll', scrolled, { capture: true, passive: true });
  document.addEventListener('keydown', keyPress);
  document.addEventListener('keyup', () => release());
  addEventListener('blur', () => release(false));
}

/** Page entrance. Call after render(), and only when the view really changed. */
export function enterView() {
  const v = document.querySelector('#main .view');
  if (!v) return;
  v.classList.add('is-entering');
  v.addEventListener('animationend', e => { if (e.target === v) v.classList.remove('is-entering'); });
}
