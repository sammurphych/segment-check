import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseHTML } from 'linkedom';
import { parseSegmentPage } from '../src/page.js';

const load = (name) =>
  parseHTML(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8')).document;

test('short-climb: segment measurements and elevation profile', () => {
  const segment = parseSegmentPage(load('short-climb.html'));
  assert.equal(segment.segmentId, '23778108');
  assert.equal(segment.name, 'College Road Gate To Court Lane Gate');
  assert.ok(Math.abs(segment.distanceM - 629.1) < 0.01);
  assert.ok(Math.abs(segment.grade - 0.014624) < 1e-6);
  assert.equal(segment.profile.distance.length, 31);
  assert.equal(segment.profile.elevation.length, 31);
});

test('short-climb: CR, KOM and QOM with the sex each is checked against', () => {
  const [cr, kom, qom] = parseSegmentPage(load('short-climb.html')).efforts;
  assert.deepEqual(
    [cr, kom, qom].map(({ label, sex, timeS }) => ({ label, sex, timeS })),
    [
      { label: 'CR', sex: null, timeS: 115 },
      { label: 'KOM', sex: 'men', timeS: 119 },
      { label: 'QOM', sex: 'women', timeS: 115 },
    ],
  );
  assert.equal(kom.activityUrl, 'https://www.strava.com/activities/7045819062');
  for (const effort of [cr, kom, qom]) assert.ok(effort.element, `${effort.label} has a badge spot`);
});

test('short-climb: ten leaderboard rows, each with its time cell', () => {
  const rows = parseSegmentPage(load('short-climb.html')).efforts.filter((e) => e.label === null);
  assert.equal(rows.length, 10);
  assert.deepEqual(rows.map((r) => r.timeS), [115, 119, 119, 136, 137, 137, 138, 138, 138, 140]);
  for (const row of rows) {
    assert.equal(row.sex, null);
    assert.ok(row.element, `${row.athlete} has a badge spot`);
    assert.equal(row.element.tagName, 'TD');
  }
  assert.equal(rows[0].element.textContent.trim(), '1:55');
});

test('a page without segment data returns null', () => {
  assert.equal(parseSegmentPage(parseHTML('<html><body></body></html>').document), null);
});

test('downhill: measurements, profile, top efforts and rows', () => {
  const segment = parseSegmentPage(load('downhill.html'));
  assert.equal(segment.segmentId, '8805923');
  assert.ok(Math.abs(segment.distanceM - 936.9) < 0.01);
  assert.ok(segment.grade < 0);
  assert.equal(segment.profile.distance.length, 191);

  const [cr, kom, qom, ...rows] = segment.efforts;
  assert.deepEqual([cr, kom, qom].map((e) => [e.label, e.timeS]), [['CR', 173], ['KOM', 173], ['QOM', 217]]);
  assert.equal(rows.length, 10);
  for (const effort of segment.efforts) assert.ok(effort.element, `${effort.label ?? effort.athlete} has a badge spot`);
});

test('long: a segment with no QOM and a three-row leaderboard', () => {
  const segment = parseSegmentPage(load('long.html'));
  assert.equal(segment.segmentId, '35021853');
  assert.ok(Math.abs(segment.distanceM - 5306.2) < 0.01);
  assert.equal(segment.profile.distance.length, 442);
  assert.deepEqual(
    segment.efforts.map((e) => [e.label, e.timeS]),
    [['CR', 1442], ['KOM', 1442], [null, 1442], [null, 1867], [null, 2007]],
  );
  for (const effort of segment.efforts) assert.ok(effort.element, `${effort.label ?? effort.athlete} has a badge spot`);
});
