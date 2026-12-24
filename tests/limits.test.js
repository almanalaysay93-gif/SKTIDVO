/* ===================================================================
   Tests for limits.js — clinician limit rules, custom-food CSV, lab
   import. Numbers are arbitrary test values, not clinical guidance.
   =================================================================== */

import * as L from '../js/limits.js';
import { suite, test, eq, throws } from './harness.js';

const lab = (id, date, values, status = 'approved', approvedAt = 1) =>
  ({ id, date, values, status, approvedAt });

export function runLimitsTests() {
  suite('limits — rules');

  test('no rules -> every mineral and protein null', () => {
    const r = L.computeSuggestedLimits([], {}, { dryWeightKg: 60, allowanceMl: null });
    eq(r.na, null); eq(r.k, null); eq(r.p, null); eq(r.protein, null); eq(r.fluid, null);
    eq(L.hasAnyLimit(r), false);
  });

  test('base limit used when no condition', () => {
    const r = L.computeSuggestedLimits([], { na: { base: 1111 } }, {});
    eq(r.na, 1111);
  });

  test('condition met (lab > threshold) -> then value', () => {
    const labs = [lab('a', '2026-10-01', { potassium: 6 })];
    const r = L.computeSuggestedLimits(labs, { k: { base: 3000, lab: 'potassium', threshold: 5.5, then: 2000 } }, {});
    eq(r.k, 2000); eq(r.labId, 'a');
  });

  test('condition not met (equal to threshold) -> base', () => {
    const labs = [lab('a', '2026-10-01', { potassium: 5.5 })];
    const r = L.computeSuggestedLimits(labs, { k: { base: 3000, lab: 'potassium', threshold: 5.5, then: 2000 } }, {});
    eq(r.k, 3000);
  });

  test('missing lab value -> base + note', () => {
    const labs = [lab('a', '2026-10-01', { potassium: null })];
    const r = L.computeSuggestedLimits(labs, { k: { base: 3000, lab: 'potassium', threshold: 5, then: 2000 } }, {});
    eq(r.k, 3000); eq(r.notes.length, 1); eq(r.notes[0].reason, 'missing-lab');
  });

  test('no labs at all -> base + note', () => {
    const r = L.computeSuggestedLimits([], { p: { base: 900, lab: 'phosphorus', threshold: 2, then: 700 } }, {});
    eq(r.p, 900); eq(r.labId, null); eq(r.notes.length, 1);
  });

  test('condition only, no base, not triggered -> null', () => {
    const labs = [lab('a', '2026-10-01', { sodium: 130 })];
    const r = L.computeSuggestedLimits(labs, { na: { base: '', lab: 'sodium', threshold: 140, then: 1500 } }, {});
    eq(r.na, null);
  });

  test('pending and rejected labs are ignored; newest approved wins', () => {
    const labs = [
      lab('old', '2026-01-01', { potassium: 7 }),
      lab('new', '2026-09-01', { potassium: 4 }),
      lab('pend', '2026-10-01', { potassium: 9 }, 'pending'),
      lab('rej', '2026-11-01', { potassium: 9 }, 'rejected')
    ];
    const r = L.computeSuggestedLimits(labs, { k: { base: 3000, lab: 'potassium', threshold: 5, then: 2000 } }, {});
    eq(r.labId, 'new'); eq(r.k, 3000);
  });

  test('protein = g/kg x dry weight', () => {
    const r = L.computeSuggestedLimits([], { protein: { gPerKg: 1.2 } }, { dryWeightKg: 55 });
    eq(r.protein, 66);
  });

  test('protein null without dry weight or g/kg', () => {
    eq(L.computeSuggestedLimits([], { protein: { gPerKg: 1.2 } }, { dryWeightKg: null }).protein, null);
    eq(L.computeSuggestedLimits([], {}, { dryWeightKg: 55 }).protein, null);
  });

  test('fluid = profile allowance', () => {
    eq(L.computeSuggestedLimits([], {}, { allowanceMl: 800 }).fluid, 800);
  });

  suite('limits — clinic suggestions and signature');
  const R = L.REFERENCE_RULES, P = { dryWeightKg: 60, allowanceMl: 1000 };
  const sug = (values, units, unit, profile = P) => L.suggestForClinic([{ ...lab('a', '2026-10-01', values), units }], R, profile, unit);

  test('reference numbers match docs/diet-limit-sources.md', () => {
    const doc = R.na.base + '|' + [R.k.base, R.k.threshold, R.k.then] + '|' + [R.p.base, R.p.threshold, R.p.then] + '|' + R.protein.gPerKg;
    eq(doc, '2300|2730,6,1950|1000,5.5,800|1.2');
  });
  test('high results -> lower limits; at the threshold -> usual', () => {
    const h = sug({ potassium: 6.1, phosphorus: 5.6 }, { phosphorus: 'mg/dL' });
    eq(h.rows.k.value, 1950); eq(h.rows.k.why, 'high'); eq(h.rows.p.value, 800); eq(h.rows.na.value, 2300); eq(h.rows.protein.value, 72);
    const o = sug({ potassium: 6, phosphorus: 5.5 }, { phosphorus: 'mg/dL' });
    eq(o.rows.k.value, 2730); eq(o.rows.p.value, 1000); eq(o.rows.p.why, 'ok');
  });
  test('low results -> no suggestion', () => {
    const r = sug({ potassium: 3.4, phosphorus: 3 }, { phosphorus: 'mg/dL' });
    eq(r.rows.k.value, null); eq(r.rows.k.why, 'low'); eq(r.rows.p.value, null);
  });
  test('phosphorus in mmol/L is converted (2.1 mmol/L = 6.5 mg/dL)', () => {
    const r = sug({ phosphorus: 2.1 }, { phosphorus: 'mmol/L' });
    eq(r.rows.p.labValue, 6.5); eq(r.rows.p.value, 800); eq(r.needUnit, false);
  });
  test('phosphorus without a unit -> asks, suggests nothing until answered', () => {
    const r = sug({ phosphorus: 2.1 }, {});
    eq(r.needUnit, true); eq(r.rows.p.value, null); eq(r.rows.p.why, 'unit');
    eq(sug({ phosphorus: 2.1 }, {}, 'mmol').rows.p.value, 800); eq(sug({ phosphorus: 2.1 }, {}, 'mg').rows.p.why, 'low');
  });
  test('only approved labs count; the source lab is not changed', () => {
    const l = { ...lab('a', '2026-10-01', { potassium: 7, phosphorus: 2 }, 'pending'), units: { phosphorus: 'mmol/L' } };
    const r = L.suggestForClinic([l], R, P);
    eq(r.lab, null); eq(r.rows.k.why, 'missing'); eq(r.rows.k.value, 2730);
    const a = { ...l, status: 'approved' }; L.suggestForClinic([a], R, P); eq(a.values.phosphorus, 2);
  });
  test('warns when the phosphorus limit cannot fit the protein goal; no weight -> no protein number', () => {
    const v = { phosphorus: 6 }, u = { phosphorus: 'mg/dL' };
    eq(sug(v, u).proteinClash, false); eq(sug(v, u, '', { dryWeightKg: 80 }).proteinClash, true);
    eq(sug(v, u, '', {}).rows.protein.value, null);
  });
  test('signature needs a written name and a known role', () => {
    eq(L.readSignature('  Test   Nurse ', 'nurse').signedName, 'Test Nurse');
    eq(L.readSignature('', 'nurse'), null); eq(L.readSignature('12', 'nurse'), null);
    eq(L.readSignature('Test Nurse', ''), null); eq(L.readSignature('Test Nurse', 'patient'), null);
    eq(L.signer({ signedName: 'Test Nurse', signedRole: 'nurse', approvedBy: 'c@x' }, k => k), 'Test Nurse (sign.nurse)');
    eq(L.signer({ approvedBy: 'c@x' }, k => k), 'c@x');
  });

  suite('limits — CSV and lab import');

  test('CSV parses rows, blanks become null', () => {
    const r = L.parseFoodsCsv('name,sodium_mg,potassium_mg,phosphorus_mg,protein_g,water_g\n"Food, A",10,20,,1.5,80\n');
    eq(r.foods.length, 1); eq(r.foods[0].name, 'Food, A'); eq(r.foods[0].per100.p, null); eq(r.foods[0].per100.water, 80);
    eq(r.errors.length, 0);
  });

  test('CSV rejects bad rows with line numbers', () => {
    const r = L.parseFoodsCsv('name,sodium_mg,potassium_mg,phosphorus_mg,protein_g,water_g\n,1,1,1,1,1\nB,x,1,1,1,1\nC,1,1,1,200,1\nD,,,,,\nE,1,2,3,4,5');
    eq(r.foods.length, 1); eq(r.errors.length, 4);
    eq(r.errors[0].line, 2); eq(r.errors[1].reason, 'sodium_mg'); eq(r.errors[2].reason, 'protein_g'); eq(r.errors[3].reason, 'empty');
  });

  test('CSV bad header throws', () => {
    throws(() => L.parseFoodsCsv('food,na\nA,1'));
  });

  test('lab import normalizes lab_ocr.py JSON', () => {
    const r = L.normalizeLabImport({ date: '2026-10-02', source: 'ocr', values: { potassium: '5.1', sodium: null, junk: 3 }, units: { potassium: 'mmol/L' } });
    eq(r.values.potassium, 5.1); eq(r.values.sodium, null); eq(r.values.junk, undefined); eq(r.units.potassium, 'mmol/L'); eq(r.origin, 'ocr');
  });

  test('lab import rejects bad date / no values', () => {
    throws(() => L.normalizeLabImport({ date: '10/02/2026', values: { potassium: 5 } }));
    throws(() => L.normalizeLabImport({ date: '2026-10-02', values: {} }));
    throws(() => L.normalizeLabImport(null));
  });
}
