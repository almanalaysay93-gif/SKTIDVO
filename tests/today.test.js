/* Tests for views/today.js fluid tile — FR006 / A005 (icon + text when over). */

import * as S from '../js/store.js';
import { setLang, t } from '../js/i18n.js';
import { suite, test, eq } from './harness.js';

export async function runTodayTests() {
  // views/diet.js wires document listeners at import; a no-op stub is enough here.
  globalThis.document ??= { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } };
  document.documentElement ??= {};   // setLang() writes the page language
  const { fluidReminder, medsReminder, reminderCard } = await import('../js/views/today.js');
  const { Diet } = await import('../js/views/diet.js');
  suite('today');

  test('A005: over limit shows alert icon and "over" label', () => {
    localStorage.clear();
    S.saveProfile({ allowanceMl: 500, dryWeightKg: 60, setupDone: true });
    S.logSession({ preKg: 62, postKg: 60, ufL: 2, bpSys: 120, bpDia: 80 });
    S.logIntake(800, 'fluid.water');
    const html = fluidReminder();
    eq(html.includes('#i-alert"'), true, 'alert icon: ');
    eq(html.includes('over'), true, 'text label: ');
    eq(html.includes('reminder__icon--danger'), true);
  });

  test('A005: under limit keeps droplet, no alert', () => {
    localStorage.clear();
    S.saveProfile({ allowanceMl: 1500, dryWeightKg: 60, setupDone: true });
    S.logSession({ preKg: 62, postKg: 60, ufL: 2, bpSys: 120, bpDia: 80 });
    S.logIntake(200, 'fluid.water');
    const html = fluidReminder();
    eq(html.includes('#i-alert"'), false);
    eq(html.includes('#i-droplet"'), true);
  });

  test('C007: diet tile without approved limits shows the full sentence', () => {
    localStorage.clear();
    try {
      for (const lang of ['ceb', 'tl', 'en']) {
        setLang(lang);
        const tile = reminderCard(Diet.todayTile());
        eq(tile.includes(`<span class="reminder__sub">${t('diet.noLimits')}</span>`), true, lang + ': ');
        eq(tile.includes('tile--note'), true, lang + ' wide: ');
      }
    } finally { setLang('en'); }
  });

  test('S1: diet tile says what its number counts in every state', () => {
    const words = { en: 'foods logged', ceb: 'ka pagkaon narekord', tl: 'pagkain naitala' };
    const limits = { current: { na: 2000 }, pending: null, rules: {} };
    const states = [
      { limits: null, foods: 0, sub: 'diet.noLimits' },
      { limits: null, foods: 2, sub: 'diet.noLimits' },
      { limits, foods: 0, sub: 'diet.cardOk' },
      { limits, foods: 2, sub: 'diet.cardOk' },
      { limits, foods: 2, na: 5000, over: true }
    ];
    try {
      for (const lang of ['ceb', 'tl', 'en']) for (const [i, s] of states.entries()) {
        localStorage.clear();
        setLang(lang);
        if (s.limits) localStorage.setItem('skti.v1.diet_limits', JSON.stringify(s.limits));
        for (let n = 0; n < s.foods; n++) S.logFood({ name: 'Rice', grams: 100, source: 'custom', per100: { na: s.na ?? 10 } });
        const tile = reminderCard(Diet.todayTile());
        const at = `${lang} state ${i}: `;
        eq(tile.includes(`<span class="reminder__big">${s.foods}<small> ${words[lang]}</small></span>`), true, at);
        eq(tile.includes(s.over ? t('diet.cardOver').replace('{n}', 1) : t(s.sub)), true, at);
        eq(tile.includes('tile__notice'), !!s.over, at);
      }
    } finally { setLang('en'); }
  });

  test('S2: meds tile explains the dash when there are no medicines', () => {
    localStorage.clear();
    for (const m of S.getMedications()) S.deleteMedication(m.id);
    eq(medsReminder().includes('No medications added yet.'), true);
    S.saveMedication({ name: 'Test', dosage: '1' });
    eq(medsReminder().includes('No medications added yet.'), false);
  });
}
