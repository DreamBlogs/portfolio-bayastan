import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { portfolioData } from '../src/data/index.ts';
import {
  evaluateWindField,
  sampleLocalWind,
} from '../src/components/atmosphere/windSimulation.ts';
import {
  computeParticleMorphWeights,
  createSakuraParticles,
  getAdaptiveParticleCount,
} from '../src/components/atmosphere/sakuraSystem.ts';
import {
  ASCII_PALETTE,
  buildAsciiGridFromPixels,
  getAdaptiveAsciiDimensions,
} from '../src/components/ascii/asciiSampler.ts';
import {
  computeCellWavefrontState,
  computePointerRepulsionTarget,
  createAsciiInteractionBuffers,
  stepAsciiPointerInteraction,
} from '../src/components/ascii/asciiLilyRenderer.ts';
import {
  computeParallaxOffsets,
  stepPointerSmoothing,
} from '../src/hooks/usePointerParallax.ts';
import {
  computeEvolutionFrame,
  computePhotoRetreatState,
} from '../src/components/evolution/evolutionMath.ts';
import {
  calculateNormalizedScrollProgress,
  stepSmoothedProgress,
} from '../src/hooks/useScrollProgress.ts';
import {
  UI_STRINGS,
  isConfiguredValue,
  tField,
} from '../src/i18n/translations.ts';
import { resolveStoredLocale } from '../src/hooks/useLocale.ts';
import {
  evaluateProjectCapabilities,
  filterConfiguredContacts,
} from '../src/i18n/contentGuards.ts';

const rootDir = path.resolve(import.meta.dirname, '..');

test('Spring to Digital: runtime dependencies strictly limited to react and react-dom', () => {
  const pkg = JSON.parse(
    fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8')
  ) as { dependencies?: Record<string, string> };
  assert.deepEqual(Object.keys(pkg.dependencies ?? {}).sort(), [
    'react',
    'react-dom',
  ]);
});

test('Spring to Digital: assets, preloads, and fonts all exist on disk', () => {
  for (const rel of [
    'images/lily-nature.jpeg',
    'images/lily-mask.png',
    'images/lily-tech.jpeg',
    'favicon.svg',
  ]) {
    const p = path.join(rootDir, 'public', rel);
    assert.equal(fs.existsSync(p), true, `Missing asset ${rel}`);
  }

  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  for (const m of html.matchAll(/href="(\/[^"]+)"/g)) {
    const href = m[1];
    if (!href) continue;
    assert.equal(
      fs.existsSync(path.join(rootDir, 'public', href)),
      true,
      `Missing preloaded asset ${href}`
    );
  }

  const fontsCss = fs.readFileSync(
    path.join(rootDir, 'src/styles/fonts.css'),
    'utf8'
  );
  const fontUrls = [...fontsCss.matchAll(/url\('(\/fonts\/[^']+)'\)/g)].map(
    (m) => m[1]
  );
  assert.equal(fontUrls.length, 12);
  for (const u of fontUrls) {
    if (!u) continue;
    assert.equal(fs.existsSync(path.join(rootDir, 'public', u)), true);
  }
});

test('Wind simulation: procedural wind intensifies smoothly with scroll and produces occasional gusts', () => {
  const springWind = evaluateWindField(4.2, 0);
  const digitalWind = evaluateWindField(4.2, 1);

  assert.equal(springWind.intensityScale, 1);
  assert.equal(digitalWind.intensityScale, 1.85);
  assert.ok(
    digitalWind.baseHorizontalPxPerSec > springWind.baseHorizontalPxPerSec,
    'Digital wind should have stronger horizontal sweep than initial spring breeze'
  );

  // Sample across 60 seconds to verify calm periods AND smooth occasional gusts
  let calmSamples = 0;
  let gustSamples = 0;
  for (let t = 0; t <= 60; t += 0.5) {
    const w = evaluateWindField(t, 0.2);
    if (w.gust < 0.02) calmSamples += 1;
    if (w.gust > 0.15) gustSamples += 1;
  }
  assert.ok(calmSamples > 40, 'Wind should have calm intervals between gusts');
  assert.ok(gustSamples >= 4, 'Wind should exhibit occasional smooth gusts');

  // Deeper foreground plane moves faster than far background plane
  const far = sampleLocalWind(springWind, 0.5, 0.5, 0.28);
  const near = sampleLocalWind(springWind, 0.5, 0.5, 0.95);
  assert.ok(Math.abs(near.vx) > Math.abs(far.vx));
});

test('Sakura system: adaptive desktop/mobile counts, bg/fg depth planes, and petal->ASCII morphing', () => {
  assert.ok(getAdaptiveParticleCount(false) > getAdaptiveParticleCount(true));

  const desktopParticles = createSakuraParticles({
    width: 1440,
    height: 900,
    isMobile: false,
  });
  const bgCount = desktopParticles.filter((p) => p.depth < 0.76).length;
  const fgCount = desktopParticles.filter((p) => p.depth >= 0.76).length;
  const largeBokeh = desktopParticles.filter((p) => p.spriteTier === 3);
  assert.ok(bgCount > fgCount && fgCount >= 6, 'Expected both bg and fg petals');
  assert.equal(largeBokeh.length, 3, 'Expected 3 occasional large bokeh foreground petals');
  assert.ok(largeBokeh.every((p) => p.baseSizePx >= 28 && !p.persistsAsDigital));

  const persisting = desktopParticles.find((p) => p.persistsAsDigital);
  const transient = desktopParticles.find((p) => !p.persistsAsDigital);
  assert.ok(persisting && transient);

  // At scroll = 0: pure sakura petals, zero digital glyphs
  const w0 = computeParticleMorphWeights(persisting, 0);
  assert.ok(w0.petalAlpha > 0.3);
  assert.equal(w0.glyphAlpha, 0);

  // At scroll = 1: sakura petals gone, persisting particles become sparse ASCII glyphs
  const w1Persist = computeParticleMorphWeights(persisting, 1);
  const w1Transient = computeParticleMorphWeights(transient, 1);
  assert.equal(w1Persist.petalAlpha, 0);
  assert.ok(w1Persist.glyphAlpha > 0.3);
  assert.equal(w1Transient.petalAlpha, 0);
  assert.equal(w1Transient.glyphAlpha, 0);
});

test('ASCII sampler & wavefront: precomputes pink/white palette buckets, contour chars, and radial reveal', () => {
  assert.ok(
    getAdaptiveAsciiDimensions(false).cols >
      getAdaptiveAsciiDimensions(true).cols
  );

  const cols = 40;
  const rows = 24;
  const imageRgba = new Uint8Array(cols * rows * 4);
  const maskRgba = new Uint8Array(cols * rows * 4);

  // Synthesize a centered lily: bright pink petals, warm golden anthers at center, green leaf below
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const idx = (r * cols + c) * 4;
      const dx = (c - cols / 2) / (cols * 0.25);
      const dy = (r - rows * 0.47) / (rows * 0.35);
      const dist = Math.hypot(dx, dy);

      if (dist <= 1.0) {
        maskRgba[idx + 3] = 255;
        if (dist < 0.22) {
          // Warm anther core
          imageRgba[idx] = 210;
          imageRgba[idx + 1] = 110;
          imageRgba[idx + 2] = 25;
        } else if (r > rows * 0.68) {
          // Botanical green leaf -> should map to muted rose/pink palette (0..4)
          imageRgba[idx] = 40;
          imageRgba[idx + 1] = 110;
          imageRgba[idx + 2] = 45;
        } else {
          // Soft pink petal shading
          const shade = Math.round(245 - dist * 95);
          imageRgba[idx] = shade;
          imageRgba[idx + 1] = Math.round(shade * 0.68);
          imageRgba[idx + 2] = Math.round(shade * 0.8);
        }
        imageRgba[idx + 3] = 255;
      }
    }
  }

  const grid = buildAsciiGridFromPixels({ cols, rows, imageRgba, maskRgba });
  assert.ok(grid.cells.length > 60, 'Expected active foreground ASCII cells');
  assert.ok(
    grid.cells.length < cols * rows * 0.6,
    'Exterior background cells must be excluded'
  );

  for (const cell of grid.cells) {
    assert.equal(cell.char.length, 1);
    assert.notEqual(cell.char, ' ');
    assert.ok(
      cell.colorIndex >= 0 && cell.colorIndex < ASCII_PALETTE.length,
      'Color index must map to curated pink/white palette'
    );
  }

  // Center cells reveal earlier than outer petal rim cells
  const centerCell = grid.cells.find(
    (c) => Math.abs(c.nx - 0.5) < 0.05 && Math.abs(c.ny - 0.47) < 0.06
  );
  const rimCell = grid.cells.find((c) => c.revealAt > 0.85);
  assert.ok(centerCell && rimCell);
  assert.ok(centerCell.revealAt < rimCell.revealAt);

  // Wavefront progression
  assert.equal(computeCellWavefrontState(0.5, 0).alpha, 0);
  assert.ok(
    computeCellWavefrontState(centerCell.revealAt, 0.35).alpha >
      computeCellWavefrontState(rimCell.revealAt, 0.35).alpha
  );
  assert.equal(computeCellWavefrontState(0.5, 1).alpha, 1);
});

test('Evolution controller: photo->ASCII transition, reversibility, and N=3 Frost extensibility', () => {
  assert.equal(portfolioData.lilyStages[0]?.id, 'nature');
  assert.equal(portfolioData.lilyStages[1]?.id, 'ascii');

  const start = computeEvolutionFrame(0, 2, 'desktop');
  const mid = computeEvolutionFrame(0.48, 2, 'desktop');
  const end = computeEvolutionFrame(1, 2, 'desktop');

  assert.equal(start.wordmark.opacity, 1);
  assert.equal(start.halo.opacity, 1);
  assert.equal(start.asciiMorph, 0);
  assert.equal(start.photo.opacity, 1);
  assert.equal(start.photo.maskImage, 'none');

  assert.equal(mid.wordmark.opacity, 0);
  assert.ok(mid.asciiMorph > 0.3 && mid.asciiMorph < 0.7);
  assert.ok(mid.photo.maskImage.includes('radial-gradient'));

  assert.equal(end.asciiMorph, 1);
  assert.equal(end.photo.opacity, 0);
  assert.equal(end.projects.opacity, 1);
  assert.ok(end.lily.transform.includes('22vw'));
  assert.ok(end.halo.opacity < start.halo.opacity && end.halo.transform.includes('22vw'));

  // Reversibility & clamping
  assert.deepEqual(computeEvolutionFrame(-1, 2, 'desktop'), start);
  assert.deepEqual(computeEvolutionFrame(2, 2, 'desktop'), end);
  assert.equal(computePhotoRetreatState(0).opacity, 1);
  assert.equal(computePhotoRetreatState(1).opacity, 0);

  // Future N=3 stage extensibility (e.g. nature -> ascii -> frost)
  const s3Mid = computeEvolutionFrame(0.48, 3, 'desktop');
  const s3End = computeEvolutionFrame(1, 3, 'desktop');
  assert.equal(s3Mid.stages.length, 3);
  assert.equal(s3Mid.stages[1]?.t, 1);
  assert.equal(s3Mid.stages[2]?.t, 0);
  assert.equal(s3End.stages[2]?.t, 1);
  assert.equal(s3End.activeStageIndex, 2);
});

test('Zero-rerender discipline: scroll and Canvas controllers use zero React useState', () => {
  assert.equal(
    calculateNormalizedScrollProgress(400, { start: 0, length: 800 }),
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

  for (const rel of [
    'src/hooks/useScrollProgress.ts',
    'src/hooks/usePointerParallax.ts',
    'src/components/evolution/EvolutionStage.tsx',
    'src/components/evolution/LilyTransformFrame.tsx',
    'src/components/atmosphere/AtmosphereCanvas.tsx',
    'src/components/ascii/AsciiLilyCanvas.tsx',
  ]) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.equal(
      /\buseState\b/.test(src),
      false,
      `Unexpected useState in zero-rerender module ${rel}`
    );
  }
});

test('Phase B: desktop pointer parallax stays within 5-15px budget and settles smoothly', () => {
  const edge = computeParallaxOffsets(1, -1, 0);
  // Wordmark and lily move in opposing directions for depth separation, within ~5-15px
  assert.ok(edge.wordmark.x < 0 && Math.abs(edge.wordmark.x) <= 15);
  assert.ok(edge.lily.x > 0 && edge.lily.x <= 15);
  assert.ok(edge.halo.x > 0 && edge.halo.x < edge.lily.x);
  assert.ok(edge.atmosphere.x > edge.lily.x && edge.atmosphere.x <= 15);

  let nx = 0;
  let ny = 0;
  let settled = false;
  for (let i = 0; i < 120 && !settled; i += 1) {
    const s = stepPointerSmoothing(nx, ny, 0.8, -0.5, 16.667);
    nx = s.nx;
    ny = s.ny;
    settled = s.settled;
  }
  assert.equal(settled, true);
  assert.equal(nx, 0.8);
  assert.equal(ny, -0.5);
});

test('Phase B: interactive ASCII pointer repulsion is localized, bounded, and springs back to rest', () => {
  // Outside localized radius -> zero displacement
  const far = computePointerRepulsionTarget(300, 300, 100, 100, 80);
  assert.equal(far.dx, 0);
  assert.equal(far.dy, 0);
  assert.equal(far.excite, 0);

  // Inside radius -> pushes gently away from pointer, bounded <= 7.5px
  const near = computePointerRepulsionTarget(120, 100, 100, 100, 80);
  assert.ok(near.dx > 0 && near.dx <= 7.5);
  assert.equal(near.dy, 0);
  assert.ok(near.excite > 0.4);

  // Full grid spring step + smooth return to (0, 0) when pointer leaves
  const cols = 20;
  const rows = 12;
  const imageRgba = new Uint8Array(cols * rows * 4).fill(220);
  const maskRgba = new Uint8Array(cols * rows * 4).fill(255);
  const grid = buildAsciiGridFromPixels({ cols, rows, imageRgba, maskRgba });
  const buffers = createAsciiInteractionBuffers(grid.cells.length);

  const active = stepAsciiPointerInteraction({
    grid,
    buffers,
    width: 600,
    height: 360,
    pointerLocalX: 300,
    pointerLocalY: 180,
    pointerActive: true,
    dtSec: 0.0167,
  });
  assert.equal(active, true);
  assert.ok(buffers.offsetX.some((v) => Math.abs(v) > 0.1));

  // Pointer leaves -> spring returns every cell cleanly to 0
  let stillMoving = true;
  for (let frame = 0; frame < 90 && stillMoving; frame += 1) {
    stillMoving = stepAsciiPointerInteraction({
      grid,
      buffers,
      width: 600,
      height: 360,
      pointerLocalX: -9999,
      pointerLocalY: -9999,
      pointerActive: false,
      dtSec: 0.0167,
    });
  }
  assert.equal(stillMoving, false);
  assert.ok(buffers.offsetX.every((v) => v === 0));
});

test('Phase C: EN/RU localization, placeholder filtering, and optional project/contact gating', () => {
  assert.equal(resolveStoredLocale(null), 'en');
  assert.equal(resolveStoredLocale('en'), 'en');
  assert.equal(resolveStoredLocale('ru'), 'ru');
  assert.equal(resolveStoredLocale('fr'), 'en');

  assert.equal(UI_STRINGS.en.nav.work, 'Work');
  assert.equal(UI_STRINGS.ru.nav.work, 'Работы');

  // Owner's real data preserved and localized
  assert.equal(
    tField(portfolioData.profile.ownerName, 'en'),
    'Bayastan Taalaibekov'
  );
  assert.equal(
    tField(portfolioData.profile.ownerName, 'ru'),
    'Баястан Таалайбеков'
  );

  // Placeholder values detected and hidden
  assert.equal(
    isConfiguredValue(portfolioData.profile.professionalIntro, 'en'),
    false
  );
  assert.equal(
    isConfiguredValue(portfolioData.profile.resumePdfUrl, 'en'),
    false
  );
  assert.equal(
    isConfiguredValue('taalaibekovbaiastan@gmail.com', 'en'),
    true
  );

  // Contacts filter keeps real Email & GitHub and hides unconfigured Telegram/LinkedIn placeholders
  const visibleContacts = filterConfiguredContacts(
    portfolioData.profile.contacts
  );
  assert.deepEqual(
    visibleContacts.map((c) => c.id),
    ['email', 'github']
  );

  // Default placeholder projects hide unconfigured optional links/details
  const defaultProjectCaps = evaluateProjectCapabilities(
    portfolioData.projects[0]!,
    'en'
  );
  assert.equal(defaultProjectCaps.hasRepoUrl, false);
  assert.equal(defaultProjectCaps.hasLiveUrl, false);
  assert.equal(defaultProjectCaps.hasExpandableDetails, false);
  assert.equal(defaultProjectCaps.hasPreviewImage, false);

  // Fully configured project enables expandable details, preview image, status, and links
  const configuredCaps = evaluateProjectCapabilities(
    {
      slug: 'real-project',
      title: { en: 'Real System', ru: 'Реальная система' },
      year: '2026',
      summary: { en: 'Short summary', ru: 'Краткое описание' },
      detailedDescription: {
        en: 'Full architectural write-up.',
        ru: 'Полное архитектурное описание.',
      },
      contribution: {
        en: 'Lead architect & developer',
        ru: 'Ведущий архитектор и разработчик',
      },
      status: { en: 'Production', ru: 'В продакшене' },
      previewImage: {
        src: '/images/lily-nature.jpeg',
        alt: { en: 'Preview', ru: 'Превью' },
      },
      stack: ['TypeScript', 'Canvas 2D'],
      repoUrl: 'https://github.com/DreamBlogs/portfolio-bayastan',
      liveUrl: 'https://example.com',
    },
    'ru'
  );
  assert.equal(configuredCaps.hasStatus, true);
  assert.equal(configuredCaps.hasDetailedDescription, true);
  assert.equal(configuredCaps.hasContribution, true);
  assert.equal(configuredCaps.hasPreviewImage, true);
  assert.equal(configuredCaps.hasExpandableDetails, true);
  assert.equal(configuredCaps.hasRepoUrl, true);
  assert.equal(configuredCaps.hasLiveUrl, true);
});

test('Phase D: SEO & Open Graph tags exist in index.html without fabricated domain or OG image', () => {
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  assert.ok(html.includes('property="og:type"'));
  assert.ok(html.includes('property="og:title"'));
  assert.ok(html.includes('property="og:description"'));
  assert.ok(html.includes('property="og:locale" content="en_US"'));
  assert.ok(html.includes('name="twitter:card"'));
  assert.ok(html.includes('rel="icon" type="image/svg+xml" href="/favicon.svg"'));
  // Must not hardcode an invented domain or fictional og:image
  assert.equal(html.includes('property="og:url"'), false);
  assert.equal(html.includes('property="og:image"'), false);
});
