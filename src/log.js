// Per-segment results kept in userscript storage, keyed by segment id; the latest check wins.
export const LOG_KEY = 'segment-check-log';

export const LOG_COLUMNS = [
  'checked_at', 'segment_id', 'segment_name', 'distance_m', 'grade', 'label', 'athlete',
  'time_s', 'flat_speed_mps', 'percent_of_record', 'verdict', 'activity_url',
];

export function logEntries(segment, results, checkedAt) {
  return results.map(({ effort, result }) => ({
    checked_at: checkedAt,
    segment_id: segment.segmentId,
    segment_name: segment.name,
    distance_m: segment.distanceM,
    grade: segment.grade,
    label: effort.label ?? '',
    athlete: effort.athlete ?? '',
    time_s: effort.timeS,
    flat_speed_mps: result.flatSpeed.toFixed(3),
    percent_of_record: result.percentOfRecord.toFixed(1),
    verdict: result.verdict,
    activity_url: effort.activityUrl ?? '',
  }));
}

const csvCell = (value) => {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export function logToCsv(log) {
  const rows = Object.values(log).flat();
  return [LOG_COLUMNS.join(','), ...rows.map((row) => LOG_COLUMNS.map((c) => csvCell(row[c])).join(','))].join('\n');
}
