/* views/meds.js — moved from app.js (F-RESTRUCTURE-01). */

import * as S from '../store.js';
import { t } from '../i18n.js';
import { esc } from '../ui/format.js';
import { icon } from '../ui/icons.js';

export function viewMeds() {
  const meds = S.getMedications();
  const logs = S.todayMedLogs();
  const activeMeds = meds.filter(m => m.active !== false);

  const categories = [
    { id: 'meals', title: t('meds.meals') },
    { id: 'morning', title: t('meds.morning') },
    { id: 'afternoon', title: t('meds.afternoon') },
    { id: 'evening', title: t('meds.evening') },
    { id: 'bedtime', title: t('meds.bedtime') },
    { id: 'dialysis_days', title: t('meds.dialysisDays') }
  ];

  return `
  <div class="view">
    <button type="button" class="btn btn--primary" id="btnAddMed">
      ${icon('plus')}<span>${esc(t('meds.addBtn'))}</span>
    </button>

    ${activeMeds.length ? categories.map(cat => {
      const catMeds = activeMeds.filter(m => m.timing === cat.id);
      if (!catMeds.length) return '';
      return `
        <h2 class="section-title">${esc(cat.title)}</h2>
        ${catMeds.map(m => {
          const takenKey = `${m.id}_default`;
          const taken = !!logs[takenKey];
          return `
          <div class="med-row">
            <div class="med-row__info">
              <div class="med-row__title">${esc(m.name)}</div>
              <div class="med-row__dose">${esc(m.dose)}</div>
              ${m.notes ? `<div class="med-row__notes">${esc(m.notes)}</div>` : ''}
              ${m.holdOnDialysis ? `<span class="med-tag med-tag--hold">${icon('alert')}${esc(t('meds.holdAlert'))}</span>` : ''}
            </div>
            <button type="button" class="med-check-btn" data-toggle-med="${esc(m.id)}"
                    aria-pressed="${taken}" aria-label="${esc(m.name)}">
              <span class="chk-box">${taken ? icon('check') : ''}</span>
            </button>
            <button type="button" class="row__btn" data-edit-med="${esc(m.id)}" aria-label="${esc(t('diet.edit'))}: ${esc(m.name)}">
              ${icon('edit')}
            </button>
          </div>`;
        }).join('')}`;
    }).join('') : `<div class="empty">${icon('pill')}<p>${esc(t('meds.empty'))}</p></div>`}
  </div>`;
}
