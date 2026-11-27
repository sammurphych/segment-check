// Reads a strava.com segment page from the data Next.js embeds in it (`__NEXT_DATA__`), so it
// doesn't depend on Strava's display language or units.

const TOP_EFFORT_LABELS = {
  Overall: { label: 'CR', sex: null },
  Kom: { label: 'KOM', sex: 'men' },
  Qom: { label: 'QOM', sex: 'women' },
};

const activityUrl = (id) => `https://www.strava.com/activities/${id}`;

export function readPageProps(doc) {
  const script = doc.getElementById('__NEXT_DATA__');
  if (!script) return null;
  try {
    return JSON.parse(script.textContent).props?.pageProps ?? null;
  } catch {
    return null;
  }
}

// Returns null when the page isn't a run segment page, otherwise
//   { segmentId, name, distanceM, grade, profile: { distance, elevation } | null,
//     efforts: [{ label, sex, timeS, athlete, activityUrl, element }] }
// where `element` is the node a badge is appended to, or null when it isn't on the page.
export function parseSegmentPage(doc) {
  const props = readPageProps(doc);
  if (!props?.measurements || props.metadata?.activityType !== 'Run') return null;

  const { distance, elevation } = props.streams ?? {};
  const profile =
    distance?.length >= 2 && distance.length === elevation?.length ? { distance, elevation } : null;

  const sidebar = doc.querySelector('[data-testid="segment-fastest-times"]');
  const topEfforts = (props.topSegmentEfforts ?? [])
    .filter(({ leaderboardType, leaderboardEffort }) => TOP_EFFORT_LABELS[leaderboardType] && leaderboardEffort)
    .map(({ leaderboardType, leaderboardEffort: effort }) => {
      const link = sidebar?.querySelector(`a[href*="/segments/${effort.segmentEffortId}"]`);
      return {
        ...TOP_EFFORT_LABELS[leaderboardType],
        timeS: effort.timing.elapsedTime,
        athlete: `${effort.athlete.firstName} ${effort.athlete.lastName}`.trim(),
        activityUrl: activityUrl(effort.activity.id),
        element: link?.parentElement ?? null,
      };
    });

  const leaderboard = props.initialLeaderboard;
  const table = doc.querySelector('[data-testid="leaderboard-table"]');
  const rows = (leaderboard?.leaderboard ?? []).map((row) => {
    const link = table?.querySelector(`a[href="/activities/${row.activityIdStr}"]`);
    return {
      label: null,
      // Rows carry no sex, so they are checked against men's records.
      sex: null,
      timeS: row.elapsedTime,
      athlete: row.displayName,
      activityUrl: activityUrl(row.activityIdStr),
      element: link?.closest('tr')?.lastElementChild ?? null,
    };
  });

  return {
    segmentId: String(props.segmentId),
    name: props.metadata.name,
    distanceM: props.measurements.distance,
    grade: props.measurements.avgGrade / 100,
    profile,
    efforts: [...topEfforts, ...rows],
  };
}
