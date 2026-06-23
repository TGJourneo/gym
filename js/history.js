// history.js -- calendar + chronological list of past workouts.

import { getWorkouts, getUnit } from './storage.js';
import { $, esc, formatDate, todayISO, volume, trim } from './utils.js';
import { openWorkout } from './log.js';

let nav;
let viewMonth = startOfMonth(new Date()); // first day of the shown month
let selectedDate = null; // ISO string when a day is tapped

export function initHistory({ navigate }) {
  nav = navigate;
}

function startOfMonth(d) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function isoOf(d) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function renderHistory() {
  const root = $('#view-history');
  const workouts = getWorkouts();
  const u = getUnit();

  const listed = selectedDate ? workouts.filter((w) => w.date === selectedDate) : workouts;

  root.innerHTML = `
    <header class="view-header"><h1>History</h1></header>
    ${calendar(workouts)}
    ${
      selectedDate
        ? `<div class="cal-filter"><span>${formatDate(selectedDate)}</span><button type="button" class="link-btn" data-act="clear-day">Show all</button></div>`
        : ''
    }
    <ul class="w-list">
      ${
        listed.length
          ? listed.map((w) => row(w, u)).join('')
          : `<li class="empty">${selectedDate ? 'Nothing logged this day.' : 'Nothing logged yet.'}</li>`
      }
    </ul>
  `;

  root.querySelector('.w-list').addEventListener('click', (e) => {
    const li = e.target.closest('[data-id]');
    if (!li) return;
    openWorkout(li.dataset.id);
    nav('log');
  });

  root.querySelector('[data-act="prev-month"]').addEventListener('click', () => {
    viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1);
    renderHistory();
  });
  root.querySelector('[data-act="next-month"]').addEventListener('click', () => {
    viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1);
    renderHistory();
  });
  root.querySelector('.cal-grid').addEventListener('click', (e) => {
    const cell = e.target.closest('[data-day]');
    if (!cell) return;
    const d = cell.dataset.day;
    selectedDate = selectedDate === d ? null : d; // tap again to clear
    renderHistory();
  });
  const clear = root.querySelector('[data-act="clear-day"]');
  if (clear) clear.addEventListener('click', () => { selectedDate = null; renderHistory(); });
}

// Month grid with a dot per session-kind on each day.
function calendar(workouts) {
  const byDay = {};
  for (const w of workouts) {
    (byDay[w.date] = byDay[w.date] || { weights: false, cardio: false });
    if (w.kind === 'cardio') byDay[w.date].cardio = true;
    else byDay[w.date].weights = true;
  }

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const monthLabel = viewMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // Mon=0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = todayISO();

  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push('<div class="cal-cell cal-empty"></div>');
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = isoOf(new Date(year, month, day));
    const marks = byDay[iso];
    const dots = marks
      ? `<span class="cal-dots">${marks.weights ? '<span class="cal-dot cal-w"></span>' : ''}${marks.cardio ? '<span class="cal-dot cal-c"></span>' : ''}</span>`
      : '';
    const cls = ['cal-cell'];
    if (iso === today) cls.push('cal-today');
    if (iso === selectedDate) cls.push('cal-selected');
    if (marks) cls.push('cal-has');
    cells.push(`<div class="${cls.join(' ')}" data-day="${iso}"><span class="cal-num">${day}</span>${dots}</div>`);
  }

  const dow = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
    .map((d) => `<div class="cal-dow">${d}</div>`)
    .join('');

  return `
    <div class="cal">
      <div class="cal-head">
        <button type="button" class="cal-nav" data-act="prev-month" aria-label="Previous month">‹</button>
        <span class="cal-month">${esc(monthLabel)}</span>
        <button type="button" class="cal-nav" data-act="next-month" aria-label="Next month">›</button>
      </div>
      <div class="cal-grid">
        ${dow}
        ${cells.join('')}
      </div>
    </div>
  `;
}

function row(w, u) {
  if (w.kind === 'cardio') {
    const dist = w.distanceKm ? ` · ${trim(w.distanceKm)} km` : '';
    const ivl = w.cardioType === 'interval' ? 'intervals · ' : '';
    return `
      <li class="w-row" data-id="${w.id}">
        <div class="w-row-main">
          <span class="w-row-name">🫀 ${esc(w.name)}</span>
          <span class="w-row-sub dim">${ivl}${trim(w.durationMin || 0)} min${dist}${w.avgHr ? ` · ${w.avgHr} bpm` : ''}${w.calories ? ` · ${w.calories} kcal` : ''}${w.sessionRpe != null ? ` · RPE ${w.sessionRpe}` : ''}</span>
        </div>
        <div class="w-row-meta">
          <span class="dim">${formatDate(w.date)}</span>
          <span class="dim">cardio</span>
        </div>
      </li>
    `;
  }
  const sets = w.exercises.reduce((n, e) => n + e.sets.length, 0);
  const vol = w.exercises.reduce((v, e) => v + volume(e.sets), 0);
  return `
    <li class="w-row" data-id="${w.id}">
      <div class="w-row-main">
        <span class="w-row-name">${esc(w.name)}</span>
        <span class="w-row-sub dim">${w.exercises.length} exercise${w.exercises.length === 1 ? '' : 's'} · ${sets} set${sets === 1 ? '' : 's'}${w.sessionRpe != null ? ` · RPE ${w.sessionRpe}` : ''}</span>
      </div>
      <div class="w-row-meta">
        <span class="dim">${formatDate(w.date)}</span>
        <span class="num dim">${trim(vol)} ${u}</span>
      </div>
    </li>
  `;
}
