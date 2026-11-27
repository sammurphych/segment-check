import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatDuration } from '../src/duration.js';

test('formats seconds as m:ss or h:mm:ss', () => {
  assert.equal(formatDuration(130), '2:10');
  assert.equal(formatDuration(3723), '1:02:03');
});

test('keeps hundredths when the time has them', () => {
  assert.equal(formatDuration(72.81), '1:12.81');
  assert.equal(formatDuration(9.58), '0:09.58');
});
