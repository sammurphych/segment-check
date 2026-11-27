import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseRecords } from '../src/records.js';
import { checkTime, VERDICT } from '../src/verdict.js';

const records = parseRecords(
  readFileSync(new URL('../data/world_records.csv', import.meta.url), 'utf8'),
);
const check = (args) => checkTime({ records, sex: 'men', grade: 0, ...args });

test('400 m flat in 40 s is impossible', () => {
  assert.equal(check({ distanceM: 400, timeS: 40 }).verdict, VERDICT.IMPOSSIBLE);
});

test('1000 m flat in 2:10 is impossible', () => {
  assert.equal(check({ distanceM: 1000, timeS: 130 }).verdict, VERDICT.IMPOSSIBLE);
});

test('1100 m flat in 2:30 is review, between the 1000 m and 1500 m paces', () => {
  const result = check({ distanceM: 1100, timeS: 150 });
  assert.equal(result.verdict, VERDICT.REVIEW);
  assert.equal(result.below.distance_m, 1000);
  assert.equal(result.above.distance_m, 1500);
});

test('400 m at -8% in 43 s is not impossible after grade adjustment', () => {
  const result = check({ distanceM: 400, timeS: 43, grade: -0.08 });
  assert.notEqual(result.verdict, VERDICT.IMPOSSIBLE);
  assert.ok(result.flatSpeed < result.rawSpeed);
});

test('150 m in 13.5 s is review, not impossible, because of the flying start', () => {
  assert.equal(check({ distanceM: 150, timeS: 13.5 }).verdict, VERDICT.REVIEW);
});

test('a segment under 200 m faster than 12.5 m/s is impossible', () => {
  assert.equal(check({ distanceM: 100, timeS: 7.9 }).verdict, VERDICT.IMPOSSIBLE);
});

test('a 50 km segment brackets below at the marathon with no above', () => {
  const result = check({ distanceM: 50000, timeS: 4 * 3600 });
  assert.equal(result.below.distance_m, 42195);
  assert.equal(result.above, null);
  assert.equal(result.verdict, VERDICT.OK);
});

test('a women\'s QOM is checked against women\'s records', () => {
  // 1:50 for 800 m beats the women's record (1:53.28) but not the men's (1:40.91).
  const women = checkTime({ records, sex: 'women', distanceM: 800, timeS: 110 });
  const men = checkTime({ records, sex: 'men', distanceM: 800, timeS: 110 });
  assert.equal(women.below.sex, 'women');
  assert.equal(women.verdict, VERDICT.IMPOSSIBLE);
  assert.equal(men.verdict, VERDICT.OK);
});

test('an unknown sex is checked against men\'s records', () => {
  const result = checkTime({ records, sex: undefined, distanceM: 800, timeS: 110 });
  assert.equal(result.below.sex, 'men');
});

test('a real downhill segment adjusts to a slower flat speed than its raw speed', async () => {
  const { parseHTML } = await import('linkedom');
  const { parseSegmentPage } = await import('../src/page.js');
  const html = readFileSync(new URL('./fixtures/downhill.html', import.meta.url), 'utf8');
  const segment = parseSegmentPage(parseHTML(html).document);
  const kom = segment.efforts.find((e) => e.label === 'KOM');
  const result = check({ distanceM: segment.distanceM, timeS: kom.timeS, profile: segment.profile });
  assert.ok(result.flatSpeed < result.rawSpeed);
  assert.equal(result.verdict, VERDICT.OK);
});

test('a real 8 s KOM on a 150 m climb is impossible, and the rest of the board is not', async () => {
  const { parseHTML } = await import('linkedom');
  const { parseSegmentPage } = await import('../src/page.js');
  const html = readFileSync(new URL('./fixtures/suspicious-kom.html', import.meta.url), 'utf8');
  const segment = parseSegmentPage(parseHTML(html).document);
  const verdicts = segment.efforts.map((effort) => [
    effort.label,
    effort.timeS,
    checkTime({ records, sex: effort.sex, distanceM: segment.distanceM, timeS: effort.timeS, profile: segment.profile }).verdict,
  ]);
  const flagged = verdicts.filter(([, , verdict]) => verdict === VERDICT.IMPOSSIBLE);
  assert.deepEqual(flagged.map(([label, timeS]) => [label, timeS]), [['CR', 8], ['KOM', 8], [null, 8]]);
  assert.ok(verdicts.filter(([, , verdict]) => verdict !== VERDICT.IMPOSSIBLE).every(([, , v]) => v === VERDICT.OK));
});
