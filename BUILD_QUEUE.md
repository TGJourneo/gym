# Gym App — Overnight Build Queue

Autonomous self-paced loop works top-down. Each item: implement fully, verify in
the preview with **zero console errors**, bump the service-worker version, then
check it off with a one-line note. Not a git repo, so changes are left in the
working tree for morning review.

## Conventions
- Vanilla JS modules, localStorage via `storage.js`, `gym:changed` event to re-render.
- Match existing style (dark theme, `seg`/`stat-card`/`field` patterns).
- Add new JS files to `sw.js` ASSETS and bump `CACHE_VERSION`.

## Queue (priority order)
- [x] **1. JSON export/import backup** — export all data to a downloadable `.json`; import replaces data after a confirm + shape validation. Lives in a "Backup & restore" section on the Progress tab.
- [x] **2. Session + per-set RPE** — per-set RPE field (1–10, optional) alongside weight/reps; whole-session RPE (1–10) on the log editor. Show in history/summary. Store on set + workout.
- [x] **3. Rest timer** — start a countdown after logging a set; small persistent timer UI; configurable default (e.g. 90s) + quick presets. No background notifications needed (foreground only).
- [x] **4. Previous-session ghosting** — when logging a lift, show last time's top set (e.g. "last: 80kg × 5") as placeholder/hint per exercise.
- [x] **5. Interval/shuttle cardio** — cardio sub-type "interval": log rounds of {effort sec/label, rest sec} reps, not just total duration. Keep steady-state as-is.
- [x] **6. Calendar view** — month calendar in History showing days with sessions (dots by kind); tap a day to filter/list its workouts.
- [x] **7. Measurements** — waist (+ add custom measurement types); date-stamped entries with a mini trend, on the Body tab.
- [x] **8. Rep-PRs / PR tracking** — track best weight per rep count per lift (e.g. best 5RM), surface PRs on the Progress tab and flag new PRs when logging.
- [x] **9. Superset / circuit grouping** — group exercises in a workout so sets alternate; visually grouped in the log editor.
- [x] **10. User-editable templates** — create/save/edit your own session templates (not just the hard-coded plan); start a workout from them.
- [x] **11. Progress photos** — optional photo attach per date; store in **IndexedDB** (NOT localStorage — too big); thumbnail gallery on the Body tab.

## Excluded (need a decision / separate build)
- Wearable HR pull — v1.5, needs device choice (Apple Health / Garmin export / file import).
- Cross-device sync — needs a backend; architecture decision first.
- Out of scope v1: plate calculator, social, AI programming, macro tracking.

## Log
(loop appends one line per completed item)
- 2026-06-22 — #1 JSON backup: export/import on Progress tab, shape-validated, verified (sw gym-v8).
- 2026-06-22 — #2 RPE: per-set RPE column + session RPE on both editors; shown in history + Coach digest; verified (sw gym-v9).
- 2026-06-22 — #3 Rest timer: floating bar, auto-start on set, +/-15, presets (set default), skip; vibrate on done; verified (sw gym-v10).
- 2026-06-22 — #4 Ghosting: "Last (date): top set" hint per exercise + last weight/reps as input placeholders; excludes current workout; verified (sw gym-v11). Also fixed undefined --accent2/--amber CSS vars (body target line had no colour).
- 2026-06-22 — #5 Interval cardio: Steady/Interval toggle; interval blocks (reps×effort/rest+label), auto total→durationMin; history/dashboard tag; verified (sw gym-v13). Fixed bug (interval fields read after save() re-render = blank); normalized legacy cardio records (cardioType/intervals).
- 2026-06-22 — #6 Calendar: month grid in History, weights/cardio dots per day, tap a day to filter list (tap again/Show all to clear), prev/next month nav; verified (sw gym-v14).
- 2026-06-22 — #7 Measurements: Body-tab section, Waist default + custom types (+New flow), date-stamped entries (cm), mini trend chart + latest/change, per-type list with delete; verified (sw gym-v15).
- 2026-06-22 — #8 Rep-PRs: repPRs(name) best-weight-per-rep-count; PR toast on logging a heavier set for that rep count; "Rep PRs" table on Progress by-lift; verified (sw gym-v16).
- 2026-06-22 — #9 Supersets: exercise.group field + toggleSupersetWithPrev (link to prev / unlink, dissolves singletons); ⛓ link button per card; consecutive same-group rendered in a Superset wrapper; verified incl. 3-exercise circuit + unlink (sw gym-v17).
- 2026-06-22 — #10 Editable templates: "Save as template" in weights editor (prompts name), userTemplates store, "My Templates" section on Sessions tab with Start + delete; verified save→start→delete (sw gym-v18).
- 2026-06-22 — #11 Progress photos: photos-db.js (IndexedDB), downscaled JPEGs, Body-tab gallery (add via file/camera, persists across reload, delete); not in JSON backup (on-device only); verified add/persist/delete (sw gym-v19).

ALL 11 ITEMS COMPLETE. Queue done.

## v1.5
- 2026-06-22 — Apple Health import (Shortcuts→import path): apple-import.js parser (lenient keys) + storage.importAppleWorkouts; "Import from Apple Health" on Sessions (paste JSON or file); cardio gained maxHr+calories fields (editor + history kcal); imports tagged source:'apple-health'. Verified paste of 2 workouts w/ varied keys + editor + history (sw gym-v20). PWAs can't read HealthKit directly — user runs a Shortcut to produce the JSON. Native HealthKit still the only fully-automatic option (not built).
