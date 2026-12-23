/* ui/sheet.js — moved from app.js (F-RESTRUCTURE-01). */

import { t } from '../i18n.js';
import { $, $$, esc, refocus } from './format.js';
import { icon } from './icons.js';

export let lastFocused = null;

export let sheetOnClose = null;

export function openSheet({ title, body, onMount, onClose }) {
  closeSheet();
  sheetOnClose = onClose || null;
  lastFocused = document.activeElement;

  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  scrim.id = 'scrim';
  scrim.addEventListener('click', closeSheet);

  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.id = 'sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.tabIndex = -1;
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', title);
  sheet.innerHTML = `
    <div class="toast-wrap" aria-live="polite" aria-atomic="false"></div>
    <div class="sheet__head">
      <h2>${esc(title)}</h2>
      <button type="button" class="row__btn" id="sheetClose"
              aria-label="${esc(t('common.close'))}">${icon('x')}</button>
    </div>
    ${body}`;

  document.body.append(scrim, sheet);
  document.body.style.overflow = 'hidden';
  $('#sheetClose').addEventListener('click', closeSheet);
  document.addEventListener('keydown', onSheetKey);

  onMount?.(sheet);
  // Focus the first real control, not the close button. Do not scroll to it:
  // long notices must open at their first line, not at "I agree".
  const first = sheet.querySelector('input, select, button:not(#sheetClose)') || sheet;
  // Toasts join the dialog: in its flow they cover no control, and screen
  // readers and Tab can reach them.
  const toasts = $$('#toasts > .toast');
  $('.toast-wrap', sheet).append(...toasts);
  // WebKit scrolls to a focused field that is out of view, past the message.
  const below = toasts.length && first.offsetTop + first.offsetHeight > sheet.clientHeight;
  (below ? sheet : first).focus({ preventScroll: true });
}

export function onSheetKey(e) {
  if (e.key === 'Escape') { closeSheet(); return; }
  if (e.key !== 'Tab') return;
  // Keep tab focus inside the dialog.
  const f = $$('button, input, select, summary, textarea, a[href], [tabindex]', $('#sheet'))
            .filter(el => el.tabIndex >= 0 && !el.matches(':disabled')
              && (el.checkVisibility?.({ visibilityProperty: true }) ?? el.offsetParent !== null));
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  const at = document.activeElement, lost = !f.includes(at);
  if (e.shiftKey && (lost || at === first)) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && (lost || at === last)) { e.preventDefault(); first.focus(); }
}

export function closeSheet() {
  const cb = sheetOnClose;
  sheetOnClose = null;
  cb?.();
  $$('#sheet .toast').forEach(el => $('#toasts').append(el));
  $('#sheet')?.remove();
  $('#scrim')?.remove();
  document.body.style.overflow = '';
  document.removeEventListener('keydown', onSheetKey);
  if (lastFocused) refocus(lastFocused);
  lastFocused = null;
}

/** Shared numeric-field validator. Shows the error under the field. */
export function readNumber(input, { min, max, required = true }) {
  const errEl = $(`#${input.id}-err`);
  const raw = input.value.trim();
  const fail = msg => {
    input.setAttribute('aria-invalid', 'true');
    if (errEl) errEl.innerHTML = `${icon('alert')}<span>${esc(msg)}</span>`;
    return null;
  };
  if (!raw) return required ? fail(t('common.required')) : undefined;
  const n = Number(raw);
  if (!Number.isFinite(n)) return fail(t('common.errNumber'));
  if (n < min || n > max) return fail(t('common.errRange'));
  input.removeAttribute('aria-invalid');
  if (errEl) errEl.innerHTML = '';
  return n;
}
