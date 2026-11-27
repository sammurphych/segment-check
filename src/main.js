/* global GM_getValue, GM_setValue, GM_openInTab */
import recordsCsv from '../data/world_records.csv';
import { parseRecords } from './records.js';
import { checkTime, VERDICT } from './verdict.js';
import { parseSegmentPage } from './page.js';
import { makeBadge } from './badge.js';
import { LOG_KEY, logEntries, logToCsv } from './log.js';
import { openReport, REPORT_HASH, reportUrl } from './report.js';

const records = parseRecords(recordsCsv);

function downloadCsv(log) {
  const url = URL.createObjectURL(new Blob([logToCsv(log)], { type: 'text/csv' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: 'segment-check-log.csv' });
  link.click();
  URL.revokeObjectURL(url);
}

function addToolbar(impossibleActivityUrls) {
  const toolbar = document.createElement('div');
  toolbar.style.cssText = 'position:fixed;bottom:12px;right:12px;z-index:9999;display:flex;gap:6px;';
  const button = (text, onClick) => {
    const element = document.createElement('button');
    element.textContent = text;
    element.style.cssText = 'padding:4px 8px;font-size:12px;';
    element.addEventListener('click', onClick);
    toolbar.append(element);
  };

  if (impossibleActivityUrls.length > 0) {
    const count = impossibleActivityUrls.length;
    button(`Report all Impossible (${count})`, () => {
      const message = `Open ${count} tab${count === 1 ? '' : 's'}, each with Strava's report box filled in? You click Submit in each one.`;
      if (!window.confirm(message)) return;
      for (const url of impossibleActivityUrls) GM_openInTab(reportUrl(url), { active: false });
    });
  }
  button('Download segment-check CSV', () => downloadCsv(GM_getValue(LOG_KEY, {})));
  document.body.append(toolbar);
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

function checkSegmentPage() {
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

  // The CR, KOM and a leaderboard row are often the same activity; report each once.
  const impossible = results
    .filter(({ result }) => result.verdict === VERDICT.IMPOSSIBLE)
    .map(({ effort }) => effort.activityUrl)
    .filter(Boolean);
  addToolbar([...new Set(impossible)]);
}

function showNotice(text, background) {
  const notice = document.createElement('div');
  notice.textContent = text;
  notice.style.cssText = `position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:10000;background:${background};color:#fff;padding:8px 14px;border-radius:4px;font-size:13px;max-width:90vw;`;
  document.body.append(notice);
}

async function startReport() {
  // Clear the marker so reloading the tab doesn't open the box again.
  history.replaceState(null, '', location.pathname + location.search);
  try {
    await openReport(document);
    showNotice('segment-check: reasons chosen. Check them and click Submit.', '#2e7d32');
  } catch {
    showNotice(
      'segment-check couldn\'t open the report box. Use … → Report Activity → Questionable activity data → Bad GPS data.',
      '#c62828',
    );
  }
}

if (location.pathname.startsWith('/segments/')) checkSegmentPage();
else if (location.pathname.startsWith('/activities/') && location.hash === REPORT_HASH) startReport();
