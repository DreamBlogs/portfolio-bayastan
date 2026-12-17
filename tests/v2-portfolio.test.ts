import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { portfolioData } from '../src/data/index.ts';
import {
  computeEvolutionFrame,
  computeStageLayer,
} from '../src/components/evolution/evolutionMath.ts';
import {
  calculateNormalizedScrollProgress,
  stepSmoothedProgress,
} from '../src/hooks/useScrollProgress.ts';

const rootDir = path.resolve(import.meta.dirname, '..');

test('V2: package.json runtime dependencies remain strictly react and react-dom', () => {
  const pkg = JSON.parse(
    fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8')
  ) as { dependencies?: Record<string, string> };
  assert.deepEqual(Object.keys(pkg.dependencies ?? {}).sort(), [
    'react',
    'react-dom',
  ]);
});

test('V2: photographic lily assets and silhouette mask exist in public/images/', () => {
  for (const rel of [
    'images/lily-nature.jpeg',
    'images/lily-tech.jpeg',
    'images/lily-mask.png',
  ]) {
    const p = path.join(rootDir, 'public', rel);
    assert.equal(fs.existsSync(p), true, `Missing required image asset ${rel}`);
    assert.ok(fs.statSync(p).size > 10_000, `Unexpectedly small image ${rel}`);
  }

  assert.equal(portfolioData.lilyStages.length, 2);
  assert.equal(portfolioData.lilyStages[0]?.id, 'nature');
  assert.equal(portfolioData.lilyStages[1]?.id, 'tech');
});

test('V2: all preloaded links in index.html and @font-face files in fonts.css exist on disk', () => {
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const hrefs = [...html.matchAll(/href="(\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(hrefs.length >= 4);
  for (const href of hrefs) {
    if (!href) continue;
    assert.equal(
      fs.existsSync(path.join(rootDir, 'public', href)),
      true,
      `Broken preload/icon asset ${href}`
    );
  }

  const fontsCss = fs.readFileSync(
    path.join(rootDir, 'src/styles/fonts.css'),
    'utf8'
  );
  const urls = [...fontsCss.matchAll(/url\('(\/fonts\/[^']+)'\)/g)].map(
    (m) => m[1]
  );
  assert.equal(urls.length, 12);
  for (const u of urls) {
    if (!u) continue;
    assert.equal(
      fs.existsSync(path.join(rootDir, 'public', u)),
      true,
      `Missing font asset ${u}`
    );
  }
});

test('V2: interactive terminal, obsolete SVG lily, and CLI artifacts are completely removed', () => {
  assert.equal(
    fs.existsSync(path.join(rootDir, 'src/components/terminal')),
    false
  );
  assert.equal(fs.existsSync(path.join(rootDir, 'src/components/lily')), false);
  assert.equal(fs.existsSync(path.join(rootDir, 'src/data/quotes.ts')), false);

  const navSrc = fs.readFileSync(
    path.join(rootDir, 'src/components/layout/SiteNav.tsx'),
    'utf8'
  );
  assert.equal(/terminal/i.test(navSrc), false);
  assert.ok(navSrc.includes('#projects'));
  assert.ok(navSrc.includes('#about'));
  assert.ok(navSrc.includes('#skills'));
  assert.ok(navSrc.includes('#contact'));
});

test('V2: computeEvolutionFrame models Scene 1 -> Scene 2 -> Scene 3 smoothly and reversibly', () => {
  const start = computeEvolutionFrame(0, 2, 'desktop');
  const mid = computeEvolutionFrame(0.48, 2, 'desktop');
  const end = computeEvolutionFrame(1, 2, 'desktop');

  // Scene 1: Nature
  assert.equal(start.wordmark.opacity, 1);
  assert.equal(start.scrollCue.opacity, 1);
  assert.equal(start.layers[0]?.opacity, 1);
  assert.equal(start.layers[1]?.opacity, 0);
  assert.equal(start.activeStageIndex, 0);
  assert.ok(start.lily.transform.includes('translate3d(0vw'));

  // Scene 2: Mid-transformation progressive mask reveal (not a threshold swap)
  assert.equal(mid.wordmark.opacity, 0);
  assert.ok((mid.layers[1]?.opacity ?? 0) > 0.5);
  assert.ok(mid.layers[1]?.maskImage.includes('radial-gradient'));
  assert.ok(
    (mid.layers[1]?.revealInner ?? -100) > -22 &&
      (mid.layers[1]?.revealInner ?? 200) < 104
  );

  // Scene 3: Technology poised right, projects visible left
  assert.equal(end.wordmark.opacity, 0);
  assert.equal(end.layers[1]?.opacity, 1);
  assert.equal(end.layers[1]?.maskImage, 'none');
  assert.equal(end.activeStageIndex, 1);
  assert.equal(end.projects.opacity, 1);
  assert.ok(end.lily.transform.includes('22vw'));

  // Deterministic clamping / reversibility
  assert.deepEqual(computeEvolutionFrame(-1, 2, 'desktop'), start);
  assert.deepEqual(computeEvolutionFrame(2, 2, 'desktop'), end);
});

test('V2: computeEvolutionFrame generalizes cleanly to N=3 stages for future Frost scene', () => {
  const s0 = computeEvolutionFrame(0, 3, 'desktop');
  const s1 = computeEvolutionFrame(0.48, 3, 'desktop');
  const s2 = computeEvolutionFrame(1, 3, 'desktop');

  assert.equal(s0.layers.length, 3);
  assert.equal(s0.activeStageIndex, 0);
  assert.equal(s0.layers[1]?.t, 0);
  assert.equal(s0.layers[2]?.t, 0);

  // Mid-timeline: stage 1 (tech) complete, stage 2 (e.g. future frost) just starting
  assert.equal(s1.layers[1]?.t, 1);
  assert.equal(s1.layers[2]?.t, 0);
  assert.equal(s1.activeStageIndex, 1);

  // End of timeline: stage 2 fully revealed
  assert.equal(s2.layers[1]?.t, 1);
  assert.equal(s2.layers[2]?.t, 1);
  assert.equal(s2.activeStageIndex, 2);

  // Monotonicity check on single-stage reveal helper
  let prevInner = -Infinity;
  for (let i = 0; i <= 10; i += 1) {
    const layer = computeStageLayer(i / 10);
    assert.ok(layer.revealInner >= prevInner);
    prevInner = layer.revealInner;
  }
});

test('V2: zero-rerender scroll discipline and rAF settling preserved', () => {
  assert.equal(
    calculateNormalizedScrollProgress(500, { start: 0, length: 1000 }),
    0.5
  );

  let curr = 0;
  let settled = false;
  for (let i = 0; i < 80 && !settled; i += 1) {
    const step = stepSmoothedProgress(curr, 1, 16.667);
    curr = step.next;
    settled = step.settled;
  }
  assert.equal(settled, true);
  assert.equal(curr, 1);

  for (const rel of [
    'src/hooks/useScrollProgress.ts',
    'src/components/evolution/EvolutionStage.tsx',
    'src/components/evolution/LilyLayerStack.tsx',
    'src/components/evolution/Wordmark.tsx',
  ]) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.equal(
      /\buseState\b/.test(src),
      false,
      `Forbidden useState in zero-rerender module ${rel}`
    );
  }
});
