import { costFactor } from './gap.js';

export const VERDICT = {
  IMPOSSIBLE: 'impossible',
  WORLD_CLASS: 'world_class',
  NATIONAL_CLASS: 'national_class',
  OK: 'ok',
};

// Fastest speed ever measured in a race is Bolt's 12.42 m/s split (Berlin 2009).
export const FLYING_START_MAX_SPEED_MPS = 12.5;
export const FLYING_START_DISTANCE_M = 200;

// Age-grading bands, as a percentage of world-record pace. Times this close to record pace are rare
// on a local segment, so they are worth a look.
export const SCALE = [
  { verdict: VERDICT.WORLD_CLASS, minPercent: 90 },
  { verdict: VERDICT.NATIONAL_CLASS, minPercent: 80 },
];

const recordSpeed = (record) => record.speed_mps;

// Adds each record's pace, `speed_mps`. Some records at rarely raced distances (10 miles, 30 km) are
// slower than longer ones, and a runner who averages a speed over the longer distance covered some
// stretch of the shorter one at least that fast. So each pace is the fastest of its own record and
// every longer one, and `paced_by` is the record that sets it.
export function withRecordPace(table) {
  const sorted = [...table].sort((a, b) => a.distance_m - b.distance_m);
  let fastest = null;
  for (let i = sorted.length - 1; i >= 0; i--) {
    const record = sorted[i];
    const ownSpeed = record.distance_m / record.time_s;
    if (!fastest || ownSpeed > fastest.speed) fastest = { speed: ownSpeed, record };
    sorted[i] = { ...record, speed_mps: fastest.speed, paced_by: fastest.record };
  }
  return sorted;
}

// The longest record distance ≤ L and the shortest ≥ L. Below the shortest record, `below` is the
// shortest record; beyond the longest, `above` is null.
export function brackets(records, distanceM) {
  const sorted = [...records].sort((a, b) => a.distance_m - b.distance_m);
  const below = sorted.filter((r) => r.distance_m <= distanceM).at(-1) ?? sorted[0];
  const above = sorted.find((r) => r.distance_m >= distanceM) ?? null;
  return { below, above };
}

// World-record speed at distance L, interpolated on log speed against log distance between the
// brackets, the way record speed falls off with distance. Outside the table it is the nearest record.
export function recordSpeedAt({ below, above }, distanceM) {
  const belowSpeed = recordSpeed(below);
  if (!above || above.distance_m === below.distance_m || distanceM <= below.distance_m) return belowSpeed;
  const aboveSpeed = recordSpeed(above);
  const exponent = Math.log(aboveSpeed / belowSpeed) / Math.log(above.distance_m / below.distance_m);
  return belowSpeed * (distanceM / below.distance_m) ** exponent;
}

// sex is 'men' or 'women'; anything else is checked against men's records. `profile` is the
// segment's elevation profile, used in place of `grade` when present.
export function checkTime({ records, sex, distanceM, timeS, grade = 0, profile = null }) {
  const table = withRecordPace(records.filter((r) => r.sex === (sex === 'women' ? 'women' : 'men')));
  const rawSpeed = distanceM / timeS;
  const factor = costFactor({ grade, profile });
  const flatSpeed = rawSpeed * factor;
  const bracket = brackets(table, distanceM);
  const recordSpeedHere = recordSpeedAt(bracket, distanceM);

  // Segments start at full speed while records start from blocks, so short segments are judged
  // against the fastest speed a human has reached rather than record average pace.
  const impossibleSpeed =
    distanceM < FLYING_START_DISTANCE_M ? FLYING_START_MAX_SPEED_MPS : recordSpeed(bracket.below);

  const percentOfRecord = (100 * flatSpeed) / recordSpeedHere;
  const verdict =
    flatSpeed > impossibleSpeed
      ? VERDICT.IMPOSSIBLE
      : (SCALE.find((band) => percentOfRecord >= band.minPercent)?.verdict ?? VERDICT.OK);

  return {
    verdict, rawSpeed, flatSpeed, costFactor: factor, ...bracket, recordSpeed: recordSpeedHere,
    percentOfRecord, impossibleSpeed,
  };
}
