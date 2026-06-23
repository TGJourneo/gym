// utils.js -- small DOM + formatting helpers shared across views.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Short, collision-resistant id for local records.
export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Escape text before injecting into innerHTML.
export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// "2026-06-21" for <input type="date"> and storage keys.
export function todayISO() {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

// "Sun 21 Jun" style label from an ISO date.
export function formatDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

// Total volume (weight × reps) for a list of sets.
export function volume(sets) {
  return sets.reduce((sum, s) => sum + (Number(s.weight) || 0) * (Number(s.reps) || 0), 0);
}

// Round to at most 1 decimal, no trailing ".0".
export function trim(n) {
  return Number.parseFloat(Number(n).toFixed(1)).toString();
}

// ---- bodyweight units (stored internally in kg) ----
const KG_PER_LB = 0.45359237;
const KG_PER_ST = 6.35029318;

// Convert a stored kg value to the display unit (kg | lb | st).
export function fromKg(kg, unit) {
  if (kg == null) return null;
  if (unit === 'lb') return kg / KG_PER_LB;
  if (unit === 'st') return kg / KG_PER_ST;
  return kg;
}

// Convert a user-entered value in `unit` back to kg for storage.
export function toKg(value, unit) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  if (unit === 'lb') return n * KG_PER_LB;
  if (unit === 'st') return n * KG_PER_ST;
  return n;
}

// Display a stored kg value in the chosen unit, e.g. "23.1 st".
export function fmtWeight(kg, unit) {
  if (kg == null) return '—';
  return `${trim(fromKg(kg, unit))} ${unit}`;
}

// Whole days from today (local) until an ISO date; negative if past.
export function daysUntil(iso) {
  if (!iso) return null;
  const target = new Date(iso + 'T00:00:00');
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((target - now) / 86400000);
}

let toastTimer;
export function toast(msg) {
  let el = $('#toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2200);
}
