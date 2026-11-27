/* global GM_getValue, GM_setValue */
import recordsCsv from '../data/world_records.csv';
import { parseRecords } from './records.js';
import { checkTime } from './verdict.js';
import { parseSegmentPage } from './page.js';
import { makeBadge } from './badge.js';
import { LOG_KEY, logEntries, logToCsv } from './log.js';

const records = parseRecords(recordsCsv);

function downloadCsv(log) {
  const url = URL.createObjectURL(new Blob([logToCsv(log)], { type: 'text/csv' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: 'segment-check-log.csv' });
  link.click();
  URL.revokeObjectURL(url);
}

function addDownloadButton() {
  const button = document.createElement('button');
  button.textContent = 'Download segment-check CSV';
  button.style.cssText = 'position:fixed;bottom:12px;right:12px;z-index:9999;padding:4px 8px;font-size:12px;';
  button.addEventListener('click', () => downloadCsv(GM_getValue(LOG_KEY, {})));
  document.body.append(button);
}

// React can re-render the cards and rows after load, dropping the badges, so each effort's
// element is looked up again and re-badged whenever the page changes.
function addBadges(segment, results) {
  const fresh = parseSegmentPage(document);
  results.forEach(({ effort, result }, index) => {
    const element = fresh?.efforts[index]?.element;
    if (element && !element.querySelector('.segment-check')) {
      element.append(makeBadge(document, segment, effort, result));
    }
  });
}

function run() {
  const segment = parseSegmentPage(document);
  if (!segment) return;

  const results = segment.efforts.map((effort) => ({
    effort,
    result: checkTime({
      records,
      sex: effort.sex,
      distanceM: segment.distanceM,
      timeS: effort.timeS,
      grade: segment.grade,
      profile: segment.profile,
    }),
  }));

  addBadges(segment, results);
  let pending = false;
  new MutationObserver(() => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      addBadges(segment, results);
    });
  }).observe(document.body, { childList: true, subtree: true });

  const log = GM_getValue(LOG_KEY, {});
  log[segment.segmentId] = logEntries(segment, results, new Date().toISOString());
  GM_setValue(LOG_KEY, log);
  addDownloadButton();
}

run();
