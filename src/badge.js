import { SCALE, VERDICT } from './verdict.js';
import { formatDuration } from './duration.js';
import { reportUrl } from './report.js';

const STYLE = {
  [VERDICT.IMPOSSIBLE]: { text: 'Impossible', background: '#c62828' },
  [VERDICT.WORLD_CLASS]: { text: 'World class', background: '#e65100' },
  [VERDICT.NATIONAL_CLASS]: { text: 'National class', background: '#f9a825' },
  [VERDICT.OK]: { text: 'OK', background: '#2e7d32' },
};

const pace = (speed) => `${speed.toFixed(2)} m/s`;
const DISTANCE_NAMES = {
  1609.344: 'mile',
  3218.688: '2 miles',
  16093.44: '10 miles',
  21097.5: 'half marathon',
  42195: 'marathon',
};

const distanceName = (m) => DISTANCE_NAMES[m] ?? (m <= 5000 ? `${m} m` : `${m / 1000} km`);

const record = (r) => {
  const own = `${distanceName(r.distance_m)} in ${formatDuration(r.time_s)} (${r.holder})`;
  const pacer = r.paced_by;
  return pacer && pacer.distance_m !== r.distance_m
    ? `${own}, raised to the faster ${distanceName(pacer.distance_m)} pace`
    : own;
};

function recordLine({ below, above }) {
  if (!above) return `Record: ${record(below)}, the longest record`;
  if (above.distance_m === below.distance_m) return `Record: ${record(below)}`;
  return `Between records:\n  ${record(below)}\n  ${record(above)}`;
}

export function tooltip(segment, result) {
  const course = segment.profile ? 'Elevation profile' : `Avg grade ${(segment.grade * 100).toFixed(1)}%`;
  const bands = SCALE.map(({ verdict, minPercent }) => `${STYLE[verdict].text.toLowerCase()} ${minPercent}%+`);
  return [
    `${course}: ${pace(result.rawSpeed)} raw → ${pace(result.flatSpeed)} flat-equivalent`,
    `${Math.round(result.percentOfRecord)}% of world-record pace (${pace(result.recordSpeed)})`,
    recordLine(result),
    `Scale: ${[...bands].reverse().join(', ')}, impossible above ${pace(result.impossibleSpeed)}`,
  ].join('\n');
}

// Every time on the scale above OK gets a Report link that opens the activity with its report box
// filled in, so the user can look at it and submit.
function reportLink(doc, effort, verdict) {
  if (verdict === VERDICT.OK || !effort.activityUrl) return null;
  const link = doc.createElement('a');
  link.href = reportUrl(effort.activityUrl);
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Report';
  link.title = 'Opens the activity with Strava\'s report box filled in. You click Submit.';
  link.style.cssText = 'margin-left:6px;font-size:11px;';
  return link;
}

export function makeBadge(doc, segment, effort, result) {
  const { text, background } = STYLE[result.verdict];
  const wrapper = doc.createElement('span');
  wrapper.className = 'segment-check';
  wrapper.style.cssText = 'margin-left:6px;white-space:nowrap;';

  const badge = doc.createElement('span');
  badge.textContent = result.verdict === VERDICT.IMPOSSIBLE ? text : `${text} ${Math.round(result.percentOfRecord)}%`;
  badge.title = tooltip(segment, result);
  badge.style.cssText = `background:${background};color:#fff;border-radius:3px;padding:1px 5px;font-size:11px;font-weight:600;cursor:help;`;
  wrapper.append(badge);

  const link = reportLink(doc, effort, result.verdict);
  if (link) wrapper.append(link);
  return wrapper;
}
