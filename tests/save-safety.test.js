/* A stale phone must not bring back an old limit, and a failed write must
   never look saved. Two phones, one server: real store, engine and lib.gs. */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as S from '../js/store.js';
import { SyncError } from '../js/sync/api.js';
import { CONSENT_VERSION } from '../js/sync/config.js';
import { createEngine } from '../js/sync/engine.js';
import { loadOutbox, saveOutbox } from '../js/sync/queue.js';
import { suite, test, eq } from './harness.js';

const ctx = { module: { exports: {} } };
vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('../apps-script/lib.gs', import.meta.url), 'utf8'), ctx);
const L = ctx.module.exports;
const copy = v => JSON.parse(JSON.stringify(v));
const realNow = Date.now, realLS = globalThis.localStorage;
let clock = 1_800_000_000_000;

function memory(cap = Infinity) {
  const m = new Map();
  const size = () => [...m].reduce((n, [k, v]) => n + k.length + v.length, 0);
  return { m, set cap(v) { cap = v; }, size,
    getItem: k => m.get(k) ?? null, removeItem: k => m.delete(k), clear: () => m.clear(),
    get length() { return m.size; }, key: i => [...m.keys()][i] ?? null,
    setItem(k, v) { if (size() - (m.has(k) ? k.length + m.get(k).length : 0) + k.length + String(v).length > cap) throw new Error('QuotaExceededError'); m.set(k, String(v)); } };
}

function world({ syncOp = true } = {}) {
  const rows = {}, sent = [];
  let seq = 0, tooOld = false, dropPush = false;
  const push = recs => {
    recs.forEach(r => sent.push(copy(r)));
    const existing = Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, v.record]));
    const r = copy(L.applyPush(copy(recs), existing, { purgedBefore: 0, isClinician: false }));
    r.upserts.forEach(u => { rows[u.entity + '|' + u.record.id] = { ...u, seq: ++seq }; });
    return { accepted: r.accepted, ignored: r.ignored, normalized: r.normalized };
  };
  const pull = since => ({ cursor: seq, records: copy(Object.values(rows).filter(r => r.seq > since).map(({ entity, record }) => ({ entity, record }))) });
  const api = async (op, b) => {
    if (op === 'sync' && !syncOp) throw new SyncError('bad_op');
    if (tooOld && op !== 'pull') { tooOld = false; throw new SyncError('cursor_too_old', { data: { purgedBefore: 1 } }); }
    if (dropPush && op === 'push') { dropPush = false; throw new SyncError('offline'); }
    if (op === 'push') return push(b.records);
    if (op === 'pull') return pull(b.snapshot ? 0 : b.since || 0);
    if (op === 'sync') { const p = b.records && push(b.records); return { push: p, pull: pull(b.since || 0) }; }
    return {};
  };
  const phone = (skew = 0) => {
    const ls = memory();
    const on = fn => { globalThis.localStorage = ls; Date.now = () => clock + skew; clock += 1000; return fn(); };
    const engine = on(() => { S.migrateV2(); S.setSyncState({ consentVersion: CONSENT_VERSION, consentEmail: 'p@x' });
      return createEngine({ api, store: S, dailyLimit: 999, outbox: { load: () => loadOutbox(ls), save: l => saveOutbox(l, ls) },
        auth: { getToken: () => 't', user: () => ({ email: 'p@x' }), clearToken() {} }, now: () => clock + skew,
        setTimer: () => 1, clearTimer() {}, yieldFn: async () => {} }); });
    return { ls, engine, on, save: p => on(() => S.saveProfile(p)), get: () => on(() => S.getProfile()), sync: () => on(() => engine.run()) };
  };
  return { phone, rows, sent, expire: () => { tooOld = true; }, drop: () => { dropPush = true; }, server: () => rows['profile|profile'].record };
}
const paired = async (o, skewA, skewB) => {
  const w = world(o), a = w.phone(skewA), b = w.phone(skewB);
  a.save({ name: 'Ana', allowanceMl: 1000, dryWeightKg: 60 }); await a.sync(); await b.sync();
  return { w, a, b };
};

export async function runSaveSafetyTests() {
  try { await limits(); await ticks(); fullStorage(); await fullSync(); await oneCycle(); }
  finally { Date.now = realNow; globalThis.localStorage = realLS; }
}

async function limits() {
  suite('stale limit');
  for (const [label, o] of [['sync op', {}], ['old server', { syncOp: false }]]) {
    const { w, a, b } = await paired(o);
    a.save({ allowanceMl: 800, dryWeightKg: 58 }); await a.sync();
    b.save({ name: 'Ana B' }); await b.sync(); await a.sync();
    const pb = b.get(), pa = a.get(), sv = w.server().value;
    test(`P9 (${label}): saving a name on a stale phone keeps the newer limit everywhere, and the name`, () => {
      eq([pb, pa, sv].map(p => [p.allowanceMl, p.dryWeightKg, p.name].join()).join(' '), '800,58,Ana B 800,58,Ana B 800,58,Ana B');
    });
    const left = b.on(() => loadOutbox(b.ls).length);
    test(`(${label}) outbox drained and private bookkeeping never sent`, () => {
      eq(left, 0); eq(w.sent.some(r => 'edits' in r.record), false); eq('edits' in w.server(), false);
    });
  }
  {
    const { w, a, b } = await paired();
    a.save({ allowanceMl: 800 }); await a.sync();
    b.save({ allowanceMl: 700 }); await b.sync(); await a.sync();
    const v = [a.get().allowanceMl, b.get().allowanceMl, w.server().value.allowanceMl].join();
    test('both changed the limit: the later change wins', () => eq(v, '700,700,700'));
  }
  {
    const { w, a, b } = await paired();
    b.save({ allowanceMl: 1200 }); a.save({ allowanceMl: 800 }); await a.sync();
    b.save({ name: 'Later' }); await b.sync(); await a.sync();
    const v = [a.get().allowanceMl, b.get().allowanceMl, w.server().value.name].join();
    test('an older limit change does not ride on a later name change', () => eq(v, '800,800,Later'));
  }
  {
    const { a, b } = await paired();
    b.save({ allowanceMl: 700 }); a.save({ name: 'Later' }); await a.sync(); await b.sync(); await a.sync();
    const v = [a.get(), b.get()].map(p => p.allowanceMl + p.name).join();
    test('a limit change survives a later name change on the other phone', () => eq(v, '700Later,700Later'));
  }
  {
    const w = world(), a = w.phone(); a.save({ allowanceMl: 800, name: 'Ana', idwgLimitKg: 1.5 }); await a.sync();
    const b = w.phone(); b.save({ lang: 'ceb' }); b.save({ setupDone: true }); await b.sync(); await a.sync();
    const v = [a.get(), b.get()].map(p => [p.allowanceMl, p.name, p.idwgLimitKg, p.lang].join()).join(' ');
    test('a new phone\'s 1000 mL default does not replace the patient\'s limit', () => eq(v, '800,Ana,1.5,ceb 800,Ana,1.5,ceb'));
  }
  {
    const { a, b } = await paired({}, 120000, 0);   // phone A's clock runs 2 min fast
    b.save({ allowanceMl: 800 }); await b.sync(); await a.sync();
    const v = [a.get().allowanceMl, b.get().allowanceMl].join();
    test('a limit set on a phone with a slower clock is not dropped', () => eq(v, '800,800'));
  }
  {
    const { w, a, b } = await paired();
    a.save({ allowanceMl: 800 }); await a.sync(); b.save({ name: 'Old phone' }); w.expire(); await b.sync(); await a.sync();
    const v = [a.get(), b.get()].map(p => p.allowanceMl + p.name).join();
    test('phone unused for a long time (full resync): newer limit and own name kept', () => eq(v, '800Old phone,800Old phone'));
  }
  {
    const { w, a, b } = await paired();
    b.save({ name: 'Same' }); a.save({ name: 'Same', allowanceMl: 900 }); await a.sync();
    w.drop(); await b.sync();                       // merged, then the connection drops
    a.save({ allowanceMl: 800 }); await a.sync(); b.save({ name: 'After' }); await b.sync(); await a.sync();
    const v = [a.get(), b.get()].map(p => p.allowanceMl + p.name).join();
    test('connection lost halfway through a sync: next edit still sends only itself', () => eq(v, '800After,800After'));
  }
  {
    const { w, a, b } = await paired();
    a.on(() => S.saveDietRules({ k: { base: 2000 } })); await a.sync(); await b.sync();
    const row = w.rows['limits|limits'];
    row.record = copy(L.clinicianEditRecord('limits', { ...row.record, value: { ...row.record.value, current: { fluid: 800 } } }, 'c@x', clock)); row.seq = 9999;
    b.on(() => S.setPendingLimits({ fluid: 1500 }));
    // the server numbers rows upward; keep the test's counter ahead of 9999
    for (const k of Object.keys(w.rows)) if (k !== 'limits|limits') w.rows[k].seq = 1;
    await b.sync();
    const cur = b.on(() => S.approvedLimits()), srv = w.rows['limits|limits'].record.value.current;
    test('diet limits approved by the clinic survive a stale phone', () => { eq(cur?.fluid, 800); eq(srv?.fluid, 800); });
  }
  {
    const { a, b } = await paired();
    a.save({ allowanceMl: 800 }); await a.sync();
    b.on(() => S.importAll({ ...S.exportAll(), profile: { ...S.getProfile(), allowanceMl: 900 } })); b.save({ name: 'R' }); await b.sync(); await a.sync();
    const v = [a.get().allowanceMl, b.get().allowanceMl].join();
    test('a backup the user restores still replaces everything', () => eq(v, '900,900'));
  }
}

async function ticks() {
  suite('ticks on two phones');
  const med = (ph, id) => ph.on(() => S.toggleMedicationTaken(id));
  const chk = (ph, id) => ph.on(() => S.toggleChecklistItem(id));
  const open = ph => ph.on(() => S.getTodayChecklist());
  const meds = ph => ph.on(() => Object.entries(S.todayMedLogs()).filter(([, v]) => v).map(([k]) => k.split('_')[0]).sort().join());
  const done = ph => ph.on(() => S.getTodayChecklist().filter(i => i.done).map(i => i.id).join());
  const both = async (a, b) => { await a.sync(); await b.sync(); await a.sync(); return [meds(a), meds(b), done(a), done(b)].join(' '); };

  for (const [label, o] of [['sync op', {}], ['old server', { syncOp: false }]]) {
    const { w, a, b } = await paired(o); open(a); open(b); await both(a, b);
    med(a, 'med-1'); chk(a, 'chk-1'); med(b, 'med-2'); chk(b, 'chk-2');
    const v = await both(a, b), left = [a, b].map(p => p.on(() => loadOutbox(p.ls).length)).join();
    test(`(${label}) different ticks the same day: both phones keep all of them`, () => eq(v, 'med-1,med-2 med-1,med-2 chk-1,chk-2 chk-1,chk-2'));
    test(`(${label}) all sent, no bookkeeping in it`, () => { eq(left, '0,0'); eq(w.sent.some(r => 'edits' in r.record), false); });
  }
  {
    const { w, a } = await paired(); chk(a, 'chk-1'); med(a, 'med-1'); await a.sync();
    const c = w.phone(); open(c); const v = await both(c, a);
    test('opening the app on another phone does not clear ticks', () => eq(v, 'med-1 med-1 chk-1 chk-1'));
  }
  {
    const { a, b } = await paired(); med(a, 'med-1'); chk(a, 'chk-1'); await both(a, b);
    med(a, 'med-1'); chk(a, 'chk-1'); med(b, 'med-2'); chk(b, 'chk-2');
    const v = await both(b, a);
    test('taking a tick back stays taken back', () => eq(v, 'med-2 med-2 chk-2 chk-2'));
  }
  {
    const { a, b } = await paired({}, 120000, 0); med(a, 'med-1'); med(a, 'med-2'); await both(a, b);
    med(a, 'med-1'); const v = await both(a, b);
    test('a tick taken back reaches a phone with nothing to send, clocks apart', () => eq(v.split(' ').slice(0, 2).join(), 'med-2,med-2'));
  }
  {
    const { w, a, b } = await paired(); await both(a, b);
    med(a, 'med-1'); await a.sync(); med(b, 'med-2'); w.expire(); await b.sync(); await a.sync();
    const v = [meds(a), meds(b)].join(' ');
    test('phone unused for a long time (full resync): ticks from both kept', () => eq(v, 'med-1,med-2 med-1,med-2'));
  }
  {
    const w = world(), a = w.phone(), b = w.phone(); a.save({ name: 'A' }); b.save({ name: 'A' });
    med(a, 'med-1'); med(b, 'med-2'); const v = await both(a, b);
    test('ticks made before the first sign-in are joined', () => eq(v.split(' ').slice(0, 2).join(' '), 'med-1,med-2 med-1,med-2'));
  }
  {
    const { a, b } = await paired(); med(a, 'med-1'); await both(a, b); med(a, 'med-2'); await a.sync(); med(b, 'med-3');
    b.on(() => { const m = JSON.parse(b.ls.getItem('skti.v1.rec_meta')); delete m.medLogs.edits; b.ls.setItem('skti.v1.rec_meta', JSON.stringify(m)); });
    const v = await both(b, a);
    test('unsent ticks from the version before this one are joined', () => eq(v.split(' ')[0], 'med-1,med-2,med-3'));
  }
  {
    const w = world(), a = w.phone(); a.on(() => { S.saveMedication({ id: 'med-2', name: 'Amlodipine', dose: '10mg' }); S.deleteMedication('med-3'); }); await a.sync();
    const b = w.phone(); b.on(() => S.getMedications()); await b.sync(); await a.sync();
    const show = p => p.on(() => S.getMedications().map(m => m.id + m.dose.slice(0, 4)).sort().join()), va = show(a), vb = show(b);
    test('a new phone\'s default medicines do not undo the patient\'s doses or deletions', () => { eq(va, 'med-1500m,med-210mg,med-4320m'); eq(vb, va); });
  }
  {
    const w = world(), a = w.phone(); a.on(() => S.getMedications()); await a.sync();
    const n = Object.keys(w.rows).filter(k => k.startsWith('medications')).length;
    const row = L.viewRows('medications', w.rows['medications|med-1'].record, 'Ana', 'p@x');
    test('default medicines still reach the clinic, without a 1970 date', () => { eq(n, 4); eq(row[0][0], ''); });
    a.on(() => S.saveMedication({ id: 'med-2', dose: '10mg' })); const again = a.on(() => loadOutbox(a.ls).map(x => x.id).join());
    test('editing one default medicine sends only that one', () => eq(again, 'med-2'));
  }
}

const snap = ls => JSON.stringify([...ls.m].sort());
const refused = fn => { try { fn(); return 'no error'; } catch (e) { return e.code; } };

function fullStorage() {
  suite('storage full');
  const ls = memory();
  globalThis.localStorage = ls; Date.now = () => (clock += 1000);
  S.migrateV2(); S.saveProfile({ allowanceMl: 1000 });
  const drink = S.logIntake(100, 'x'); S.logWeight(60); S.logSession({ postKg: 60 }); S.getMedications();
  const bp = S.logHdBp({ sys: 120, dia: 80 }), food = S.logFood({ name: 'Rice', grams: 10, per100: {} });
  const custom = S.saveCustomFood({ name: 'A', per100: {} }), lab = S.addLab({ date: '2026-01-01', values: {} });
  S.getTodayChecklist(); S.saveDietRules({});
  const backup = { ...S.exportAll(), weights: Array.from({ length: 50 }, (_, i) => ({ id: 'z' + i, day: '2026-01-01', ts: 1, kg: 60 })) };
  const ops = {
    logIntake: () => S.logIntake(250, 'x'), logWeight: () => S.logWeight(61.25), logSession: () => S.logSession({ postKg: 60 }),
    logHdBp: () => S.logHdBp({ sys: 100, dia: 70 }), logFood: () => S.logFood({ name: 'B', grams: 1, per100: {} }),
    saveProfile: () => S.saveProfile({ name: 'A much longer name than before' }), setScaleOffset: () => S.setScaleOffset(61, 60),
    saveMedication: () => S.saveMedication({ name: 'N', dose: '1' }), toggleMedicationTaken: () => S.toggleMedicationTaken('med-1'),
    saveCustomFood: () => S.saveCustomFood({ name: 'C', per100: {} }), addCustomFoods: () => S.addCustomFoods([{ name: 'D' }]),
    addLab: () => S.addLab({ date: '2026-01-02', values: {} }), saveDietRules: () => S.saveDietRules({ k: { base: 2000 } }),
    setPendingLimits: () => S.setPendingLimits({ fluid: 900 }), importAll: () => S.importAll(backup)
  };
  let emits = 0; const off = S.subscribe(() => { emits++; });
  const before = snap(ls);
  // Every amount of free space from none up: wherever the write stops, nothing may change.
  for (const [name, op] of Object.entries(ops)) {
    let bad = '', failures = 0;
    for (let room = 0; room < 6000; room += 7) {
      ls.cap = ls.size() + room; emits = 0;
      const r = refused(op);
      if (r === 'no error') break;
      failures++;
      if (r !== 'storage_full' || emits || snap(ls) !== before) { bad = `room ${room}: ${r}, emits ${emits}, changed ${snap(ls) !== before}`; break; }
    }
    ls.cap = Infinity; ls.m.clear(); JSON.parse(before).forEach(([k, v]) => ls.m.set(k, v));
    test(`${name}: refused, and nothing half-written`, () => { eq(bad, ''); eq(failures > 0, true); });
  }
  off();
  const none = { ...ls, getItem: ls.getItem, setItem() { throw new Error('blocked'); }, removeItem: ls.removeItem };
  globalThis.localStorage = none;
  const blocked = refused(() => S.logIntake(250, 'x')), kept = snap(ls) === before;
  test('storage blocked entirely: refused, old data intact', () => { eq(blocked, 'storage_full'); eq(kept, true); });
  const empty = { getItem: () => null, setItem() { throw new Error('blocked'); }, removeItem() {}, key: () => null, length: 0 };
  globalThis.localStorage = empty;
  const reads = refused(() => { S.migrateV2(); S.getProfile(); S.getMedications(); S.getTodayChecklist(); S.cacheFoods([{ name: 'x', source: 'fdc' }]); });
  test('the app still opens and food search still works when nothing can be stored', () => eq(reads, 'no error'));
  void [drink, bp, food, custom, lab];
}

async function fullSync() {
  const { a, b } = await paired();
  a.save({ allowanceMl: 800, name: 'A name long enough not to fit' }); await a.sync();
  const cursor = b.on(() => S.getSyncState().cursor);
  b.ls.cap = b.ls.size(); await b.sync();
  const after = b.on(() => S.getSyncState().cursor);
  b.ls.cap = Infinity; await b.sync();
  const got = b.get().allowanceMl;
  test('a synced limit that does not fit is fetched again, not skipped', () => { eq(after, cursor); eq(got, 800); });
}

async function oneCycle() {
  const ls = memory(), ops = [];
  let timers = [], during = null;
  globalThis.localStorage = ls; Date.now = () => (clock += 1000);
  S.migrateV2(); S.setSyncState({ consentVersion: CONSENT_VERSION, consentEmail: 'p@x' });
  const ack = b => ({ accepted: (b.records || []).map(r => ({ entity: r.entity, id: r.record.id })) });
  const engine = createEngine({ store: S, dailyLimit: 999, outbox: { load: () => loadOutbox(ls), save: l => saveOutbox(l, ls) },
    api: async (op, b) => { ops.push(op); const f = during; during = null; f?.(); return op === 'sync' ? { push: b.records && ack(b), pull: { records: [], cursor: 1 } } : ack(b); },
    auth: { getToken: () => 't', user: () => ({ email: 'p@x' }), clearToken() {} }, now: () => clock,
    setTimer: fn => { timers.push(fn); return 1; }, clearTimer: () => { timers = []; }, yieldFn: async () => {} });
  const off = S.subscribe(() => engine.localWrite());
  const settle = async () => {
    for (let i = 0; i < 6 && timers.length; i++) { const t = timers; timers = []; t.forEach(f => f()); await new Promise(r => setTimeout(r, 5)); }
    return ops.splice(0).filter(o => o === 'sync').length;
  };
  S.saveProfile({ name: 'A' }); await settle();
  S.logIntake(250, 'x'); const drink = await settle();
  S.saveProfile({ name: 'B' }); const setting = await settle();
  test('one save uses one of the four daily syncs', () => { eq(drink, 1); eq(setting, 1); });
  during = () => S.logIntake(100, 'y');
  S.logIntake(200, 'x'); await settle();
  const left = loadOutbox(ls).length;
  test('a drink added while a sync is running is still sent', () => eq(left, 0));
  off();
}
