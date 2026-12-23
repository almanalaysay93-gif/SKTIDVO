// Lumia palette gate. Run: node lumia/contrast.mjs [css/tokens.css]
// Checks every colour pair in DESIGN.md, with the TASTE_REVIEW.md section colours. With a path, also checks that the CSS uses the same hex values.
import { readFileSync } from 'node:fs';

const T = {
  bg: '#000000', surface: '#1F1F1F', fg: '#FFFFFF', 'fg-muted': '#BFBFBF', disabled: '#8C8C8C', 'on-light': '#000000',
  'input-bg': '#BFBFBF', 'input-focus': '#FFFFFF', placeholder: '#404040',
  ok: '#FFFFFF', warn: '#F0A30A', danger: '#FF8A7A', 'danger-fill': '#A20025',
  'sec-fluid': '#007AC2', 'sec-weight': '#4B8512', 'sec-meds': '#AA00FF', 'sec-diet': '#0050EF',
  'sec-dialysis': '#C838A0', 'sec-settings': '#5F6F7F'
};
const SECTIONS = Object.keys(T).filter(k => k.startsWith('sec-'));

// [foreground, background, minimum, use]
const PAIRS = [
  ['fg', 'bg', 7, 'body text, page titles, icons, button outlines, focus ring'],
  ['fg', 'surface', 7, 'body text on sheets and app bar; focus ring'],
  ['fg-muted', 'bg', 7, 'hints, captions, legends, reference line'],
  ['fg-muted', 'surface', 7, 'hints on sheets, idle app bar labels'],
  ['on-light', 'fg', 7, 'pressed button, selected segment, toast, today cell'],
  ['disabled', 'bg', 4.5, 'disabled label and outline'],
  ['disabled', 'surface', 4.5, 'disabled label and outline on sheets'],
  ['on-light', 'input-bg', 7, 'input text'],
  ['on-light', 'input-focus', 7, 'focused input text'],
  ['on-light', 'disabled', 4.5, 'disabled input text'],
  ['placeholder', 'input-bg', 4.5, 'placeholder'],
  ['placeholder', 'input-focus', 4.5, 'placeholder, focused'],
  ['input-bg', 'bg', 3, 'input boundary'],
  ['input-bg', 'surface', 3, 'input boundary on sheets'],
  ['ok', 'bg', 7, 'ok text, icon, outline'],
  ['ok', 'surface', 7, 'ok text on sheets'],
  ['warn', 'bg', 7, 'warn text, icon, outline, bar'],
  ['warn', 'surface', 7, 'warn text on sheets'],
  ['on-light', 'warn', 7, 'text on warn band'],
  ['danger', 'bg', 7, 'danger text, icon, outline, bar, tile notice'],
  ['danger', 'surface', 7, 'danger text on sheets'],
  ['fg', 'danger-fill', 7, 'all text, outline and icon on the danger card'],
  ...SECTIONS.flatMap(s => [
    ['fg', s, 4.5, 'tile, primary button and current-tab labels'],
    [s, 'bg', 3, 'tile boundary, chart marks'],
  ]),
];

const lin = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
  .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = h => { const [r, g, b] = lin(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

let fails = 0, checks = 0;
const report = (ok, line) => { checks++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'} ${line}`); };

for (const [f, b, min, use] of PAIRS) {
  const r = ratio(T[f], T[b]);
  report(r >= min, `${r.toFixed(2).padStart(5)} >= ${min}  ${f} on ${b}  (${use})`);
}

// Colour-blind check for tiles that share an edge. Machado 2009 matrices, severity 1.0, distance in OKLab x 100.
// The minimum of 5 is this project's own floor, not a standard. Icon, name and black gutter carry the meaning.
const CVD = {
  normal: [1, 0, 0, 0, 1, 0, 0, 0, 1],
  protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039]
};
const oklab = (hex, m) => {
  const v = lin(hex);
  const [r, g, b] = [0, 3, 6].map(i => Math.min(1, Math.max(0, m[i] * v[0] + m[i + 1] * v[1] + m[i + 2] * v[2])));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const n = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * n - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * n + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * n - 0.808675766 * s];
};
const NEIGHBOURS = ['fluid weight', 'fluid meds', 'weight meds', 'weight dialysis', 'meds dialysis',
  'dialysis diet', 'dialysis settings', 'diet settings', 'fluid dialysis', 'weight diet', 'meds settings'];
let worst = Infinity;
for (const pair of NEIGHBOURS) {
  const [a, b] = pair.split(' ').map(s => T['sec-' + s]);
  const [d, kind] = Object.entries(CVD).map(([k, m]) => {
    const x = oklab(a, m), y = oklab(b, m);
    return [100 * Math.hypot(...x.map((c, i) => c - y[i])), k];
  }).sort((p, q) => p[0] - q[0])[0];
  worst = Math.min(worst, d);
  report(d >= 5, `${d.toFixed(1).padStart(5)} >= 5  neighbours ${pair}  (worst: ${kind})`);
}

if (process.argv[2]) {
  const root = readFileSync(process.argv[2], 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [name, hex] of Object.entries(T)) {
    const got = root.match(new RegExp(`--${name}\\s*:\\s*(#[0-9a-f]{6})\\b`, 'i'))?.[1];
    report(got?.toUpperCase() === hex, `--${name} is ${got ?? 'missing or not hex'}, expected ${hex}`);
  }
}

console.log(`${fails ? 'FAIL' : 'PASS'}: ${checks - fails}/${checks} checks, worst neighbour distance ${worst.toFixed(1)}`);
process.exit(fails ? 1 : 0);
