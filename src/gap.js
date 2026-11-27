// Minetti et al. (2002) energy cost of running, J/(kg·m), for gradient i (rise over run).
export const MAX_GRADE = 0.45;

export function clampGrade(grade) {
  return Math.max(-MAX_GRADE, Math.min(MAX_GRADE, grade));
}

export function energyCost(grade) {
  const i = clampGrade(grade);
  return 155.4 * i ** 5 - 30.4 * i ** 4 - 43.3 * i ** 3 + 46.3 * i ** 2 + 19.5 * i + 3.6;
}

// Ratio of the energy a course costs to the energy the same distance costs on the flat. With an
// elevation profile ({ distance: [m], elevation: [m] }) each slice is costed at its own grade;
// otherwise the whole course is costed at the average grade.
export function costFactor({ grade = 0, profile = null }) {
  const points = profile?.distance?.length ?? 0;
  if (points < 2) return energyCost(grade) / energyCost(0);

  let length = 0;
  let cost = 0;
  for (let k = 1; k < points; k++) {
    const run = profile.distance[k] - profile.distance[k - 1];
    if (run <= 0) continue;
    length += run;
    cost += run * energyCost((profile.elevation[k] - profile.elevation[k - 1]) / run);
  }
  return length > 0 ? cost / (length * energyCost(0)) : energyCost(grade) / energyCost(0);
}

// Speed on flat ground that costs the same energy per second as `speedMps` over the course.
export function flatEquivalentSpeed(speedMps, course) {
  return speedMps * costFactor(course);
}
