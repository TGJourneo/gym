// templates.js -- the Off-Season Plan (Prop Forward) sessions, embedded from
// the "Sessions Artifact". Weights sessions are startable templates; cardio
// sessions are reference protocols.

export const PLAN_LABEL = 'Off-Season Plan · Prop Forward';

export const WEIGHTS_SESSIONS = [
  {
    id: 'lower-a',
    day: 'Monday',
    name: 'Lower A (Strength)',
    exercises: [
      { name: 'Hack Squat', sets: 5, reps: '4–6', muscle: 'Legs', note: 'Feet shoulder width, toes out, full depth' },
      { name: 'Romanian Deadlift', sets: 4, reps: '6–8', muscle: 'Legs', note: '3 sec eccentric' },
      { name: 'Leg Press', sets: 3, reps: '8–10', muscle: 'Legs', note: 'Feet high and wide' },
      { name: 'Nordic Curl', sets: 3, reps: '6–8', muscle: 'Legs', note: 'Hamstring injury prevention' },
      { name: 'Seated Calf Raise', sets: 3, reps: '12–15', muscle: 'Legs', note: '' },
      { name: 'Neck Flexion/Extension', sets: 3, reps: '12–15', muscle: 'Neck', note: 'Plate or band' },
    ],
  },
  {
    id: 'upper-a',
    day: 'Tuesday',
    name: 'Upper A (Horizontal Push/Pull)',
    exercises: [
      { name: 'Barbell Bench Press', sets: 5, reps: '4–6', muscle: 'Chest', note: 'Just outside shoulder width' },
      { name: 'Barbell Row', sets: 4, reps: '6–8', muscle: 'Back', note: 'Chest-supported if lower back is tired' },
      { name: 'Close Grip Bench Press', sets: 3, reps: '6–10', muscle: 'Chest', note: 'Hands shoulder width, elbows tucked' },
      { name: 'Single Arm Dumbbell Row', sets: 3, reps: '10–12', muscle: 'Back', note: 'Heavy' },
      { name: 'Face Pulls', sets: 4, reps: '15', muscle: 'Shoulders', note: "Rotator cuff health – don't skip" },
      { name: 'Barbell Shrugs', sets: 3, reps: '10–12', muscle: 'Traps', note: 'Heavy' },
    ],
  },
  {
    id: 'lower-b',
    day: 'Thursday',
    name: 'Lower B (Power & Posterior Chain)',
    exercises: [
      { name: 'Trap Bar Deadlift', sets: 5, reps: '3–5', muscle: 'Back', note: 'Best deadlift variation for props' },
      { name: 'Bulgarian Split Squat', sets: 3, reps: '8 each', muscle: 'Legs', note: 'Use wall for balance if needed' },
      { name: 'Hip Thrust', sets: 4, reps: '8–10', muscle: 'Glutes', note: 'Drive from glutes' },
      { name: 'Leg Curl (machine)', sets: 3, reps: '10–12', muscle: 'Legs', note: '' },
      { name: 'Farmers Carry', sets: 4, reps: '30–40m', muscle: 'Full body', note: 'Closest gym equivalent to a scrum hold' },
      { name: 'Neck Lateral Flexion', sets: 3, reps: '12 each', muscle: 'Neck', note: 'Plate or band' },
    ],
  },
  {
    id: 'upper-b',
    day: 'Saturday',
    name: 'Upper B (Vertical Push/Pull)',
    exercises: [
      { name: 'Overhead Press', sets: 5, reps: '4–6', muscle: 'Shoulders', note: 'Strict form' },
      { name: 'Lat Pulldown', sets: 4, reps: '8–10', muscle: 'Back', note: 'Wide grip, pull to upper chest' },
      { name: 'Incline Dumbbell Press', sets: 3, reps: '8–10', muscle: 'Chest', note: '' },
      { name: 'Close Grip Cable Row', sets: 3, reps: '10–12', muscle: 'Back', note: '' },
      { name: 'EZ Bar Curl', sets: 3, reps: '10–12', muscle: 'Arms', note: 'Easier on the wrists than straight bar' },
      { name: 'Suitcase Carry', sets: 3, reps: '30–40m', muscle: 'Core', note: 'Core stability under load' },
    ],
  },
];

export const CARDIO_SESSIONS = [
  {
    day: 'Monday',
    name: 'Aerobic Base',
    points: [
      '5 min walk warmup',
      '20 min row or bike at 65–70% max HR',
      'Conversational pace throughout',
      '5 min cooldown walk',
    ],
  },
  {
    day: 'Tuesday',
    name: 'Threshold Work',
    points: [
      '5 min easy row or bike',
      '6 x 2 min hard effort (80–85% max HR)',
      '1 min easy recovery between each',
      '5 min cooldown',
    ],
  },
  {
    day: 'Thursday',
    name: 'Mixed Conditioning',
    points: [
      '5 min bike warmup',
      '4 rounds: 3 min ski erg/row hard + 1 min farmers carry or sled + 1 min rest',
      'No sled/ski erg? 4 min bike sprint + 1 min rest x 4',
      '5 min cooldown',
    ],
  },
  {
    day: 'Saturday',
    name: 'Active Recovery',
    points: [
      '30 min incline treadmill walk (3.5–4mph, 8–10% incline)',
      'Or 30 min easy bike',
      'Keep HR under 65% max – weights follow later',
    ],
  },
];

// Convenience lookup for "start from template".
export function getWeightsSession(id) {
  return WEIGHTS_SESSIONS.find((s) => s.id === id) || null;
}
