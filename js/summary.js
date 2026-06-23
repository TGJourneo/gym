// summary.js -- "Coach" tab: builds a digest of recent training and asks the
// Claude API to summarise the week and track progress. The user supplies their
// own Anthropic API key, stored locally on this device.

import { getWorkouts, getUnit, getAiSettings, setApiKey, setModel, saveSummary } from './storage.js';
import { $, esc, formatDate, volume, trim, toast } from './utils.js';

const MODELS = [
  { id: 'claude-opus-4-8', label: 'Opus 4.8 — most capable' },
  { id: 'claude-sonnet-4-6', label: 'Sonnet 4.6 — balanced' },
  { id: 'claude-haiku-4-5', label: 'Haiku 4.5 — fast & cheap' },
];

export function renderSummary() {
  const root = $('#view-coach');
  const ai = getAiSettings();
  const hasKey = !!ai.apiKey;

  root.innerHTML = `
    <header class="view-header"><h1>Coach</h1></header>
    <p class="plan-sub dim">AI summary of your week, powered by Claude.</p>

    <div class="ai-result" id="ai-result">
      ${
        ai.lastSummary
          ? `<div class="ai-meta dim">Last generated ${esc(relTime(ai.lastSummaryAt))}</div>
             <div class="ai-text">${formatText(ai.lastSummary)}</div>`
          : `<p class="empty">No summary yet. Add your API key and tap “Summarise my week”.</p>`
      }
    </div>

    <button type="button" class="btn-primary big" id="gen-btn" ${hasKey ? '' : 'disabled'}>
      ✨ Summarise my week
    </button>

    <details class="ai-settings" ${hasKey ? '' : 'open'}>
      <summary>API settings</summary>

      <label class="field">
        <span class="field-label">Anthropic API key</span>
        <input id="api-key" type="password" autocomplete="off" placeholder="sk-ant-..."
          value="${esc(ai.apiKey)}" />
      </label>

      <label class="field">
        <span class="field-label">Model</span>
        <select id="model" class="select">
          ${MODELS.map(
            (m) => `<option value="${m.id}" ${m.id === ai.model ? 'selected' : ''}>${esc(m.label)}</option>`
          ).join('')}
        </select>
      </label>

      <p class="ai-note dim">
        Your key is stored only on this device (in this browser) and sent directly to
        Anthropic from the app. Get one at console.anthropic.com. Calls cost a few cents.
      </p>
    </details>
  `;

  root.querySelector('#api-key').addEventListener('change', (e) => {
    setApiKey(e.target.value);
  });
  root.querySelector('#model').addEventListener('change', (e) => {
    setModel(e.target.value);
  });
  root.querySelector('#gen-btn').addEventListener('click', generate);
}

async function generate() {
  const btn = $('#gen-btn');
  const out = $('#ai-result');
  const ai = getAiSettings();

  if (!ai.apiKey) {
    toast('Add your API key first');
    return;
  }

  const digest = buildDigest();
  if (!digest) {
    out.innerHTML = `<p class="empty">No workouts logged in the last 2 weeks yet.</p>`;
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Thinking…';
  out.innerHTML = `<p class="dim">Asking Claude…</p>`;

  try {
    const text = await callClaude(ai.apiKey, ai.model, digest);
    saveSummary(text); // re-renders via gym:changed
  } catch (err) {
    out.innerHTML = `<p class="form-error">${esc(err.message || 'Request failed')}</p>`;
    btn.disabled = false;
    btn.textContent = '✨ Summarise my week';
  }
}

/* ------------------------- the Claude API call ------------------------- */

async function callClaude(apiKey, model, digest) {
  const system =
    'You are an encouraging, knowledgeable strength & conditioning coach reviewing a ' +
    "trainee's logged workouts. Summarise their week in a short, motivating, specific " +
    'review. Call out progress vs the previous week, volume and consistency trends, any ' +
    'personal bests, and balance between weights and cardio. End with 1–3 concrete, ' +
    'actionable focal points for next week. Use plain text with short paragraphs or ' +
    'simple "- " bullets. Be concise (under ~250 words). Respond directly with the ' +
    'review only — no preamble.';

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      // Required for calling the API directly from a browser.
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model,
      max_tokens: 1024,
      system,
      messages: [{ role: 'user', content: digest }],
    }),
  });

  if (!res.ok) {
    let detail = `${res.status}`;
    try {
      const body = await res.json();
      detail = body?.error?.message || detail;
    } catch {
      /* ignore */
    }
    if (res.status === 401) detail = 'Invalid API key.';
    throw new Error(`Claude API error: ${detail}`);
  }

  const data = await res.json();
  if (data.stop_reason === 'refusal') {
    throw new Error('Claude declined to respond to this request.');
  }
  const text = (data.content || [])
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('\n')
    .trim();
  return text || 'No summary returned.';
}

/* --------------------------- digest builder --------------------------- */

function buildDigest() {
  const unit = getUnit();
  const workouts = getWorkouts(); // newest first
  if (!workouts.length) return '';

  const today = new Date();
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const daysAgo = (n) => {
    const d = new Date(today);
    d.setDate(d.getDate() - n);
    return iso(d);
  };
  const weekAgo = daysAgo(7);
  const twoWeeksAgo = daysAgo(14);

  const thisWeek = workouts.filter((w) => w.date > weekAgo);
  const lastWeek = workouts.filter((w) => w.date > twoWeeksAgo && w.date <= weekAgo);
  if (!thisWeek.length && !lastWeek.length) return '';

  const lines = [`Weight unit: ${unit}. Today: ${iso(today)}.`, ''];

  lines.push('THIS WEEK (last 7 days):');
  lines.push(thisWeek.length ? thisWeek.map((w) => formatWorkout(w, unit)).join('\n') : '  (nothing logged)');
  lines.push('');
  lines.push('PREVIOUS WEEK (7–14 days ago):');
  lines.push(lastWeek.length ? lastWeek.map((w) => formatWorkout(w, unit)).join('\n') : '  (nothing logged)');

  // All-time personal bests for context.
  const pbs = {};
  for (const w of workouts) {
    if (w.kind === 'cardio') continue;
    for (const ex of w.exercises || []) {
      for (const s of ex.sets) {
        const wt = Number(s.weight) || 0;
        if (!pbs[ex.name] || wt > pbs[ex.name]) pbs[ex.name] = wt;
      }
    }
  }
  const pbList = Object.entries(pbs).filter(([, v]) => v > 0);
  if (pbList.length) {
    lines.push('', 'ALL-TIME BESTS (heaviest single set):');
    lines.push(pbList.map(([name, wt]) => `  ${name}: ${trim(wt)} ${unit}`).join('\n'));
  }

  return lines.join('\n');
}

function formatWorkout(w, unit) {
  const date = formatDate(w.date);
  const rpe = w.sessionRpe != null ? ` (session RPE ${w.sessionRpe})` : '';
  if (w.kind === 'cardio') {
    const bits = [`${trim(w.durationMin || 0)} min`];
    if (w.distanceKm) bits.push(`${trim(w.distanceKm)} km`);
    if (w.avgHr) bits.push(`${w.avgHr} bpm avg`);
    return `  ${date} — CARDIO: ${w.name} (${bits.join(', ')})${rpe}${w.notes ? ` [${w.notes}]` : ''}`;
  }
  const exParts = (w.exercises || []).map((ex) => {
    if (!ex.sets.length) return `${ex.name} (no sets)`;
    const top = ex.sets.reduce((a, b) => (Number(b.weight) > Number(a.weight) ? b : a));
    const vol = volume(ex.sets);
    return `${ex.name}: ${ex.sets.length} sets, top ${trim(top.weight)}${unit}×${top.reps}, vol ${trim(vol)}`;
  });
  return `  ${date} — ${w.name}: ${exParts.join('; ') || 'empty'}${rpe}${w.notes ? ` [${w.notes}]` : ''}`;
}

/* ------------------------------ helpers ------------------------------ */

// Minimal, safe formatting: escape, then render "- " bullets and paragraphs.
function formatText(raw) {
  return esc(raw)
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block.split('\n');
      if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
        return `<ul>${lines.map((l) => `<li>${l.replace(/^\s*[-*]\s+/, '')}</li>`).join('')}</ul>`;
      }
      return `<p>${lines.join('<br>')}</p>`;
    })
    .join('');
}

function relTime(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return d.toLocaleDateString();
}
