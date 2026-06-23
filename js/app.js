// app.js -- entry point: routing between views, bottom nav, SW registration.

import { initDashboard, renderDashboard } from './dashboard.js';
import { initLog, renderLog } from './log.js';
import { initSessions, renderSessions } from './sessions.js';
import { initHistory, renderHistory } from './history.js';
import { renderProgress } from './progress.js';
import { renderSummary } from './summary.js';
import { renderBody } from './body.js';
import { $, $$ } from './utils.js';

let currentView = 'home';

const VIEWS = {
  home: { el: '#view-home', render: renderDashboard },
  log: { el: '#view-log', render: renderLog },
  sessions: { el: '#view-sessions', render: renderSessions },
  history: { el: '#view-history', render: renderHistory },
  body: { el: '#view-body', render: renderBody },
  coach: { el: '#view-coach', render: renderSummary },
  progress: { el: '#view-progress', render: renderProgress },
};

function navigate(view) {
  if (!VIEWS[view]) view = 'home';
  currentView = view;

  for (const [name, cfg] of Object.entries(VIEWS)) {
    const node = $(cfg.el);
    if (node) node.hidden = name !== view;
  }
  // "log" is opened from a list, not the bottom nav — highlight Home for it.
  const navName = view === 'log' ? 'home' : view;
  for (const btn of $$('.nav-btn')) {
    btn.classList.toggle('is-active', btn.dataset.nav === navName);
  }

  VIEWS[view].render();
  window.scrollTo(0, 0);
}

function wireNav() {
  for (const btn of $$('.nav-btn')) {
    btn.addEventListener('click', () => navigate(btn.dataset.nav));
  }
}

// Re-render the active view whenever data changes (live updates).
function wireLiveUpdates() {
  document.addEventListener('gym:changed', () => {
    VIEWS[currentView].render();
  });
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('Service worker registration failed:', err);
    });
  });
}

function init() {
  initDashboard({ navigate });
  initLog({ navigate });
  initSessions({ navigate });
  initHistory({ navigate });
  wireNav();
  wireLiveUpdates();
  registerServiceWorker();
  navigate('home');
}

init();
