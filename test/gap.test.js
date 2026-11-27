import { test } from 'node:test';
import assert from 'node:assert/strict';
import { costFactor, energyCost, flatEquivalentSpeed, MAX_GRADE } from '../src/gap.js';

test('flat cost is 3.6 J/kg/m', () => {
  assert.equal(energyCost(0), 3.6);
});

test('uphill adjusts faster and downhill adjusts slower', () => {
  assert.ok(flatEquivalentSpeed(5, { grade: 0.05 }) > 5);
  assert.ok(flatEquivalentSpeed(5, { grade: -0.05 }) < 5);
});

test('grades beyond the model range are clamped', () => {
  assert.equal(energyCost(0.9), energyCost(MAX_GRADE));
  assert.equal(energyCost(-0.9), energyCost(-MAX_GRADE));
});

test('a constant-grade profile matches the average grade', () => {
  const profile = { distance: [0, 100, 200], elevation: [0, 5, 10] };
  assert.ok(Math.abs(costFactor({ profile }) - costFactor({ grade: 0.05 })) < 1e-12);
});

test('a climb then an equal drop costs more than its flat average', () => {
  const profile = { distance: [1000, 1100, 1200], elevation: [0, 10, 0] };
  assert.ok(costFactor({ profile, grade: 0 }) > 1);
});

test('a profile with fewer than two points falls back to the average grade', () => {
  assert.equal(costFactor({ grade: 0.05, profile: { distance: [0], elevation: [0] } }), costFactor({ grade: 0.05 }));
});
