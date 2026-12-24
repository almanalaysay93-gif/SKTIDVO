/* Tests for sw.js SHELL completeness â€” FR003 / T027. Node-only (reads files). */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { suite, test, eq } from './harness.js';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');

function walk(dir) {
  const out = [];
  for (const name of readdirSync(new URL(dir, root))) {
    const rel = dir + name;
    if (statSync(new URL(rel, root)).isDirectory()) out.push(...walk(rel + '/'));
    else out.push(rel);
  }
  return out;
}

/** Run the real install and activate handlers over fake caches holding v41. */
async function update(src, failing) {
  const stores = new Map([['sktidvo-v41', new Set(['old'])]]), on = {}, urlOf = r => r.url ?? r;
  const fetchFile = async r => { if (urlOf(r) === failing) throw new TypeError('network'); return { ok: true, clone() { return this; } }; };
  const cache = set => ({
    put: async r => { set.add(urlOf(r)); },
    addAll: async rs => { await Promise.all(rs.map(fetchFile)); rs.forEach(r => set.add(urlOf(r))); }
  });
  const caches = {
    open: async n => { if (!stores.has(n)) stores.set(n, new Set()); return cache(stores.get(n)); },
    keys: async () => [...stores.keys()], delete: async n => stores.delete(n)
  };
  const self = { addEventListener: (n, fn) => { on[n] = fn; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  new Function('self', 'caches', 'fetch', 'Request', 'location', src)(self, caches, fetchFile,
    class { constructor(url, o) { this.url = url; this.cache = o?.cache; } }, { origin: 'http://x' });
  const run = async n => { let p; on[n]({ waitUntil: x => { p = x; } }); await p; };
  let installed = true;
  try { await run('install'); } catch { installed = false; }
  if (installed) await run('activate');   // the browser activates only after a good install
  return { installed, old: stores.get('sktidvo-v41')?.size ?? 0, now: stores.get('sktidvo-v42')?.size ?? 0 };
}

export async function runSwTests() {
  suite('sw');
  const src = read('sw.js');
  const shell = [...src.match(/const SHELL = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  const has = p => shell.includes('./' + p);
  const good = await update(src, null), broken = await update(src, './js/router.js');

  test('P2: one failed file fails the install; the old cache stays', () => {
    eq(broken.installed, false); eq(broken.old, 1); eq(broken.now, 0);
  });
  test('P2: a complete install holds every SHELL file, then drops the old cache', () => {
    eq(good.installed, true); eq(good.now, shell.length); eq(good.old, 0);
  });

  test('cache name bumped to sktidvo-v42', () => eq(/const CACHE = 'sktidvo-v42'/.test(src), true));
  test('SHELL has ./, index.html, manifest', () => {
    eq(shell.includes('./'), true); eq(has('index.html'), true); eq(has('manifest.webmanifest'), true);
  });
  test('SHELL lists every js/**/*.js', () => {
    const missing = walk('js/').filter(f => f.endsWith('.js') && !has(f));
    eq(missing.join(), '');
  });
  test('SHELL lists every css/*.css', () => {
    const missing = walk('css/').filter(f => f.endsWith('.css') && !has(f));
    eq(missing.join(), '');
  });
  test('SHELL lists every assets/fonts/*.woff2 (install ignores a miss, so it would be silent)', () => {
    const fonts = walk('assets/fonts/').filter(f => f.endsWith('.woff2'));
    eq(fonts.length > 0, true);
    eq(fonts.filter(f => !has(f)).join(), '');
  });
  test('SHELL lists every asset used by css', () => {
    const used = walk('css/').flatMap(f => [...read(f).matchAll(/url\("?\.\.\/(assets\/[^")]+)/g)].map(m => m[1]));
    eq(used.includes('assets/skti-loading.webp'), true);
    eq(used.filter(f => !has(f)).join(), '');
  });
  test('SHELL lists every asset used by js', () => {
    const used = walk('js/').filter(f => f.endsWith('.js')).flatMap(f => [...read(f).matchAll(/assets\/[\w./-]+\.\w+/g)].map(m => m[0]));
    eq(used.includes('assets/skti-building-3d-still.webp'), true);
    eq(used.filter(f => !has(f)).join(), '');
  });
  test('welcome building: plays once, 1.4 to 1.5 s, 200 KB at most with its still', () => {
    const [anim, still] = ['', '-still'].map(s => readFileSync(new URL(`assets/skti-building-3d${s}.webp`, root)));
    let loops = null, ms = 0;
    for (let at = 12; at + 8 <= anim.length;) {   // RIFF chunks: 4-byte name, 4-byte size, data padded to even
      const id = anim.toString('latin1', at, at + 4), size = anim.readUInt32LE(at + 4);
      if (id === 'ANIM') loops = anim.readUInt16LE(at + 12);
      if (id === 'ANMF') ms += anim.readUIntLE(at + 20, 3);
      at += 8 + size + size % 2;
    }
    eq(loops, 1); eq(ms >= 1400 && ms <= 1500, true, ms + ' ms ');
    eq(anim.length + still.length <= 200 * 1024, true, anim.length + still.length + ' bytes ');
  });
  test('SHELL lists assets referenced by index.html and manifest', () => {
    const refs = new Set([...read('index.html').matchAll(/(assets\/[\w.-]+)/g), ...read('manifest.webmanifest').matchAll(/(assets\/[\w.-]+)/g)].map(m => m[1]));
    eq([...refs].filter(r => !has(r)).join(), '');
  });
  test('every SHELL entry exists on disk', () => {
    eq(shell.filter(p => p !== './' && !existsSync(new URL(p.slice(2), root))).join(), '');
  });
  test('index.html links every css file and loads js/main.js', () => {
    const html = read('index.html');
    eq(walk('css/').filter(f => f.endsWith('.css') && !html.includes(`href="${f}"`)).join(), '');
    eq(html.includes('src="js/main.js"'), true);
  });
  test('T062 Google sign-in/sync origins are network-only (never cached)', () => {
    eq(/GOOGLE_ORIGINS\.includes\(url\.origin\)\) return;/.test(src), true);
    for (const o of ['https://accounts.google.com', 'https://script.google.com', 'https://script.googleusercontent.com', 'https://oauth2.googleapis.com'])
      eq(src.includes(`'${o}'`), true, o + ' ');
  });
  test('T062 CSP: GIS scoped to /gsi/, Apps Script + redirect host in connect-src, no unsafe-eval', () => {
    const csp = read('index.html').match(/Content-Security-Policy" content="([^"]+)"/)[1];
    eq(/script-src 'self' https:\/\/accounts\.google\.com\/gsi\/client;/.test(csp), true);
    eq(/frame-src https:\/\/accounts\.google\.com\/gsi\/;/.test(csp), true);
    eq(/connect-src[^;]*https:\/\/script\.google\.com[^;]*https:\/\/script\.googleusercontent\.com[^;]*https:\/\/accounts\.google\.com\/gsi\//.test(csp), true);
    eq(csp.includes('unsafe-eval'), false);
  });
  test('food APIs are network-only', () => {
    eq(/FOOD_ORIGINS\.includes\(url\.origin\)\) return;/.test(src), true);
  });
}
