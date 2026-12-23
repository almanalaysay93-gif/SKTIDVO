/* ===================================================================
   sync/merge.js — pure LWW merge, tombstones, stale-device resync
   (plan §14.3 steps 3 and 8). No storage, no network.
   Record: {id, ..., updatedAt, deviceId, deleted, syncedAt?}
   =================================================================== */

import { isDirty, stableJson } from './meta.js';

/** Last-writer-wins: higher updatedAt, tie → higher deviceId. Returns the winner. */
export function lww(a, b) {
  if (!a) return b;
  if (!b) return a;
  if (a.updatedAt !== b.updatedAt) return a.updatedAt > b.updatedAt ? a : b;
  return String(a.deviceId) >= String(b.deviceId) ? a : b;
}

const sameVersion = (a, b) => a.updatedAt === b.updatedAt && a.deviceId === b.deviceId;
const acked = (r, now) => ({ ...r, syncedAt: now });

const same = (a, b) => stableJson(a) === stableJson(b);

/* Ticks merge one by one, not a day at a time. Field name = 'YYYY-MM-DD|id'.
   medLogs: {day: {slot: bool}}; checklist: {day: [{id, text, done}]}. */
const TICKS = {
  medLogs: {
    read: day => Object.entries(day || {}).map(([slot, on]) => [slot, on === true]),
    build: (on, l, r) => Object.fromEntries([...new Set([...Object.keys(r || {}), ...Object.keys(l || {})])].map(slot => [slot, on(slot)]))
  },
  checklist: {
    read: day => (Array.isArray(day) ? day : []).map(i => [i.id, i.done === true]),
    build: (on, l, r) => [...new Map([...(l || []), ...(r || [])].map(i => [i.id, i])).values()].map(i => ({ ...i, done: on(i.id) }))
  }
};
export const isTicks = entity => Object.hasOwn(TICKS, entity);

/** A record's value as {field: value}, one entry per thing the user can change. */
export function fieldsOf(entity, value) {
  if (!isTicks(entity)) return value || {};
  const out = {};
  for (const [day, v] of Object.entries(value || {})) for (const [id, on] of TICKS[entity].read(v)) out[day + '|' + id] = on;
  return out;
}

function valueOf(entity, fields, l, r) {
  if (!isTicks(entity)) return fields;
  const out = {};
  for (const day of new Set([...Object.keys(l || {}), ...Object.keys(r || {})])) {
    out[day] = TICKS[entity].build(id => fields[day + '|' + id] === true, l?.[day], r?.[day]);
  }
  return out;
}

/** What a missing field means: an absent tick is an open one. */
export const blank = entity => (isTicks(entity) ? false : null);

/** Merge field by field? Queued ticks without `edits` too: they started open. */
const byField = (l, queued) => !!l.edits || (queued && isTicks(l.id));

/**
 * Two versions of a record that lists its own changed fields (`edits`, see
 * store.js). A field not changed here takes the server's value. A changed one
 * is kept if the server still has the value it was changed from, or if the
 * change is newer than the server's version.
 */
export function mergeFields(l, r, now) {
  const none = blank(l.id), mine = fieldsOf(l.id, l.value), theirs = fieldsOf(l.id, r.value);
  const changed = l.edits || Object.fromEntries(Object.keys(mine).filter(f => mine[f]).map(f => [f, { at: l.updatedAt, base: false }]));
  const fields = { ...mine, ...theirs };
  const edits = {};
  for (const [f, e] of Object.entries(changed)) {
    const t = theirs[f] ?? none;
    if (same(t, mine[f])) continue;
    if (!(f in theirs) || same(t, e.base) || e.at > r.updatedAt) {
      fields[f] = mine[f];
      edits[f] = { at: e.at, base: t };
    }
  }
  const value = valueOf(l.id, fields, l.value, r.value);
  if (!Object.keys(edits).length) return acked({ ...stripFlags(r), value, edits }, now);   // empty, not absent: absent = unknown
  return { ...l, value, edits, updatedAt: Math.max(l.updatedAt, r.updatedAt + 1) };   // still queued
}

/**
 * Normal pull merge. Remote rows are server state (acknowledged).
 * outboxIds = Set of ids queued locally.
 * Returns {list, changed} — `list` is the full new local list.
 */
export function merge(local, remote, now, outboxIds = new Set()) {
  const map = new Map(local.map(r => [r.id, r]));
  let changed = false;
  for (const r of remote) {
    const l = map.get(r.id);
    if (!l) { map.set(r.id, acked(stripFlags(r), now)); changed = true; continue; }
    if (sameVersion(l, r)) {
      if (l.syncedAt !== now && isDirty(l)) { map.set(r.id, acked(stripFlags(l), now)); changed = true; }
      continue;
    }
    if (byField(l, outboxIds.has(l.id))) { map.set(r.id, mergeFields(l, r, now)); changed = true; continue; }
    if (lww(l, r) === r) { map.set(r.id, acked(stripFlags(r), now)); changed = true; }
    // local wins: keep it (still dirty, stays in the outbox)
  }
  return { list: [...map.values()], changed };
}

/**
 * Stale-device resync after `cursor_too_old` (§14.3 step 8).
 * snapshot = full server state for this email/entity.
 * outboxIds = Set of ids queued locally. purgedBefore = server watermark (ms).
 * Returns {list, push}: `push` = records to re-push; never-synced ones carry
 * neverSynced:true so the server exempts them from the watermark.
 */
export function resync(local, snapshot, { now, purgedBefore = 0, outboxIds = new Set() }) {
  const snap = new Map(snapshot.map(r => [r.id, r]));
  const out = new Map();
  const push = [];
  for (const l of local) {
    const s = snap.get(l.id);
    const synced = Number.isFinite(l.syncedAt);
    if (s && byField(l, outboxIds.has(l.id)) && !sameVersion(l, s)) {
      const m = mergeFields(l, s, now);
      out.set(l.id, m);
      if (Object.keys(m.edits).length) push.push(synced ? m : { ...m, neverSynced: true });
      continue;
    }
    if (!synced) {
      // never acknowledged: keep regardless of age, re-push flagged (C005)
      const win = s ? lww(l, s) : l;
      out.set(l.id, win === l ? l : acked(stripFlags(s), now));
      if (win === l) push.push({ ...l, neverSynced: true });
      continue;
    }
    if (!s) continue;                 // synced but gone from server: deleted + purged elsewhere
    const dirty = l.updatedAt > l.syncedAt;
    const win = lww(l, s);
    if (win === l && !sameVersion(l, s)) {
      out.set(l.id, l);
      if (dirty || (outboxIds.has(l.id) && l.updatedAt >= purgedBefore)) push.push(l);
    } else {
      out.set(l.id, acked(stripFlags(s), now));
    }
  }
  for (const s of snapshot) if (!out.has(s.id) && !local.some(l => l.id === s.id)) out.set(s.id, acked(stripFlags(s), now));
  return { list: [...out.values()], push };
}

/** Set syncedAt on acknowledged ids (push ack). Server-normalized records replace local ones. */
export function markAcked(list, ackedIds, now, normalized = []) {
  const norm = new Map(normalized.map(r => [r.id, r]));
  const ids = new Set(ackedIds);
  return list.map(r => {
    if (!ids.has(r.id)) return r;
    const n = norm.get(r.id);
    return acked(stripFlags(n ? { ...r, ...n } : r), now);
  });
}

function stripFlags(r) {
  const { neverSynced, edits, serverSeq, serverUpdatedAt, ...rest } = r;
  return rest;
}
