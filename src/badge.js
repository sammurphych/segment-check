import { VERDICT } from './verdict.js';
import { formatDuration } from './duration.js';

const STYLE = {
  [VERDICT.IMPOSSIBLE]: { text: 'Impossible', background: '#c62828' },
  [VERDICT.REVIEW]: { text: 'Review', background: '#ef6c00' },
  [VERDICT.OK]: { text: 'OK', background: '#2e7d32' },
};

const pace = (speed) => `${speed.toFixed(2)} m/s`;

export function tooltip(segment, result) {
  const lines = [
    `${segment.profile ? 'Elevation profile' : `Avg grade ${(segment.grade * 100).toFixed(1)}%`}: ${pace(result.rawSpeed)} raw → ${pace(result.flatSpeed)} flat-equivalent`,
    `Below: ${result.below.distance_m} m WR ${formatDuration(result.below.time_s)} (${pace(result.belowSpeed)}), ${result.below.holder}`,
    result.above
      ? `Above: ${result.above.distance_m} m WR ${formatDuration(result.above.time_s)} (${pace(result.aboveSpeed)}), ${result.above.holder}`
      : 'Above: none (longer than the marathon)',
    `Impossible above ${pace(result.impossibleSpeed)}`,
  ];
  return lines.join('\n');
}

export function makeBadge(doc, segment, effort, result) {
  const { text, background } = STYLE[result.verdict];
  const wrapper = doc.createElement('span');
  wrapper.className = 'segment-check';
  wrapper.style.cssText = 'margin-left:6px;white-space:nowrap;';

  const badge = doc.createElement('span');
  badge.textContent = text;
  badge.title = tooltip(segment, result);
  badge.style.cssText = `background:${background};color:#fff;border-radius:3px;padding:1px 5px;font-size:11px;font-weight:600;cursor:help;`;
  wrapper.append(badge);

  if (result.verdict !== VERDICT.OK && effort.activityUrl) {
    const link = doc.createElement('a');
    link.href = effort.activityUrl;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Check this activity';
    link.style.cssText = 'margin-left:6px;font-size:11px;';
    wrapper.append(link);
  }
  return wrapper;
}
