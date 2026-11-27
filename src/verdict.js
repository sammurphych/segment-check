import { costFactor } from './gap.js';

export const VERDICT = { IMPOSSIBLE: 'impossible', REVIEW: 'review', OK: 'ok' };

// Fastest speed ever measured in a race is Bolt's 12.42 m/s split (Berlin 2009).
export const FLYING_START_MAX_SPEED_MPS = 12.5;
export const FLYING_START_DISTANCE_M = 200;

const recordSpeed = (record) => record.distance_m / record.time_s;

// The longest record distance ≤ L and the shortest ≥ L. Below the shortest record, `below` is the
// shortest record; beyond the longest, `above` is null.
export function brackets(records, distanceM) {
  const sorted = [...records].sort((a, b) => a.distance_m - b.distance_m);
  const below = sorted.filter((r) => r.distance_m <= distanceM).at(-1) ?? sorted[0];
  const above = sorted.find((r) => r.distance_m >= distanceM) ?? null;
  return { below, above };
}

// sex is 'men' or 'women'; anything else is checked against men's records. `profile` is the
// segment's elevation profile, used in place of `grade` when present.
export function checkTime({ records, sex, distanceM, timeS, grade = 0, profile = null }) {
  const table = records.filter((r) => r.sex === (sex === 'women' ? 'women' : 'men'));
  const rawSpeed = distanceM / timeS;
  const factor = costFactor({ grade, profile });
  const flatSpeed = rawSpeed * factor;
  const { below, above } = brackets(table, distanceM);
  const belowSpeed = recordSpeed(below);
  const aboveSpeed = above ? recordSpeed(above) : null;
  const reviewSpeed = aboveSpeed === null ? belowSpeed : Math.min(belowSpeed, aboveSpeed);

  // Segments start at full speed while records start from blocks, so short segments are judged
  // against the fastest speed a human has reached rather than record average pace.
  const impossibleSpeed =
    distanceM < FLYING_START_DISTANCE_M ? FLYING_START_MAX_SPEED_MPS : belowSpeed;

  let verdict = VERDICT.OK;
  if (flatSpeed > impossibleSpeed) verdict = VERDICT.IMPOSSIBLE;
  else if (flatSpeed > reviewSpeed) verdict = VERDICT.REVIEW;

  return {
    verdict, rawSpeed, flatSpeed, costFactor: factor, below, above, belowSpeed, aboveSpeed,
    impossibleSpeed,
  };
}
