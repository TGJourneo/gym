// apple-import.js -- parse workout JSON exported from an Apple Shortcut into the
// normalized shape storage.importAppleWorkouts expects. Tolerant of common key
// spellings so the Shortcut recipe doesn't have to be exact.

function num(v) {
  if (v == null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function normalize(o) {
  if (!o || typeof o !== 'object') return null;
  const date = (o.date || o.start || o.startDate || '').toString().slice(0, 10) || undefined;
  let durationMin = num(o.durationMin ?? o.duration ?? o.minutes);
  if (durationMin == null && o.durationSec != null) durationMin = num(o.durationSec) / 60;
  return {
    name: (o.name || o.type || o.workoutType || o.activity || 'Apple workout').toString().slice(0, 50),
    date,
    durationMin: durationMin != null ? Math.round(durationMin * 10) / 10 : 0,
    distanceKm: num(o.distanceKm ?? o.distance ?? o.km),
    avgHr: num(o.avgHr ?? o.averageHeartRate ?? o.avgHeartRate ?? o.heartRate ?? o.hr),
    maxHr: num(o.maxHr ?? o.maxHeartRate ?? o.peakHeartRate),
    calories: num(o.calories ?? o.activeEnergy ?? o.activeEnergyKcal ?? o.energyKcal ?? o.kcal),
  };
}

// Returns an array of normalized workouts (accepts a single object or an array).
export function parseAppleWorkouts(text) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('That is not valid JSON. Paste exactly what the Shortcut produced.');
  }
  const arr = Array.isArray(raw) ? raw : [raw];
  const out = arr.map(normalize).filter(Boolean);
  if (!out.length) throw new Error('No workouts found in that data.');
  return out;
}
