import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  clamp,
  remap,
  easeInOutCubic,
  computeLilyFrame,
  computeQuoteEnvelope,
  LILY_LAYER_IDS,
} from '../src/components/lily/lilyMath.ts';

const rootDir = path.resolve(import.meta.dirname, '..');

test('M2: lilyMath helpers clamp and remap deterministically', () => {
  assert.equal(clamp(-0.4, 0, 1), 0);
  assert.equal(clamp(1.8, 0, 1), 1);
  assert.equal(clamp(0.45, 0, 1), 0.45);
  assert.equal(remap(0.0, 0.2, 0.8), 0);
  assert.ok(Math.abs(remap(0.5, 0.2, 0.8) - 0.5) < 1e-12);
  assert.equal(remap(1.0, 0.2, 0.8), 1);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
});

test('M2: computeLilyFrame models closed bud (p=0), mid-bloom (p=0.5), and open lily (p=1)', () => {
  const closed = computeLilyFrame(0);
  const mid = computeLilyFrame(0.5);
  const open = computeLilyFrame(1);

  // Closed bud posture
  assert.equal(closed['g-outer-left'].rotateDeg, 0);
  assert.equal(closed['g-outer-right'].rotateDeg, 0);
  assert.equal(closed['g-mid-left'].rotateDeg, 0);
  assert.equal(closed['g-mid-right'].rotateDeg, 0);
  assert.equal(closed['g-stamens'].opacity, 0);
  assert.equal(closed['g-front-petal'].scaleY, 1);

  // Mid-bloom progression & mirror symmetry
  assert.ok(mid['g-outer-left'].rotateDeg < -20);
  assert.equal(mid['g-outer-right'].rotateDeg, -mid['g-outer-left'].rotateDeg);
  assert.ok(mid['g-mid-left'].rotateDeg < 0);
  assert.equal(mid['g-mid-right'].rotateDeg, -mid['g-mid-left'].rotateDeg);
  assert.ok(mid['g-front-petal'].scaleY < 1 && mid['g-front-petal'].scaleY > 0.5);

  // Full open bloom posture
  assert.equal(open['g-outer-left'].rotateDeg, -48);
  assert.equal(open['g-outer-right'].rotateDeg, 48);
  assert.equal(open['g-mid-left'].rotateDeg, -26);
  assert.equal(open['g-mid-right'].rotateDeg, 26);
  assert.equal(open['g-stamens'].opacity, 1);
  assert.equal(open['g-stamens'].scaleY, 1);
  assert.equal(open['g-front-petal'].scaleY, 0.5);

  // Out-of-bounds clamping matches p=0 and p=1 identically
  assert.deepEqual(computeLilyFrame(-2), closed);
  assert.deepEqual(computeLilyFrame(5), open);
});

test('M2: computeQuoteEnvelope transitions cleanly across trapezoid and honors holdAtEnd', () => {
  const q = { start: 0.2, end: 0.6 };
  assert.equal(computeQuoteEnvelope(0.1, q).visible, false);
  assert.equal(computeQuoteEnvelope(0.4, q).opacity, 1);
  assert.equal(computeQuoteEnvelope(0.7, q).visible, false);

  const finalQuote = { start: 0.68, end: 1.0, holdAtEnd: true };
  assert.equal(computeQuoteEnvelope(1.0, finalQuote).opacity, 1);
  assert.equal(computeQuoteEnvelope(1.0, finalQuote).visible, true);
});

test('M2: lilyMath has zero React/DOM imports and LilySvg defines all 9 accessible layers', () => {
  const mathSrc = fs.readFileSync(
    path.join(rootDir, 'src/components/lily/lilyMath.ts'),
    'utf8'
  );
  assert.equal(/from ['"]react['"]/.test(mathSrc), false);
  assert.equal(/document\.|window\./.test(mathSrc), false);

  const svgSrc = fs.readFileSync(
    path.join(rootDir, 'src/components/lily/LilySvg.tsx'),
    'utf8'
  );
  assert.ok(svgSrc.includes('<title id="lily-svg-title">'));
  assert.ok(svgSrc.includes('<desc id="lily-svg-desc">'));
  for (const layerId of LILY_LAYER_IDS) {
    assert.ok(svgSrc.includes(`id="${layerId}"`), `Missing layer ${layerId}`);
  }
});
