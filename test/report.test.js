import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseHTML } from 'linkedom';
import { findChoice, findReview, findTrigger, openReport, reportUrl, REPORT_CHOICES } from '../src/report.js';

const fixture = (name) => readFileSync(new URL(`./fixtures/report/${name}`, import.meta.url), 'utf8');
const dialogOf = (name) => parseHTML(fixture(name)).document.querySelector('[role="dialog"]').outerHTML;

test('finds the Report Activity button in the actions menu', () => {
  const { document } = parseHTML(fixture('trigger.html'));
  assert.equal(findTrigger(document).textContent, 'Report Activity');
});

test('finds each chosen reason on its screen, and the review screen', () => {
  const [reason, type] = REPORT_CHOICES;
  assert.ok(findChoice(parseHTML(fixture('step-reason.html')).document, reason));
  assert.ok(findChoice(parseHTML(fixture('step-type.html')).document, type));
  assert.equal(findReview(parseHTML(fixture('step-type.html')).document), null);
  assert.ok(findReview(parseHTML(fixture('step-review.html')).document));
});

test('walks the report box to the review screen without submitting', async () => {
  const { document } = parseHTML(fixture('trigger.html'));
  const host = document.createElement('div');
  document.body.append(host);
  const clicks = [];
  const show = (name) => { host.innerHTML = dialogOf(name); };

  // Stand-in for Strava's report box: each click shows the next screen.
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (target === findTrigger(document)) { clicks.push('trigger'); show('step-reason.html'); }
    else if (target.value === 'Questionable') { clicks.push(target.value); show('step-type.html'); }
    else if (target.value === 'BadGpsData') { clicks.push(target.value); show('step-review.html'); }
    else clicks.push(target.textContent);
  });

  const review = await openReport(document, { timeoutMs: 1000 });
  assert.ok(review.querySelector('[data-testid="report-entry"]'));
  assert.deepEqual(clicks, ['trigger', 'Questionable', 'BadGpsData']);
});

test('report links carry the marker that starts the report box', () => {
  assert.equal(reportUrl('https://www.strava.com/activities/1'), 'https://www.strava.com/activities/1#segment-check-report');
});
