import { test } from 'node:test';
import assert from 'node:assert/strict';
import { logEntries, logToCsv, LOG_COLUMNS } from '../src/log.js';

test('log rows become CSV with quoted names', () => {
  const segment = { segmentId: '123', name: 'Hill, the big one', distanceM: 400, grade: -0.08 };
  const results = [{
    effort: { label: 'KOM', athlete: 'A Runner', timeS: 43, activityUrl: 'https://www.strava.com/activities/1' },
    result: { flatSpeed: 6.09, percentOfRecord: 65.49, verdict: 'ok' },
  }];
  const csv = logToCsv({ 123: logEntries(segment, results, '2026-11-27T12:00:00Z') });
  const [header, row] = csv.split('\n');
  assert.equal(header, LOG_COLUMNS.join(','));
  assert.match(row, /^2026-11-27T12:00:00Z,123,"Hill, the big one",400,-0.08,KOM,A Runner,43,6.090,65.5,ok,/);
});
