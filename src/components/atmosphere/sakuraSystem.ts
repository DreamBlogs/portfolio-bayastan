/**
 * Sakura petal -> floating digital ASCII particle system.
 *
 * Pre-renders 4 depth-of-field tiers of authentic bilobed (V-notched) cherry
 * blossom petal sprites onto offscreen canvases once at startup:
 *  - Tier 0: Far background blurred DOF (small, soft, calm parallax)
 *  - Tier 1: Mid-background sharp botanical focus (behind wordmark & lily)
 *  - Tier 2: Standard foreground soft DOF (drifting gently in front)
 *  - Tier 3: Occasional larger, deeply blurred foreground bokeh petals (2-3 max)
 *
 * Drives 3D aerodynamic flutter and scroll-coupled petal-to-ASCII glyph
 * metamorphosis in a single unified pass across background & foreground planes.
 */

import { evaluateWindField, sampleLocalWind } from './windSimulation.ts';

export const DIGITAL_PARTICLE_GLYPHS = [
  '0',
  '1',
  '/',
  '\\',
  '|',
  '*',
  '+',
  ':',
  '.',
  '#',
] as const;

export type SakuraSpriteTier = 0 | 1 | 2 | 3;

export interface SakuraParticle {
  x: number;
  y: number;
  /** Depth plane in [0.22, 1.0]: < 0.76 background layer, >= 0.76 foreground layer. */
  readonly depth: number;
  readonly spriteTier: SakuraSpriteTier;
  readonly baseSizePx: number;
  readonly fallSpeedPxPerSec: number;
  yaw: number;
  readonly yawSpeed: number;
  pitch: number;
  readonly pitchSpeed: number;
  flutterPhase: number;
  readonly flutterFreq: number;
  readonly swayAmpPx: number;
  /** Scroll progress threshold in [0.14, 0.80] around which this petal morphs. */
  readonly morphThreshold: number;
  /** True (~43%) if particle remains as a sparse floating digital glyph in Scene 3. */
  readonly persistsAsDigital: boolean;
  glyphIndex: number;
  readonly glyphCyclePhase: number;
  readonly tintColor: string;
}

export interface SakuraFieldConfig {
  readonly width: number;
  readonly height: number;
  readonly isMobile: boolean;
}

const DIGITAL_TINTS = [
  '#F2A0C5',
  '#FAD1E6',
  '#FFFFFF',
  '#C97A9E',
  '#EA8AB6',
] as const;

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/** Deterministic seeded PRNG (Mulberry32) so particle variety is organic yet reproducible. */
export function createSeededRng(seed = 0x5a4b5241): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getAdaptiveParticleCount(
  isMobile: boolean,
  lowPowerDevice = false
): number {
  if (lowPowerDevice) {
    return isMobile ? 16 : 28;
  }
  return isMobile ? 22 : 40;
}

/**
 * Picks a peripheral X coordinate for large foreground bokeh petals so they
 * frame the scene cinematically without parking directly over the central lily.
 */
function pickPeripheralX(rng: () => number, width: number): number {
  const w = Math.max(320, width);
  const onLeft = rng() < 0.5;
  const band = rng() * 0.28; // outer 28% flanks
  return onLeft ? band * w : (1 - band) * w;
}

export function createSakuraParticles(
  config: SakuraFieldConfig & { readonly lowPowerDevice?: boolean },
  seed = 0x5a4b5241
): SakuraParticle[] {
  const rng = createSeededRng(seed);
  const count = getAdaptiveParticleCount(
    config.isMobile,
    config.lowPowerDevice ?? false
  );
  const largeBokehCount = config.isMobile ? 2 : 3;
  const particles: SakuraParticle[] = [];

  for (let i = 0; i < count; i += 1) {
    const isLargeForegroundBokeh = i >= count - largeBokehCount;
    let depth: number;
    let spriteTier: SakuraSpriteTier;
    let baseSizePx: number;

    if (isLargeForegroundBokeh) {
      depth = 0.92 + ((i - (count - largeBokehCount) + rng() * 0.5) / largeBokehCount) * 0.08;
      spriteTier = 3;
      baseSizePx = (config.isMobile ? 22 : 28) + rng() * (config.isMobile ? 5 : 8);
    } else {
      const regularCount = Math.max(1, count - largeBokehCount);
      const stratified = (i + rng() * 0.85) / regularCount;
      // Clear depth separation between distant background [0.22..0.73] and near foreground [0.77..0.90]
      depth =
        stratified < 0.76
          ? 0.22 + (stratified / 0.76) * 0.51
          : 0.77 + ((stratified - 0.76) / 0.24) * 0.13;
      spriteTier = depth < 0.46 ? 0 : depth < 0.76 ? 1 : 2;
      baseSizePx =
        (config.isMobile ? 8.5 : 10) +
        Math.pow(depth, 1.25) * (config.isMobile ? 10 : 13.5);
    }

    const fallSpeedPxPerSec =
      (21 + rng() * 17) * (0.42 + 0.72 * depth) * (spriteTier === 3 ? 1.12 : 1);

    const startX =
      spriteTier === 3
        ? pickPeripheralX(rng, config.width)
        : rng() * Math.max(320, config.width);

    particles.push({
      x: startX,
      y: rng() * Math.max(480, config.height),
      depth,
      spriteTier,
      baseSizePx,
      fallSpeedPxPerSec,
      yaw: rng() * Math.PI * 2,
      yawSpeed: (rng() - 0.5) * (spriteTier === 3 ? 0.95 : 1.35),
      pitch: rng() * Math.PI * 2,
      pitchSpeed: 0.85 + rng() * 1.4,
      flutterPhase: rng() * Math.PI * 2,
      flutterFreq: 1.2 + rng() * 1.35,
      swayAmpPx: 13 + rng() * 21,
      morphThreshold: 0.14 + rng() * 0.64,
      // Large bokeh petals dissolve cleanly; ~43% of standard particles persist as sparse glyphs
      persistsAsDigital:
        spriteTier !== 3 && (i % 7 === 0 || i % 3 === 1),
      glyphIndex: Math.floor(rng() * DIGITAL_PARTICLE_GLYPHS.length),
      glyphCyclePhase: rng() * 20,
      tintColor: DIGITAL_TINTS[i % DIGITAL_TINTS.length] ?? '#F2A0C5',
    });
  }

  return particles;
}

/**
 * Pure per-particle morph weights at a given scroll progress in [0, 1].
 * Exported for unit testing.
 */
export function computeParticleMorphWeights(
  particle: Pick<
    SakuraParticle,
    'morphThreshold' | 'persistsAsDigital' | 'depth' | 'spriteTier'
  >,
  scrollProgress: number
): { readonly petalAlpha: number; readonly glyphAlpha: number } {
  const p = clamp01(scrollProgress);
  const halfWindow = 0.14;
  const morphT = smoothstep(
    particle.morphThreshold - halfWindow,
    particle.morphThreshold + halfWindow,
    p
  );

  // Enhanced depth contrast: far background soft, mid crisp, foreground bokeh airy
  let depthAlpha: number;
  if (particle.spriteTier === 3) {
    depthAlpha = 0.34;
  } else if (particle.depth < 0.46) {
    depthAlpha = 0.26 + particle.depth * 0.36;
  } else if (particle.depth >= 0.76) {
    depthAlpha = 0.54;
  } else {
    depthAlpha = 0.78;
  }

  const petalAlpha = depthAlpha * (1 - morphT);

  if (!particle.persistsAsDigital) {
    const transientSpark =
      particle.spriteTier === 3
        ? 0
        : Math.sin(morphT * Math.PI) * 0.42 * (1 - smoothstep(0.75, 1, p));
    return { petalAlpha, glyphAlpha: transientSpark };
  }

  const glyphAlpha = (0.34 + 0.42 * particle.depth) * morphT;
  return { petalAlpha, glyphAlpha };
}

/**
 * Draws a single botanical cherry blossom (sakura) petal path centered at (0, 0)
 * with tapered obovate base at (0, +r) and signature cleft V-notch at (0, -r).
 */
function traceSakuraPetalPath(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.beginPath();
  ctx.moveTo(0, r * 0.96);
  ctx.bezierCurveTo(
    -r * 0.68,
    r * 0.52,
    -r * 0.82,
    -r * 0.38,
    -r * 0.24,
    -r * 0.94
  );
  ctx.lineTo(0, -r * 0.68);
  ctx.lineTo(r * 0.24, -r * 0.94);
  ctx.bezierCurveTo(
    r * 0.82,
    -r * 0.38,
    r * 0.68,
    r * 0.52,
    0,
    r * 0.96
  );
  ctx.closePath();
}

/**
 * Pre-renders 4 depth-of-field sakura petal sprites once per mount.
 */
export function buildSakuraSprites(): readonly HTMLCanvasElement[] {
  const tiers: readonly { size: number; radius: number; blurPx: number; alpha: number }[] = [
    { size: 64, radius: 20, blurPx: 2.8, alpha: 0.74 }, // Tier 0: Far background DOF
    { size: 64, radius: 21, blurPx: 0, alpha: 0.95 },   // Tier 1: Mid-plane crisp focus
    { size: 72, radius: 22, blurPx: 2.0, alpha: 0.8 },  // Tier 2: Near foreground soft DOF
    { size: 96, radius: 27, blurPx: 4.6, alpha: 0.72 }, // Tier 3: Large foreground bokeh
  ];

  return tiers.map(({ size, radius, blurPx, alpha }) => {
    const half = size / 2;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;

    ctx.save();
    if (blurPx > 0 && 'filter' in ctx) {
      ctx.filter = `blur(${blurPx}px)`;
    }
    ctx.globalAlpha = alpha;
    ctx.translate(half, half);

    const grad = ctx.createLinearGradient(0, radius, 0, -radius);
    grad.addColorStop(0, '#FFF1F7');
    grad.addColorStop(0.45, '#F6B4D2');
    grad.addColorStop(1, '#E57FB0');

    traceSakuraPetalPath(ctx, radius);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 240, 247, 0.42)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, radius * 0.78);
    ctx.quadraticCurveTo(radius * 0.05, 0, 0, -radius * 0.52);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = 0.75;
    ctx.stroke();

    ctx.restore();
    return canvas;
  });
}

export interface ParallaxOffset {
  readonly x: number;
  readonly y: number;
}

/**
 * Advances all particles by `dtSec` under the procedural wind simulation and
 * renders background (`depth < 0.76`) and foreground (`depth >= 0.76`) planes.
 */
export function stepAndRenderAtmosphere(params: {
  readonly particles: SakuraParticle[];
  readonly sprites: readonly HTMLCanvasElement[];
  readonly bgCtx: CanvasRenderingContext2D | null;
  readonly fgCtx: CanvasRenderingContext2D | null;
  readonly width: number;
  readonly height: number;
  readonly timeSec: number;
  readonly dtSec: number;
  readonly scrollProgress: number;
  readonly isMobile: boolean;
  readonly parallax?: ParallaxOffset;
}): void {
  const {
    particles,
    sprites,
    bgCtx,
    fgCtx,
    width,
    height,
    timeSec,
    dtSec,
    scrollProgress,
    isMobile,
    parallax,
  } = params;

  if (width <= 0 || height <= 0) return;

  bgCtx?.clearRect(0, 0, width, height);
  fgCtx?.clearRect(0, 0, width, height);

  const wind = evaluateWindField(timeSec, scrollProgress);
  const dt = Math.min(0.05, Math.max(0.001, dtSec));
  const px = parallax?.x ?? 0;
  const py = parallax?.y ?? 0;

  let lastBgFont = '';
  let lastFgFont = '';

  for (let i = 0; i < particles.length; i += 1) {
    const pt = particles[i];
    if (!pt) continue;

    const margin = pt.spriteTier === 3 ? 68 : 42;

    // Advance 3D orientation & flutter
    pt.pitch += pt.pitchSpeed * dt;
    pt.flutterPhase += pt.flutterFreq * dt;
    const flatFactor = Math.abs(Math.cos(pt.pitch));
    pt.yaw += (pt.yawSpeed + wind.gust * 0.9) * dt;

    const nx = clamp01(pt.x / width);
    const ny = clamp01(pt.y / height);
    const localWind = sampleLocalWind(wind, nx, ny, pt.depth);

    const swayVx =
      Math.cos(pt.flutterPhase) * pt.swayAmpPx * (0.45 + 0.55 * flatFactor);
    const gravityVy = pt.fallSpeedPxPerSec * (1.18 - 0.36 * flatFactor);

    pt.x += (localWind.vx + swayVx) * dt;
    pt.y += (gravityVy + localWind.vy) * dt;

    // Seamless non-repeating wrap; keep Tier 3 large bokeh petals biased toward outer flanks
    if (pt.y > height + margin) {
      pt.y = -margin;
      if (pt.spriteTier === 3) {
        const flank = ((i + Math.floor(timeSec)) & 1) === 0 ? 0.14 : 0.86;
        pt.x = width * flank + Math.sin(timeSec * 1.7 + i) * width * 0.1;
      } else {
        pt.x = ((pt.x + width * 0.37) % (width + margin * 2)) - margin;
      }
    } else if (pt.y < -margin * 1.5) {
      pt.y = height + margin * 0.5;
    }

    if (pt.x > width + margin) {
      pt.x = -margin;
    } else if (pt.x < -margin) {
      pt.x = width + margin;
    }

    const { petalAlpha, glyphAlpha } = computeParticleMorphWeights(
      pt,
      scrollProgress
    );
    if (petalAlpha <= 0.008 && glyphAlpha <= 0.008) {
      continue;
    }

    const isFg = pt.depth >= 0.76;
    const targetCtx = isFg ? fgCtx ?? bgCtx : bgCtx;
    if (!targetCtx) continue;

    // Subtle depth-scaled pointer parallax offset (far bg ~3-6px, near fg ~10-15px)
    const depthParallaxScale = isFg ? 0.65 + pt.depth * 0.6 : pt.depth * 0.55;
    const drawX = pt.x + px * depthParallaxScale;
    const drawY = pt.y + py * depthParallaxScale;

    let readingZoneScale = 1;
    if (!isMobile && scrollProgress > 0.62 && drawX < width * 0.46) {
      readingZoneScale = 1 - 0.68 * smoothstep(0.62, 0.9, scrollProgress);
    }
    // Gently soften large foreground bokeh if drifting across the central lily heart
    if (pt.spriteTier === 3 && scrollProgress < 0.4) {
      const distCenter = Math.hypot(
        (drawX - width * 0.5) / (width * 0.22),
        (drawY - height * 0.46) / (height * 0.26)
      );
      if (distCenter < 1) {
        readingZoneScale *= 0.45 + 0.55 * distCenter;
      }
    }

    if (petalAlpha > 0.008) {
      const sprite = sprites[pt.spriteTier] ?? sprites[1];
      if (sprite) {
        const scaleY = 0.24 + 0.76 * flatFactor;
        const drawSize = pt.baseSizePx * 1.58;
        const angle = pt.yaw + Math.sin(pt.flutterPhase) * 0.28;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        targetCtx.globalAlpha = petalAlpha * readingZoneScale;
        targetCtx.save();
        targetCtx.transform(cos, sin, -sin * scaleY, cos * scaleY, drawX, drawY);
        targetCtx.drawImage(
          sprite,
          -drawSize * 0.5,
          -drawSize * 0.5,
          drawSize,
          drawSize
        );
        targetCtx.restore();
      }
    }

    if (glyphAlpha > 0.008) {
      const slowStep = Math.floor(timeSec * 0.42 + pt.glyphCyclePhase);
      const glyph =
        DIGITAL_PARTICLE_GLYPHS[
          (pt.glyphIndex + slowStep) % DIGITAL_PARTICLE_GLYPHS.length
        ] ?? '*';
      const fontPx = Math.round(10 + pt.depth * (isMobile ? 4 : 6));
      const fontSpec = `500 ${fontPx}px "JetBrains Mono", ui-monospace, monospace`;

      if (isFg) {
        if (fontSpec !== lastFgFont) {
          targetCtx.font = fontSpec;
          targetCtx.textAlign = 'center';
          targetCtx.textBaseline = 'middle';
          lastFgFont = fontSpec;
        }
      } else if (fontSpec !== lastBgFont) {
        targetCtx.font = fontSpec;
        targetCtx.textAlign = 'center';
        targetCtx.textBaseline = 'middle';
        lastBgFont = fontSpec;
      }

      targetCtx.globalAlpha = glyphAlpha * readingZoneScale;
      targetCtx.fillStyle = pt.tintColor;
      targetCtx.fillText(glyph, drawX, drawY);
    }
  }
  if (bgCtx) bgCtx.globalAlpha = 1;
  if (fgCtx) fgCtx.globalAlpha = 1;
}
