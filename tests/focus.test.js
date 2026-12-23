/* Tests for focus across a render and held keys (js/ui/format.js). Gate 8: B1, M3, m1, m3. */

import { suite, test, eq } from './harness.js';
import { dropHeldKey, keepField, refocus } from '../js/ui/format.js';

/* Just enough DOM: one #main holding the rebuilt copy of a control. */
function page(copy) {
  const main = { focused: 0, focus() { this.focused++; }, querySelector: s => (copy && s === '#' + copy.id ? copy : null) };
  globalThis.document = { querySelector: s => (s === '#main' ? main : main.querySelector(s)) };
  return main;
}
const control = (tag, id, type = '', stored = '') => ({
  id, type, defaultValue: stored, value: stored, invalid: false, attributes: [], isConnected: false, focused: 0, replacedBy: null,
  focus() { this.focused++; },
  removeAttribute(name) { if (name === 'aria-invalid') this.invalid = false; },
  replaceWith(el) { this.replacedBy = el; el.isConnected = true; },
  matches: sel => sel.split(/,\s*(?![^(]*\))/).some(s => s.startsWith(tag) && !s.includes(`"${type}"`))
});

export function runFocusTests() {
  suite('focus');
  const had = { document: globalThis.document, CSS: globalThis.CSS };
  globalThis.CSS = { escape: s => s };
  try {
    test('B1: a rebuilt field is never focused', () => {
      for (const [tag, type] of [['input', 'number'], ['input', 'tel'], ['input', 'time'], ['select', 'select-one'], ['textarea', 'textarea']]) {
        const copy = control(tag, 'pAllow', type), main = page(copy);
        refocus(control(tag, 'pAllow', type));
        eq(copy.focused, 0, type + ' '); eq(main.focused, 1, type + ' ');
      }
    });
    test('B1: the field being typed in replaces its rebuilt copy and keeps focus', () => {
      for (const type of ['number', 'tel', 'text']) {
        const old = control('input', 'pAllow', type), copy = control('input', 'pAllow', type), main = page(copy);
        keepField(old); refocus(old);
        eq(copy.replacedBy === old, true, type + ' '); eq(old.focused, 1, type + ' '); eq(main.focused, 0, type + ' ');
      }
    });
    test('M3: a stored value that changed underneath wins, and is not focused', () => {
      for (const [type, was, now, typed] of [
        ['number', '1000', '800', '1000'],   // untouched
        ['number', '1000', '800', '1'],      // both changed at once
        ['number', '', '800', '1'], ['number', '800', '', '800'],
        ['number', '1000', '1500', '1500'],  // after Save
        ['number', '2', '2.0', '2'],         // unsure: show what is stored
        ['tel', '0917', '0918', '0917'], ['text', 'Ana', 'Maria', 'An']
      ]) {
        const old = control('input', 'pAllow', type, was), copy = control('input', 'pAllow', type, now), main = page(copy);
        old.value = typed;
        keepField(old); refocus(old);
        const note = `${was} > ${now} `;
        eq(copy.replacedBy, null, note); eq(copy.value, now, note);
        eq(copy.focused, 0, note); eq(old.focused, 0, note); eq(main.focused, 1, note);
      }
    });
    test('M3: typed text is kept over repeated renders while the stored value is the same', () => {
      const old = control('input', 'pAllow', 'number', '1000');
      old.value = '15';
      for (let i = 0; i < 3; i++) {
        const copy = control('input', 'pAllow', 'number', '1000'); page(copy);
        old.isConnected = false;
        keepField(old); refocus(old);
        eq(copy.replacedBy === old, true); eq(old.value, '15');
      }
      const copy = control('input', 'pAllow', 'number', '800'); page(copy);
      keepField(old); eq(copy.replacedBy, null, 'a later change still wins ');
    });
    test('m3: a kept field is not left marked invalid without its error text', () => {
      const old = control('input', 'pDry', 'number', '60'); old.invalid = true;
      page(control('input', 'pDry', 'number', '60'));
      keepField(old); eq(old.invalid, false);
    });
    test('B1: no certain match, or a date or time field: not kept', () => {
      for (const [old, copy] of [
        [control('input', '', 'text'), control('input', '', 'text')],
        [control('input', 'a', 'text'), control('input', 'b', 'text')],
        [control('input', 'a', 'text'), control('input', 'a', 'number')],
        [control('input', 'a', 'time'), control('input', 'a', 'time')],
        [control('input', 'a', 'date'), control('input', 'a', 'date')]
      ]) { page(copy); keepField(old); eq(copy.replacedBy, null); }
    });
    test('a rebuilt button still gets focus back', () => {
      const copy = control('button', 'btnWeigh', 'button'), main = page(copy);
      refocus(control('button', 'btnWeigh', 'button'));
      eq(copy.focused, 1); eq(main.focused, 0);
    });
    test('m1: a held Enter or Space acts once; repeat typing still works', () => {
      const dropped = (tag, key, repeat) => {
        let n = 0;
        dropHeldKey({ key, repeat, preventDefault: () => n++, stopPropagation: () => n++,
          target: { matches: s => s === tag, closest: s => (s.split(', ').includes(tag) ? {} : null) } });
        return n === 2;
      };
      eq(dropped('button', 'Enter', true), true); eq(dropped('button', ' ', true), true);
      eq(dropped('input', 'Enter', true), true, 'held Enter must not save a sheet it opened ');
      eq(dropped('button', 'Enter', false), false); eq(dropped('button', ' ', false), false);
      eq(dropped('input', '5', true), false); eq(dropped('input', ' ', true), false);
      eq(dropped('input', 'Backspace', true), false); eq(dropped('button', 'Tab', true), false);
      eq(dropped('textarea', 'Enter', true), false);
    });
  } finally {
    for (const k in had) if (had[k] === undefined) delete globalThis[k]; else globalThis[k] = had[k];
  }
}
