// rest-timer.js -- a foreground rest countdown shown as a floating bar above the
// bottom nav. Auto-started when a set is logged; +/-15s, presets (which also set
// the default), and skip. Lives on <body> so it survives view re-renders.

import { getRestDefault, setRestDefault } from './storage.js';
import { $ } from './utils.js';

const PRESETS = [60, 90, 120, 180];
let remaining = 0;
let timer = null;

function ensureEl() {
  let el = $('#rest-timer');
  if (!el) {
    el = document.createElement('div');
    el.id = 'rest-timer';
    el.className = 'rest-timer';
    el.addEventListener('click', onClick);
    document.body.appendChild(el);
  }
  return el;
}

function fmt(s) {
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

function render() {
  const el = ensureEl();
  el.classList.add('is-visible');
  el.innerHTML = `
    <button type="button" class="rt-btn" data-rt="-15" aria-label="Minus 15 seconds">−15</button>
    <span class="rt-time num">${fmt(Math.max(0, remaining))}</span>
    <button type="button" class="rt-btn" data-rt="+15" aria-label="Plus 15 seconds">+15</button>
    <div class="rt-presets">
      ${PRESETS.map((p) => `<button type="button" class="rt-preset" data-rt="set:${p}">${p}s</button>`).join('')}
    </div>
    <button type="button" class="rt-btn rt-skip" data-rt="skip" aria-label="Dismiss timer">✕</button>
  `;
}

function startInterval() {
  if (timer) return;
  timer = setInterval(tick, 1000);
}
function stopInterval() {
  if (timer) { clearInterval(timer); timer = null; }
}

function tick() {
  remaining -= 1;
  if (remaining <= 0) {
    remaining = 0;
    stopInterval();
    render();
    done();
  } else {
    render();
  }
}

function done() {
  const el = $('#rest-timer');
  if (el) {
    el.classList.add('rt-done');
    setTimeout(() => el.classList.remove('rt-done'), 1500);
  }
  if (navigator.vibrate) navigator.vibrate(200);
  setTimeout(hide, 2500);
}

function hide() {
  stopInterval();
  remaining = 0;
  const el = $('#rest-timer');
  if (el) el.classList.remove('is-visible');
}

// Public: begin a rest countdown (defaults to the saved rest length).
export function startRest(sec) {
  remaining = Number(sec) || getRestDefault();
  stopInterval();
  render();
  startInterval();
}

function onClick(e) {
  const a = e.target.dataset.rt;
  if (!a) return;
  if (a === 'skip') { hide(); return; }
  if (a === '-15') { remaining = Math.max(0, remaining - 15); render(); return; }
  if (a === '+15') { remaining += 15; startInterval(); render(); return; }
  if (a.startsWith('set:')) {
    const v = Number(a.slice(4));
    setRestDefault(v); // presets double as the configurable default
    remaining = v;
    startInterval();
    render();
  }
}
