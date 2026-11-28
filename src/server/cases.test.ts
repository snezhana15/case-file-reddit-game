import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CASES, getCase } from './cases.ts';

test('every case is well formed', () => {
  assert.ok(CASES.length >= 14);
  for (const c of CASES) {
    assert.equal(c.suspects.length, 5, c.title);
    assert.equal(c.evidence.length, 4, c.title);
    assert.ok(c.suspects.some((s) => s.id === c.culprit), c.title);
    assert.equal(new Set(c.suspects.map((s) => s.id)).size, 5, c.title);
  }
});

test('case numbers cycle', () => {
  assert.equal(getCase(1).title, CASES[0]!.title);
  assert.equal(getCase(CASES.length + 1).title, CASES[0]!.title);
});
