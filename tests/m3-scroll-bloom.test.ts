import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  calculateNormalizedScrollProgress,
  stepSmoothedProgress,
} from '../src/hooks/useScrollProgress.ts';
import { computeLilyFrame } from '../src/components/lily/lilyMath.ts';

const rootDir = path.resolve(import.meta.dirname, '..');

test('M3: calculateNormalizedScrollProgress normalizes and clamps sticky track progress', () => {
  const metrics = {
    trackTop: 0,
    trackHeight: 3600,
    viewportHeight: 1000, // scrollable = 2600
  };

  assert.equal(calculateNormalizedScrollProgress(-100, metrics), 0);
  assert.equal(calculateNormalizedScrollProgress(0, metrics), 0);
  assert.equal(calculateNormalizedScrollProgress(1300, metrics), 0.5);
  assert.equal(calculateNormalizedScrollProgress(2600, metrics), 1);
  assert.equal(calculateNormalizedScrollProgress(3200, metrics), 1);
});

test('M3: stepSmoothedProgress converges and terminates rAF loop (settled=true) forward and backward', () => {
  let current = 0;
  let frames = 0;
  let settled = false;

  while (!settled && frames < 120) {
    const step = stepSmoothedProgress(current, 1, 16.667);
    current = step.next;
    settled = step.settled;
    frames += 1;
  }

  assert.equal(settled, true, 'Expected rAF smoothing loop to settle and halt');
  assert.equal(current, 1);
  assert.ok(frames < 60, `Expected settling in <60 frames (~1s), took ${frames}`);

  // Reverse scroll back to 0 closes the lily identically
  settled = false;
  frames = 0;
  while (!settled && frames < 120) {
    const step = stepSmoothedProgress(current, 0, 16.667);
    current = step.next;
    settled = step.settled;
    frames += 1;
  }

  assert.equal(settled, true);
  assert.equal(current, 0);
  assert.deepEqual(computeLilyFrame(current), computeLilyFrame(0));
});

test('M3: zero-rerender scroll boundary enforced (no useState in scroll/lily modules)', () => {
  const scrollControlledFiles = [
    'src/hooks/useScrollProgress.ts',
    'src/components/lily/LilyStage.tsx',
    'src/components/lily/LilySvg.tsx',
    'src/components/lily/QuoteOverlay.tsx',
  ];

  for (const relPath of scrollControlledFiles) {
    const src = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
    assert.equal(
      /\buseState\b/.test(src),
      false,
      `Forbidden React useState found in zero-rerender scroll module ${relPath}`
    );
  }
});
