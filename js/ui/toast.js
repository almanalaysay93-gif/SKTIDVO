/* ui/toast.js — moved from app.js (F-RESTRUCTURE-01). */

import { t } from '../i18n.js';
import { $, $$, esc } from './format.js';
import { icon } from './icons.js';

/** `alert`: a failure, shown with the alert icon.
    `sticky`: a name for a warning. Alert icon, and it stays until the reader
    closes it. Firing it again replaces the old copy, so it is announced again.
    While a sheet is open, toasts sit inside it (see sheet.js). */
export function toast(msg, actionLabel, onAction, { sticky = '', alert = !!sticky } = {}) {
  const wrap = $('#sheet .toast-wrap') || $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');          // polite; must not steal focus
  el.innerHTML = `${icon(alert ? 'alert' : 'check')}<span>${esc(msg)}</span>`;
  if (sticky) {
    actionLabel ??= t('common.close');
    $$('.toast').filter(x => x.dataset.sticky === sticky).forEach(x => x.remove());
    el.dataset.sticky = sticky;
  }
  if (actionLabel) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = actionLabel;
    b.addEventListener('click', () => {
      const inSheet = el.closest('#sheet');
      onAction?.();
      el.remove();
      // Keep focus in the dialog, on a control that opens no keyboard.
      if (inSheet?.isConnected) $('#sheetClose').focus({ preventScroll: true });
    });
    el.appendChild(b);
  }
  wrap.appendChild(el);
  if (wrap.id !== 'toasts') el.scrollIntoView({ block: 'nearest' });
  if (!sticky) setTimeout(() => el.remove(), 5000);
}

/** Something did not work or could not start. */
export const toastError = msg => toast(msg, null, null, { alert: true });
