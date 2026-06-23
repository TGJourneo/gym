// sessions.js -- the embedded plan: tap a weights session to start a
// pre-loaded workout; cardio sessions shown as reference protocols.

import { WEIGHTS_SESSIONS, CARDIO_SESSIONS, PLAN_LABEL, getWeightsSession } from './templates.js';
import {
  createWorkoutFromTemplate,
  createCardio,
  getUserTemplates,
  createWorkoutFromUserTemplate,
  deleteUserTemplate,
  importAppleWorkouts,
} from './storage.js';
import { parseAppleWorkouts } from './apple-import.js';
import { $, esc, toast } from './utils.js';
import { openWorkout } from './log.js';

let nav;

export function initSessions({ navigate }) {
  nav = navigate;
  // Delegated once on the persistent view element (innerHTML is replaced each render).
  $('#view-sessions').addEventListener('click', (e) => {
    const startBtn = e.target.closest('[data-act="start"]');
    if (startBtn) {
      const tpl = getWeightsSession(startBtn.dataset.tpl);
      if (!tpl) return;
      const w = createWorkoutFromTemplate(tpl);
      openWorkout(w.id);
      nav('log');
      return;
    }
    const cardioBtn = e.target.closest('[data-act="log-cardio"]');
    if (cardioBtn) {
      const w = createCardio(cardioBtn.dataset.name || 'Cardio');
      openWorkout(w.id);
      nav('log');
      return;
    }
    const userStart = e.target.closest('[data-act="start-user"]');
    if (userStart) {
      const w = createWorkoutFromUserTemplate(userStart.dataset.tid);
      if (w) { openWorkout(w.id); nav('log'); }
      return;
    }
    const userDel = e.target.closest('[data-act="del-user"]');
    if (userDel) {
      if (confirm('Delete this template?')) deleteUserTemplate(userDel.dataset.tid);
    }
  });
}

export function renderSessions() {
  const root = $('#view-sessions');

  const userTpls = getUserTemplates();

  root.innerHTML = `
    <header class="view-header"><h1>Sessions</h1></header>
    <p class="plan-sub dim">${esc(PLAN_LABEL)}</p>

    ${
      userTpls.length
        ? `<h2 class="section-title">My Templates</h2>
           <div class="sess-list">${userTpls.map(userCard).join('')}</div>`
        : ''
    }

    <h2 class="section-title">Weights</h2>
    <div class="sess-list">
      ${WEIGHTS_SESSIONS.map(weightCard).join('')}
    </div>

    <h2 class="section-title">Morning Cardio</h2>
    <div class="sess-list">
      ${CARDIO_SESSIONS.map(cardioCard).join('')}
    </div>

    <details class="ai-settings">
      <summary>Import from Apple Health</summary>
      <p class="ai-note dim">
        iPhone can't share Health data with a website automatically. Run your Apple
        Shortcut after a workout to copy its JSON, paste it below (or import a file),
        and it's added as a cardio session with heart rate.
      </p>
      <textarea id="apple-text" rows="4" placeholder='Paste workout JSON, e.g. {"name":"Outdoor Run","date":"2026-06-22","durationMin":32,"distanceKm":6.5,"avgHr":152,"maxHr":171,"calories":410}'></textarea>
      <div class="cta-row" style="margin-top:8px">
        <button type="button" class="btn-small" id="apple-import-btn">Import pasted</button>
        <button type="button" class="btn-small" id="apple-file-btn">Import file</button>
      </div>
      <input id="apple-file" type="file" accept="application/json,.json" hidden />
    </details>
  `;

  wireImport(root);
}

function wireImport(root) {
  const doImport = (text) => {
    try {
      const items = parseAppleWorkouts(text);
      const { added, skipped } = importAppleWorkouts(items);
      const skip = skipped ? ` (${skipped} duplicate${skipped === 1 ? '' : 's'} skipped)` : '';
      toast(`Imported ${added} workout${added === 1 ? '' : 's'}${skip}`);
    } catch (err) {
      alert(err.message || 'Import failed');
    }
  };
  const ta = root.querySelector('#apple-text');
  root.querySelector('#apple-import-btn').addEventListener('click', () => {
    const t = ta.value.trim();
    if (!t) { ta.focus(); return; }
    doImport(t);
  });
  const file = root.querySelector('#apple-file');
  root.querySelector('#apple-file-btn').addEventListener('click', () => file.click());
  file.addEventListener('change', () => {
    const f = file.files && file.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => { doImport(String(reader.result)); file.value = ''; };
    reader.readAsText(f);
  });
}

function weightCard(s) {
  const rows = s.exercises
    .map(
      (e) => `
      <li>
        <span class="se-name">${esc(e.name)}</span>
        <span class="se-target num">${e.sets} × ${esc(e.reps)}</span>
      </li>`
    )
    .join('');

  return `
    <div class="sess-card">
      <div class="sess-head">
        <div class="sess-title">
          <span class="sess-day dim">${esc(s.day)}</span>
          <h3>${esc(s.name)}</h3>
        </div>
        <button type="button" class="btn-small" data-act="start" data-tpl="${esc(s.id)}">Start</button>
      </div>
      <ul class="sess-ex">${rows}</ul>
    </div>
  `;
}

function userCard(t) {
  const names = t.exercises.map((e) => e.name).slice(0, 4).join(', ');
  const more = t.exercises.length > 4 ? `, +${t.exercises.length - 4}` : '';
  return `
    <div class="sess-card">
      <div class="sess-head">
        <div class="sess-title">
          <span class="sess-day dim">${t.exercises.length} exercise${t.exercises.length === 1 ? '' : 's'}</span>
          <h3>${esc(t.name)}</h3>
        </div>
        <div class="ex-head-actions">
          <button type="button" class="btn-small" data-act="start-user" data-tid="${esc(t.id)}">Start</button>
          <button type="button" class="x" data-act="del-user" data-tid="${esc(t.id)}" aria-label="Delete template">×</button>
        </div>
      </div>
      <ul class="sess-ex"><li><span class="se-name dim">${esc(names)}${more}</span></li></ul>
    </div>
  `;
}

function cardioCard(c) {
  return `
    <div class="sess-card cardio">
      <div class="sess-head">
        <div class="sess-title">
          <span class="sess-day dim">${esc(c.day)}</span>
          <h3>${esc(c.name)}</h3>
        </div>
        <button type="button" class="btn-small" data-act="log-cardio" data-name="${esc(c.name)}">Log</button>
      </div>
      <ul class="cardio-pts">
        ${c.points.map((p) => `<li>${esc(p)}</li>`).join('')}
      </ul>
    </div>
  `;
}
