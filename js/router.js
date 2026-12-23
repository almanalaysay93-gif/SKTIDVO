/* router.js — moved from app.js (F-RESTRUCTURE-01). */

import { syncInstallUi, syncPersistUi } from './features/install.js';
import * as S from './store.js';
import { t } from './i18n.js';
import { $, $$, esc, keepField, refocus } from './ui/format.js';
import { enterView } from './ui/motion.js';
import { Diet } from './views/diet.js';
import { viewFluid } from './views/fluid.js';
import { viewMeds } from './views/meds.js';
import { viewSession } from './views/session.js';
import { viewSettings } from './views/settings.js';
import { viewToday } from './views/today.js';
import { viewWeight } from './views/weight.js';
import { viewWelcome } from './views/welcome.js';

export let view = 'today';

export function setView(v) { view = v; }

export const VIEWS = {
  today:    { render: viewToday,    title: 'today.title'    },
  fluid:    { render: viewFluid,    title: 'fluid.title'    },
  weight:   { render: viewWeight,   title: 'weight.title'   },
  meds:     { render: viewMeds,     title: 'meds.title'     },
  session:  { render: viewSession,  title: 'session.title'  },
  diet:     { render: () => Diet.viewDiet(), title: 'diet.title' },
  settings: { render: viewSettings, title: 'settings.title' },
  welcome:  { render: viewWelcome,  title: 'welcome.title'  }
};

export function go(name) {
  const prev = view;
  view = VIEWS[name] ? name : 'today';
  location.hash = '#' + view;
  render();
  if (view !== prev) enterView();
  // Move SR focus to content on route change, but don't let the browser's
  // default focus-scroll shove the new view under the sticky gear button —
  // main always starts the view at the top already.
  $('#main').focus({ preventScroll: true });
  scrollTo(0, 0);
}

/** Institute line + the only h1. It steps back when Today carries a warning. */
function pageTitle() {
  const quiet = view === 'today' && ['warn', 'danger'].includes(S.band());
  return `<p class="page-sub">${esc(t('app.sub'))}</p>
  <h1 class="page-title${quiet ? ' page-title--quiet' : ''}">${esc(t(view === 'welcome' ? 'welcome.title' : 'nav.' + view))}</h1>`;
}

export function render() {
  const v = VIEWS[view];
  const main = $('#main');
  const focused = document.activeElement !== main && main.contains(document.activeElement) ? document.activeElement : null;
  document.body.dataset.view = view;   // section colour, for the page and its sheets
  main.innerHTML = pageTitle() + v.render();
  if (focused) { keepField(focused); refocus(focused); }
  // Sign-in page is a gate: no nav, settings or sync badge until the user
  // signs in or chooses "continue without signing in".
  const gate = view === 'welcome';
  document.body.classList.toggle('is-gate', gate);
  for (const el of $$('.nav, #btnSettings, #syncBadge')) {
    if (gate) el.setAttribute('inert', ''); else el.removeAttribute('inert');
  }
  // The full view name, for tab labels and screen-reader announcements.
  document.title = `${t(v.title)} — ${t('app.name')}`;

  $$('.nav__item').forEach(b => {
    const active = b.dataset.go === view;
    b.setAttribute('aria-current', active ? 'page' : 'false');
    b.querySelector('span').textContent = t('nav.' + b.dataset.go);
  });
  $('#btnSettings').setAttribute('aria-label', t('settings.title'));
  $('#btnSettings').setAttribute('aria-current', view === 'settings' ? 'page' : 'false');
  $('#offline span').textContent = t('common.offline');

  // Settings-only widgets; both no-op on other views.
  syncInstallUi();
  syncPersistUi();
  globalThis.dispatchEvent?.(new Event('view:rendered'));
}
