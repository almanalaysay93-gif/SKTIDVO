/* ===================================================================
   views/sync.js — F-SYNC-01 UI: account/sync card in Settings, header
   status badge, consent sheet + gate, withdraw, delete-my-cloud-data,
   sign-out, privacy notice, clinician approval panel (T059–T061).
   Sync is optional: nothing here runs a Google request until the user
   taps "Sign in with Google" (or was signed in before).
   =================================================================== */

import { call } from '../sync/api.js';
import * as L from '../limits.js';
import * as S from '../store.js';
import { t } from '../i18n.js';
import { configured, engine, getRole, gis, lastEmail, setRole, signOut } from '../sync/client.js';
import { CONSENT_VERSION } from '../sync/config.js';
import { $, esc, fmtDate, fmtTime } from '../ui/format.js';
import { icon, statusChip } from '../ui/icons.js';
import { closeSheet, openSheet } from '../ui/sheet.js';
import { toast, toastError } from '../ui/toast.js';

const consentGiven = () => { const u = gis.currentUser(); const st = S.getSyncState(); return !!u && st.consentVersion === CONSENT_VERSION && st.consentEmail === u.email; };
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ''));

/** Pure: status → {icon, text, tone}. Icon + text always (A034, C008). */
export function statusLabel(s, tr = t, time = fmtTime) {
  switch (s.state) {
    case 'signin':  return { icon: 'alert', text: tr('sync.state.signin'), tone: 'warn' };
    case 'consent': return { icon: 'shield', text: tr('sync.state.consent'), tone: 'info' };
    case 'offline': return { icon: 'info', text: fill(tr('sync.state.offline'), { n: s.pending }), tone: 'info' };
    case 'syncing': return { icon: 'upload', text: tr('sync.state.syncing'), tone: 'info' };
    case 'pending': return { icon: 'upload', text: fill(tr('sync.state.pending'), { n: s.pending }), tone: 'info' };
    case 'synced':  return { icon: 'check-circle', text: fill(tr('sync.state.synced'), { time: time(s.lastSyncAt) }), tone: 'ok' };
    case 'quota':   return { icon: 'info', text: tr('sync.quotaReached'), tone: 'info' };
    case 'error':   return { icon: 'alert', text: tr('sync.state.error'), tone: 'warn' };
    default:        return { icon: 'info', text: tr('sync.state.off'), tone: 'off' };
  }
}

/* ---------- header badge (lives outside #main, survives render) ---------- */

/** Pure: offline wins over signed-out states in the header (no sign-in attempts offline). */
export function headerStatus(s, online) {
  return !online && (s.state === 'off' || s.state === 'signin') ? { ...s, state: 'offline' } : s;
}

export function paintHeader(s = engine.status()) {
  const b = $('#syncBadge');
  if (!b) return;
  const l = statusLabel(headerStatus(s, navigator.onLine !== false));
  b.dataset.tone = l.tone;
  b.innerHTML = `${icon(l.icon)}<span>${esc(l.text)}</span>`;
  b.setAttribute('aria-label', `${t('sync.title')}: ${l.text}`);
}

/** Settings card status line, refreshed in place on status events. */
export function paintSettings(s = engine.status()) {
  const el = $('#syncStatusLine');
  if (!el) return;
  const l = statusLabel(s);
  el.innerHTML = `${icon(l.icon)}<span>${esc(l.text)}</span>`;
  el.dataset.tone = l.tone;
  const u = $('#syncQuotaLine');
  if (u && s.quota) u.textContent = quotaText(s.quota);
  const btn = document.querySelector('[data-sync="now"]');
  if (btn) btn.disabled = !syncNowEnabled(s.quota);
}

/** Pure: "2 of 4 syncs used today". */
export function quotaText(q, tr = t) {
  return fill(tr('sync.quotaUsed'), { used: q.used, limit: q.limit });
}

/** Pure: manual Sync now is allowed only while today's allowance remains. */
export function syncNowEnabled(q) {
  return !q || q.remaining > 0;
}

/* ---------- signed-out note (Today + Settings; persistent, not a popup) ---------- */

/** Pure: show "data only on this phone" when sync is available but this device
    is not signed in + consented. */
export function shouldShowLocalOnlyNote({ configured: cfg, signedIn, consented }) {
  return !!cfg && !(signedIn && consented);
}

export function localOnlyNote() {
  const u = gis.currentUser();
  const consented = !!u && S.getSyncState().consentVersion === CONSENT_VERSION && S.getSyncState().consentEmail === u.email;
  if (!shouldShowLocalOnlyNote({ configured, signedIn: !!u, consented })) return '';
  if (!u && lastEmail()) return '';   // Today's account bar already offers "Sign in again"
  return `<p class="banner" id="localOnlyNote">${icon('info')}<span>${esc(t('sync.localOnly'))}</span>
    <button type="button" class="btn btn--ghost" data-sync="${u ? 'consent' : 'goSignin'}">${esc(u ? t('consent.review') : t('sync.signIn'))}</button></p>`;
}

/* ---------- Today account bar: visible Sign out / Sign in again ---------- */

/** Pure: which account control Today shows. */
export function accountBarMode({ configured: cfg, signedIn, wasSignedIn, online }) {
  if (!cfg) return 'none';
  if (signedIn) return 'signout';
  if (!wasSignedIn) return 'none';            // never signed in: welcome/local-only note handles it
  return online ? 'signinAgain' : 'offline';
}

export function accountBar() {
  const u = gis.currentUser();
  const mode = accountBarMode({ configured, signedIn: !!u, wasSignedIn: !!lastEmail(), online: navigator.onLine !== false });
  if (mode === 'none') return '';
  if (mode === 'signout') return `<div class="banner account-bar" id="accountBar">${icon('check-circle')}<span>${esc(fill(t('sync.signedInAs'), { email: u.email }))}</span>
    <button type="button" class="btn btn--ghost" data-sync="signout" id="btnSignOut">${icon('x')}<span>${esc(t('sync.signOut'))}</span></button></div>`;
  if (mode === 'offline') return `<div class="banner account-bar" id="accountBar">${icon('info')}<span>${esc(t('sync.offlineNoSignin'))}</span></div>`;
  return `<div class="banner account-bar" id="accountBar" data-tone="warn">${icon('alert')}<span>${esc(fill(t('sync.signInAgain'), { email: lastEmail() }))}</span>
    <button type="button" class="btn btn--primary" data-sync="signin" id="btnSignInAgain">${icon('shield')}<span>${esc(t('sync.signInAgainBtn'))}</span></button></div>`;
}

/* ---------- Settings section ---------- */

export function syncSection() {
  const user = gis.currentUser();
  const st = S.getSyncState();
  const s = engine.status();
  const l = statusLabel(s);
  const role = getRole();
  if (!configured) return '';
  return `
    <h2 class="section-title">${esc(t('sync.title'))}</h2>
    <div class="card" id="syncCard">
      <p class="hint">${esc(t('sync.hint'))}</p>
      ${user && consentGiven() ? '' : `<p class="banner">${icon('info')}<span>${esc(t('sync.localOnly'))}</span></p>`}
      <p class="banner sync-line" id="syncStatusLine" role="status" aria-live="polite" data-tone="${l.tone}">${icon(l.icon)}<span>${esc(l.text)}</span></p>
      ${user ? `
        <p class="row__sub">${esc(fill(t('sync.signedInAs'), { email: user.email }))}</p>
        ${s.state === 'consent' ? `
          <button type="button" class="btn btn--primary" data-sync="consent">${icon('shield')}<span>${esc(t('consent.review'))}</span></button>` : `
          ${s.quota ? `<p class="row__sub" id="syncQuotaLine">${esc(quotaText(s.quota))}</p>` : ''}
          <button type="button" class="btn btn--primary" data-sync="now"${syncNowEnabled(s.quota) ? '' : ' disabled'}>${icon('upload')}<span>${esc(t('sync.now'))}</span></button>`}
        <button type="button" class="btn btn--ghost" data-sync="signout">${icon('x')}<span>${esc(t('sync.signOut'))}</span></button>
        ${st.consentVersion ? `<button type="button" class="btn btn--ghost" data-sync="withdraw">${icon('shield')}<span>${esc(t('consent.withdraw'))}</span></button>` : ''}
        <button type="button" class="btn btn--danger" data-sync="deleteme">${icon('trash')}<span>${esc(t('sync.deleteCloud'))}</span></button>
      ` : `
        ${lastEmail() ? `<p class="row__sub">${esc(fill(t('sync.signInAgain'), { email: lastEmail() }))}</p>` : ''}
        <button type="button" class="btn btn--primary" data-sync="signin">${icon('shield')}<span>${esc(t(lastEmail() ? 'sync.signInAgainBtn' : 'welcome.signIn'))}</span></button>
        ${lastEmail() ? `<button type="button" class="btn btn--ghost" data-sync="signout" id="btnSignOutSettings">${icon('x')}<span>${esc(t('sync.signOut'))}</span></button>` : ''}
      `}
      <button type="button" class="btn btn--ghost" data-sync="privacy">${icon('info')}<span>${esc(t('privacy.open'))}</span></button>
    </div>
    ${role && role.clinician ? clinicianSection() : ''}`;
}

/* ---------- consent + privacy notice (T061) ---------- */

export function privacyNoticeHtml() {
  const items = ['purpose', 'data', 'recipients', 'developer', 'sheetEdit', 'retention', 'rights', 'deletion', 'withdraw', 'contact'];
  return `
    <p class="banner" data-tone="warn">${icon('alert')}<span>${esc(t('privacy.draft'))}</span></p>
    ${items.map(k => `<h3 class="sub-title">${esc(t('privacy.' + k + '.h'))}</h3><p class="hint">${esc(t('privacy.' + k))}</p>`).join('')}
    <p class="hint">${esc(fill(t('privacy.version'), { v: CONSENT_VERSION }))}</p>`;
}

function sheetPrivacy() {
  openSheet({ title: t('privacy.title'), body: `<div class="privacy">${privacyNoticeHtml()}</div>` });
}

/** Consent gate (FR016): sync starts only after "I agree" is recorded server-side. */
export function sheetConsent() {
  openSheet({
    title: t('consent.title'),
    body: `
      <p class="hint">${esc(t('consent.intro'))}</p>
      <div class="privacy">${privacyNoticeHtml()}</div>
      <div class="err" id="consentErr" role="alert" aria-live="polite"></div>
      <button type="button" class="btn btn--primary" id="consentYes">${icon('check')}<span>${esc(t('consent.agree'))}</span></button>
      <button type="button" class="btn btn--ghost" id="consentNo">${esc(t('consent.notNow'))}</button>`,
    onMount: sheet => {
      sheet.querySelector('#consentNo').addEventListener('click', closeSheet);
      sheet.querySelector('#consentYes').addEventListener('click', async e => {
        const btn = e.currentTarget;
        if (!navigator.onLine) { $('#consentErr').innerHTML = `${icon('alert')}<span>${esc(t('sync.needOnline'))}</span>`; return; }
        btn.disabled = true;
        try {
          await engine.giveConsent();
          closeSheet();
          toast(t('consent.saved'));
          if (location.hash === '#welcome') location.hash = '#today';
        } catch {
          btn.disabled = false;
          $('#consentErr').innerHTML = `${icon('alert')}<span>${esc(t('sync.failed'))}</span>`;
        }
      });
    }
  });
}

async function withdrawFlow() {
  if (!confirm(t('consent.withdrawConfirm'))) return;
  const r = await engine.withdraw();
  toast(r.recorded ? t('consent.withdrawn') : t('consent.withdrawnLater'));
  offerDelete();
}

function offerDelete() {
  openSheet({
    title: t('sync.deleteCloud'),
    body: `
      <p class="hint">${esc(t('sync.deleteOffer'))}</p>
      <button type="button" class="btn btn--danger" id="delYes">${icon('trash')}<span>${esc(t('sync.deleteCloud'))}</span></button>
      <button type="button" class="btn btn--ghost" id="delNo">${esc(t('sync.keepCloud'))}</button>`,
    onMount: sheet => {
      sheet.querySelector('#delNo').addEventListener('click', closeSheet);
      sheet.querySelector('#delYes').addEventListener('click', () => { closeSheet(); deleteFlow(true); });
    }
  });
}

/** FR027: confirm → server deletes all rows for this Google account; local data stays. */
async function deleteFlow(confirmed = false) {
  if (!gis.getToken()) { toastError(t('sync.state.signin')); return; }
  if (!navigator.onLine) { toastError(t('sync.needOnline')); return; }
  if (!confirmed && !confirm(t('sync.deleteConfirm'))) return;
  try {
    await engine.deleteMe();
    toast(t('sync.deleted'));
  } catch {
    toastError(t('sync.failed'));
  }
}

/** Preload Google's script on sign-in screens so the popup opens inside the tap. */
globalThis.addEventListener?.('view:rendered', () => {
  if (navigator.onLine && document.querySelector('[data-sync="signin"]')) gis.preload();
});

/** One tap on our button → Google's sign-in popup. The server verifies the token. */
export async function signInFlow() {
  if (!navigator.onLine) { toastError(t('sync.needOnline')); return; }
  try {
    await gis.popupSignIn(raw => call('whoami', {}, { idToken: raw }).then(me => { setRole(me); return me; }));
  } catch (err) {
    const msg = String(err && err.message || '');
    if (msg === 'popup_closed' || msg === 'access_denied') return;   // user closed the popup
    // Chrome/Safari blocked the popup (not a network failure): tell the patient how to fix it.
    // Short step code so a failure can be reported exactly (no personal data).
    const code = msg.replace(/[^a-z_0-9]/gi, '').slice(0, 40) || 'unknown';
    toastError(t(msg === 'popup_failed' ? 'sync.popupBlocked' : 'sync.signInFailed') + ' [' + code + ']');
    console.warn('[sktidvo sign-in]', code);
  }
}

/* ---------- clinician panel (T060, FR024/FR031) ---------- */

let patients = null;

function clinicianSection() {
  return `
    <h2 class="section-title">${esc(t('clin.title'))}</h2>
    <div class="card" id="clinCard">
      <p class="hint">${esc(t('clin.hint'))}</p>
      <button type="button" class="btn btn--ghost" data-sync="clin-load">${icon('download')}<span>${esc(t('clin.load'))}</span></button>
      <div id="clinList">${patients ? patientList() : ''}</div>
    </div>`;
}

function patientList() {
  if (!patients.length) return `<p class="hint">${esc(t('clin.none'))}</p>`;
  return patients.map(p => `
    <button type="button" class="row" data-sync="clin-open" data-email="${esc(p.email)}">
      <span class="row__icon">${icon('heart-pulse')}</span>
      <span class="row__body"><span class="row__title">${esc(p.name || p.email)}</span><span class="row__sub">${esc(p.email)}</span></span>
      ${icon('chevron-right')}
    </button>`).join('');
}

async function loadPatients() {
  if (!navigator.onLine) { toastError(t('clin.needOnline')); return; }
  try {
    const d = await engine.call('patients', {});
    patients = (d.patients || []).sort((a, b) => String(a.name || a.email).localeCompare(String(b.name || b.email)));
    const el = $('#clinList');
    if (el) el.innerHTML = patientList();
  } catch (e) {
    toastError(e && e.status === 403 ? t('clin.forbidden') : t('sync.failed'));
  }
}

const LIMIT_KEYS = [['na', 'mg'], ['k', 'mg'], ['p', 'mg'], ['protein', 'g'], ['fluid', 'ml']];

const RULE_LABS = ['', ...L.LAB_KEYS];

function rulesForm(rules) {
  const n = (id, label, v) => `<div class="field"><label for="${id}">${esc(t(label))}</label>
    <input class="input" id="${id}" type="number" inputmode="decimal" min="0" step="any" value="${esc(v ?? '')}"></div>`;
  return L.MINERALS.map(k => {
    const r = rules[k] || {};
    return `<fieldset class="rule"><legend>${esc(t('diet.' + k))}</legend>
      ${n(`r-${k}-base`, 'rules.base', r.base)}
      <div class="field"><label for="r-${k}-lab">${esc(t('rules.ifLab'))}</label>
        <select class="input" id="r-${k}-lab">${RULE_LABS.map(l => `<option value="${l}" ${(r.lab || '') === l ? 'selected' : ''}>${esc(t(l ? 'lab.' + l : 'rules.none'))}</option>`).join('')}</select></div>
      <div class="field-row">${n(`r-${k}-thr`, 'rules.over', r.threshold)}${n(`r-${k}-then`, 'rules.then', r.then)}</div>
    </fieldset>`;
  }).join('') + n('r-gpk', 'rules.gPerKg', rules.protein?.gPerKg);
}

function readRules(sheet) {
  const q = id => sheet.querySelector('#' + id);
  const n = id => { const raw = q(id).value.trim(); const v = Number(raw); return raw === '' || !Number.isFinite(v) || v < 0 ? null : v; };
  const rules = {};
  for (const k of L.MINERALS) rules[k] = { base: n(`r-${k}-base`), lab: q(`r-${k}-lab`).value, threshold: n(`r-${k}-thr`), then: n(`r-${k}-then`) };
  rules.protein = { gPerKg: n('r-gpk') };
  return rules;
}

/** Suggested numbers, each with the reason it was chosen. */
function suggestionHtml(sg, rules, profile) {
  const why = (k, r) => k === 'protein'
    ? (r.value == null ? t('sug.noWeight') : fill(t('sug.weight'), { g: rules.protein.gPerKg, kg: profile.dryWeightKg }))
    : fill(t('sug.' + r.why), { lab: r.lab ? t('lab.' + r.lab) : '', v: r.labValue, x: r.threshold });
  const note = key => `<p class="hint">${icon('info')} ${esc(t(key))}</p>`;
  return `
    <p class="hint">${esc(sg.lab ? fill(t('sug.basedOn'), { date: sg.lab.date }) : t('sug.noLab'))}</p>
    ${LIMIT_KEYS.filter(([k]) => sg.rows[k]).map(([k, u]) => {
      const r = sg.rows[k];
      return `<div class="sug"><div class="sug__head"><span>${esc(t('diet.' + k))}</span><b class="tnum">${r.value == null ? '—' : `${esc(r.value)} ${u}`}</b></div>
        <p class="hint">${r.why === 'high' || r.why === 'low' ? icon('alert') + ' ' : ''}${esc(why(k, r))}</p></div>`;
    }).join('')}
    ${sg.proteinClash ? note('sug.clash') : ''}
    ${note('sug.proteinNote')}
    <p class="hint">${icon('info')} ${esc(fill(t('sug.fluidNote'), { ml: profile.allowanceMl ?? '—' }))}</p>`;
}

const SOURCES = [
  ['KDOQI Nutrition in CKD, 2020 update', 'https://doi.org/10.1053/j.ajkd.2020.05.006'],
  ['EBPG Guideline on Nutrition, 2007', 'https://doi.org/10.1093/ndt/gfm020'],
  ['K/DOQI Bone Metabolism, 2003 (3.2, 4.1)', 'https://kidneyfoundation.cachefly.net/professionals/KDOQI/guidelines_bone/guide4.htm']
];

/** sign: the signature already written for this patient; never carried to another. */
async function openPatient(email, sign = null) {
  if (!navigator.onLine) { toastError(t('clin.needOnline')); return; }
  let recs;
  try { recs = (await engine.call('patientRecords', { email })).records || []; }
  catch (e) { toastError(e && e.status === 403 ? t('clin.forbidden') : t('sync.failed')); return; }
  const labs = recs.filter(r => r.entity === 'labs').map(r => r.record).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const profile = (recs.find(r => r.entity === 'profile') || {}).record?.value || {};
  const lim = (recs.find(r => r.entity === 'limits') || {}).record || { id: 'limits', value: {} };
  const v = lim.value || {};
  const set = v.pending || v.current || {};
  // Only rules saved inside an approval count: v.rules can be written by the patient's phone.
  const rules0 = v.current?.rules || L.REFERENCE_RULES;
  const num = x => (x == null ? '' : esc(x));
  openSheet({
    title: email,
    body: `
      <h3 class="sub-title">${esc(t('sign.title'))}</h3>
      <p class="hint">${esc(t('sign.hint'))}</p>
      <div class="field"><label for="signName">${esc(t('sign.name'))}</label>
        <input class="input" id="signName" type="text" autocomplete="off" maxlength="80" aria-describedby="signErr" value="${esc(sign?.signedName ?? '')}"></div>
      <div class="field"><label for="signRole">${esc(t('sign.role'))}</label>
        <select class="input" id="signRole" aria-describedby="signErr"><option value="">${esc(t('sign.choose'))}</option>
          ${L.SIGN_ROLES.map(r => `<option value="${r}" ${sign?.signedRole === r ? 'selected' : ''}>${esc(t('sign.' + r))}</option>`).join('')}</select></div>
      <div class="err" id="signErr" role="alert" aria-live="polite"></div>
      <h3 class="sub-title">${esc(t('diet.labs'))}</h3>
      ${labs.length ? labs.map(l => `
        <div class="lab">
          <div class="lab__head"><strong class="tnum">${esc(l.date)}</strong>${statusChip(esc(l.status), esc(t('lab.' + l.status)))}</div>
          <p class="lab__vals">${Object.entries(l.values || {}).filter(([, x]) => x != null).map(([k, x]) => `${esc(t('lab.' + k))} <b class="tnum">${esc(x)}</b>${l.units?.[k] ? ' ' + esc(l.units[k]) : ''}`).join(' · ')}</p>
          ${l.status === 'approved' ? `<p class="hint">${esc(L.signer(l, t))}</p>` : ''}
          ${l.status === 'pending' ? `<div class="btn-pair">
            <button type="button" class="btn btn--ghost" data-clin="approve" data-entity="labs" data-id="${esc(l.id)}">${icon('check')}<span>${esc(t('clinic.approve'))}</span></button>
            <button type="button" class="btn btn--danger" data-clin="reject" data-entity="labs" data-id="${esc(l.id)}">${icon('x')}<span>${esc(t('clinic.reject'))}</span></button></div>` : ''}
        </div>`).join('') : `<p class="hint">${esc(t('diet.labsEmpty'))}</p>`}
      <h3 class="sub-title">${esc(t('rules.current'))}</h3>
      <p class="hint">${v.current ? esc(fill(t('diet.approvedBy'), { name: L.signer(v.current, t), date: v.current.approvedAt ? fmtDate(v.current.approvedAt) : '—' })) : esc(t('rules.none2'))}</p>
      ${v.current ? `<p class="lab__vals">${LIMIT_KEYS.map(([k, u]) => `${esc(t('diet.' + k))} <b class="tnum">${v.current[k] == null ? '—' : `${esc(v.current[k])} ${u}`}</b>`).join(' · ')}</p>` : ''}
      <h3 class="sub-title">${esc(t('sug.title'))}</h3>
      <p class="hint">${esc(t('sug.hint'))}</p>
      <div class="field" id="phosWrap" hidden><label for="clPhosUnit">${esc(t('phos.unit'))}</label>
        <select class="input" id="clPhosUnit"><option value="">${esc(t('sign.choose'))}</option><option value="mg">mg/dL</option><option value="mmol">mmol/L</option></select></div>
      <div id="sugBox" aria-live="polite"></div>
      <button type="button" class="btn btn--ghost" data-clin="useSuggested">${icon('activity')}<span>${esc(t('sug.use'))}</span></button>
      <details><summary>${esc(t('rules.edit'))}</summary>
        <p class="hint">${esc(t('rules.hint'))}</p>${rulesForm(rules0)}</details>
      <details><summary>${esc(t('sug.sources'))}</summary>
        ${SOURCES.map(([n, u]) => `<p class="hint"><a href="${u}" target="_blank" rel="noopener noreferrer">${esc(n)}</a></p>`).join('')}</details>
      <h3 class="sub-title">${esc(t('clin.editLimits'))}</h3>
      ${v.pending ? `<p class="banner">${icon('info')}<span>${esc(t('rules.pendingTitle'))}</span></p>
        <button type="button" class="btn btn--danger" data-clin="reject" data-entity="limits" data-id="limits">${icon('x')}<span>${esc(t('clinic.reject'))}</span></button>` : ''}
      ${LIMIT_KEYS.map(([k, u]) => `<div class="field"><label for="cl_${k}">${esc(t('diet.' + k))} (${u})</label>
        <input class="input" id="cl_${k}" type="number" inputmode="decimal" min="0" step="any" value="${num(set[k])}"></div>`).join('')}
      <div class="err" id="clinErr" role="alert" aria-live="polite"></div>
      <button type="button" class="btn btn--primary" data-clin="saveLimits">${icon('check')}<span>${esc(t('clin.saveLimits'))}</span></button>`,
    onMount: sheet => {
      const q = sel => sheet.querySelector(sel);
      let sg;
      const paint = () => {
        const rules = readRules(sheet);
        sg = L.suggestForClinic(labs, rules, profile, q('#clPhosUnit').value);
        q('#phosWrap').hidden = !sg.needUnit;
        q('#sugBox').innerHTML = suggestionHtml(sg, rules, profile);
      };
      paint();
      sheet.addEventListener('input', e => { if (e.target.closest('.rule, #r-gpk, #clPhosUnit')) paint(); });
      const signature = () => {
        const s = L.readSignature(q('#signName').value, q('#signRole').value);
        const nameOk = !!L.readSignature(q('#signName').value, L.SIGN_ROLES[0]);
        q('#signName').setAttribute('aria-invalid', String(!nameOk));
        q('#signRole').setAttribute('aria-invalid', String(!q('#signRole').value));
        q('#signErr').innerHTML = s ? '' : `${icon('alert')}<span>${esc(t('sign.required'))}</span>`;
        if (!s) q(nameOk ? '#signRole' : '#signName').focus();
        return s;
      };
      sheet.addEventListener('click', async e => {
        const b = e.target.closest('[data-clin]');
        if (!b || b.disabled) return;
        const act = b.dataset.clin;
        if (act === 'useSuggested') {
          for (const [k, r] of Object.entries(sg.rows)) if (r.value != null) q('#cl_' + k).value = r.value;
          q('#cl_na').focus();
          toast(t('sug.filled'));
          return;
        }
        const s = act === 'reject' ? L.readSignature(q('#signName').value, q('#signRole').value) : signature();
        if (!s && act !== 'reject') return;
        b.disabled = true;
        try {
          if (act === 'saveLimits') {
            const next = {};
            for (const [k] of LIMIT_KEYS) {
              const raw = q('#cl_' + k).value.trim();
              const n = raw === '' ? null : Number(raw);
              if (n !== null && (!Number.isFinite(n) || n < 0)) { $('#clinErr').innerHTML = `${icon('alert')}<span>${esc(t('common.required'))}</span>`; b.disabled = false; return; }
              next[k] = n;
            }
            const rules = readRules(sheet);
            if (JSON.stringify(rules) !== JSON.stringify(L.REFERENCE_RULES)) next.rules = rules;
            const rec = { ...lim, value: { ...v, current: { ...next, ...s, labId: sg.lab?.id ?? null, computedAt: Date.now() }, pending: null, rules: v.rules || {} },
              updatedAt: lim.updatedAt || Date.now(), deviceId: 'clinician', deleted: false };
            await engine.call('clinicianEdit', { email, entity: 'limits', record: rec });
          } else if (act === 'approve') {
            // clinicianEdit, not approve: it keeps the written name with the lab.
            const l = labs.find(x => x.id === b.dataset.id);
            await engine.call('clinicianEdit', { email, entity: 'labs', record: { ...l, ...s, updatedAt: l.updatedAt || Date.now(), deviceId: 'clinician', deleted: false } });
          } else {
            await engine.call('approve', { email, entity: b.dataset.entity, id: b.dataset.id, status: 'rejected' });
          }
          toast(t(act === 'reject' ? 'clinic.rejected' : 'clinic.done'));
          openPatient(email, s);
        } catch (err) {
          b.disabled = false;
          toastError(err && err.status === 403 ? t('clin.forbidden') : t('sync.failed'));
        }
      });
    }
  });
}

/* ---------- events (delegated from events.js) ---------- */

export function onSyncClick(e) {
  const el = e.target.closest('[data-sync],#syncBadge');
  if (!el) return false;
  if (el.id === 'syncBadge') return gis.currentUser() ? 'settings' : 'welcome';
  switch (el.dataset.sync) {
    case 'goSignin': return 'welcome';
    case 'signin': signInFlow(el.dataset.slot || '#gisButton'); break;
    case 'now': if (engine.canSyncNow()) engine.run(); else toastError(t('sync.quotaReached')); break;
    case 'consent': sheetConsent(); break;
    case 'signout': signOut(); toast(t('sync.signedOut')); break;
    case 'withdraw': withdrawFlow(); break;
    case 'deleteme': deleteFlow(false); break;
    case 'privacy': sheetPrivacy(); break;
    case 'clin-load': loadPatients(); break;
    case 'clin-open': openPatient(el.dataset.email); break;
  }
  return true;
}

/** When a token arrives and consent is missing, show the consent sheet once. */
export function maybePromptConsent(s) {
  if (s.state === 'consent' && !document.getElementById('sheet')) sheetConsent();
}
