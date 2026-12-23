/* ui/format.js — moved from app.js (F-RESTRUCTURE-01). */

import * as S from '../store.js';
import { getLang, t } from '../i18n.js';

export const $  = (sel, root = document) => root.querySelector(sel);

export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Escape anything that reaches innerHTML. Patient-entered names go here. */
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const nf = (n, d = 1) => Number(n).toFixed(d);

export const localeTag = () => ({ ceb: 'fil-PH', tl: 'fil-PH', en: 'en-PH' }[getLang()]);

export function fmtDate(ts) {
  return new Date(ts).toLocaleDateString(localeTag(), { day: 'numeric', month: 'short' });
}

let composing = false;   // an input method is part-way through a word

/** Typed fields whose text and caret survive being moved. Date and time inputs
    restart at their first part, so later keys would change the wrong part. */
const isTextField = el => el.matches('input:not([type="date"], [type="time"], [type="file"], [type="checkbox"]), textarea');

/** Focus `el`, or its replacement when a render() rebuilt the page under it.
    A rebuilt field is never focused: it holds the stored value, so the rest of
    a half-typed number would be saved as a shorter, valid one. */
export function refocus(el) {
  if (el?.isConnected) return el.focus();
  const sel = !el || el.matches('input, select, textarea') ? '' : el.id ? `#${CSS.escape(el.id)}`
    : [...el.attributes].filter(a => a.name.startsWith('data-'))
        .map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
  ((sel && $(sel, $('#main'))) || $('#main')).focus({ preventScroll: true });
}

/** After a render(): put the field being typed in back in place of its copy.
    The element itself is moved, because `value` hides text such as "2."
    If the stored value it was drawn from has changed (sync, import, Save), the
    copy stays: Save must not write an old target back over a newer one. */
export function keepField(el) {
  if (composing || !el.id || !isTextField(el)) return;
  const copy = $(`#${CSS.escape(el.id)}`, $('#main'));
  if (!copy || copy === el || copy.type !== el.type || copy.defaultValue !== el.defaultValue) return;
  el.removeAttribute('aria-invalid');   // the rebuilt page has no error text
  copy.replaceWith(el);
}

/** One press, one action. Focus survives a render, so a held Enter or Space
    would act again on the rebuilt button, or save a sheet it just opened. */
export function dropHeldKey(e) {
  if (!e.repeat) return;
  const button = e.target.closest?.('button, summary');
  if (e.key === 'Enter' ? e.target.matches?.('textarea') : e.key !== ' ' || !button) return;
  e.preventDefault();
  e.stopPropagation();
}

export function wireKeys() {
  document.addEventListener('keydown', dropHeldKey, true);
  document.addEventListener('compositionstart', () => { composing = true; }, true);
  document.addEventListener('compositionend', () => { composing = false; }, true);
}

export function fmtTime(ts) {
  return new Date(ts).toLocaleTimeString(localeTag(), { hour: 'numeric', minute: '2-digit' });
}

export function relDay(day) {
  const d = S.daysBetween(day, S.dayKey());
  if (d === 0) return t('session.today');
  if (d === 1) return t('session.yesterday');
  return `${d} ${t('session.daysAgo')}`;
}
