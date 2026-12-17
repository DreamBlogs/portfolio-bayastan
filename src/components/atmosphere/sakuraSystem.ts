/**
 * Sakura petal -> floating digital ASCII particle system.
 *
 * Pre-renders 3 depth-of-field tiers of authentic bilobed (V-notched) cherry
 * blossom petal sprites onto tiny offscreen canvases once at startup, then
 * drives 3D aerodynamic flutter and scroll-coupled petal-to-ASCII glyph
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

export interface SakuraParticle {
  x: number;
  y: number;
  /** Depth plane in [0.26, 1.0]: < 0.76 background layer, >= 0.76 foreground layer. */
  readonly depth: number;
  /** 0 = far blurred DOF, 1 = sharp mid-focus, 2 = near soft foreground DOF. */
  readonly spriteTier: 0 | 1 | 2;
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
  /** True (~44%) if particle remains as a sparse floating digital glyph in Scene 3. */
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

export function getAdaptiveParticleCount(isMobile: boolean): number {
  return isMobile ? 24 : 42;
}

export function createSakuraParticles(
  config: SakuraFieldConfig,
  seed = 0x5a4b5241
): SakuraParticle[] {
  const rng = createSeededRng(seed);
  const count = getAdaptiveParticleCount(config.isMobile);
  const particles: SakuraParticle[] = [];

  for (let i = 0; i < count; i += 1) {
    // Stratify depth so ~74% live in background plane and ~26% in gentle foreground plane
    const stratified = (i + rng() * 0.85) / count;
    const depth = 0.26 + stratified * 0.74;
    const spriteTier: 0 | 1 | 2 =
      depth < 0.48 ? 0 : depth < 0.78 ? 1 : 2;

    const baseSizePx = (config.isMobile ? 9.5 : 11) + depth * (config.isMobile ? 9.5 : 13);
    const fallSpeedPxPerSec = (24 + rng() * 18) * (0.48 + 0.65 * depth);

    particles.push({
      x: rng() * Math.max(320, config.width),
      y: rng() * Math.max(480, config.height),
      depth,
      spriteTier,
      baseSizePx,
      fallSpeedPxPerSec,
      yaw: rng() * Math.PI * 2,
      yawSpeed: (rng() - 0.5) * 1.35,
      pitch: rng() * Math.PI * 2,
      pitchSpeed: 0.9 + rng() * 1.45,
      flutterPhase: rng() * Math.PI * 2,
      flutterFreq: 1.3 + rng() * 1.4,
      swayAmpPx: 14 + rng() * 20,
      morphThreshold: 0.14 + rng() * 0.64,
      // Sparse digital presence in Scene 3 (~43% survive)
      persistsAsDigital: i % 7 === 0 || i % 3 === 1,
      glyphIndex: Math.floor(rng() * DIGITAL_PARTICLE_GLYPHS.length),
      glyphCyclePhase: rng() * 20,
      tintColor:
        DIGITAL_TINTS[i % DIGITAL_TINTS.length] ?? '#F2A0C5',
    });
  }

  return particles;
}

/**
 * Pure per-particle morph weights at a given scroll progress in [0, 1].
 * Exported for unit testing.
 */
export function computeParticleMorphWeights(
  particle: Pick<SakuraParticle, 'morphThreshold' | 'persistsAsDigital' | 'depth'>,
  scrollProgress: number
): { readonly petalAlpha: number; readonly glyphAlpha: number } {
  const p = clamp01(scrollProgress);
  const halfWindow = 0.14;
  const morphT = smoothstep(
    particle.morphThreshold - halfWindow,
    particle.morphThreshold + halfWindow,
    p
  );

  // Depth-based base translucency (far background petals softer, foreground bokeh gentle)
  const depthAlpha =
    particle.depth < 0.48
      ? 0.38 + particle.depth * 0.4
      : particle.depth > 0.8
        ? 0.56
        : 0.78;

  const petalAlpha = depthAlpha * (1 - morphT);

  if (!particle.persistsAsDigital) {
    // Brief subtle digital spark during dissolution, then fades to 0 for sparse Scene 3
    const transientSpark = Math.sin(morphT * Math.PI) * 0.45 * (1 - smoothstep(0.75, 1, p));
    return { petalAlpha, glyphAlpha: transientSpark };
  }

  const glyphAlpha = (0.36 + 0.42 * particle.depth) * morphT;
  return { petalAlpha, glyphAlpha };
}

/**
 * Draws a single botanical cherry blossom (sakura) petal path centered at (0, 0)
 * with tapered obovate base at (0, +r) and signature cleft V-notch at (0, -r).
 */
function traceSakuraPetalPath(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.beginPath();
  // Base attachment point
  ctx.moveTo(0, r * 0.96);
  // Left curved blade swelling outward toward upper-left lobe
  ctx.bezierCurveTo(
    -r * 0.68,
    r * 0.52,
    -r * 0.82,
    -r * 0.38,
    -r * 0.24,
    -r * 0.94
  );
  // Characteristic sakura cleft V-notch at apex
  ctx.lineTo(0, -r * 0.68);
  ctx.lineTo(r * 0.24, -r * 0.94);
  // Right curved blade mirroring back to base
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
 * Pre-renders 3 depth-of-field sakura petal sprites once per mount.
 */
export function buildSakuraSprites(): readonly HTMLCanvasElement[] {
  const tiers: readonly { blurPx: number; alpha: number }[] = [
    { blurPx: 2.4, alpha: 0.78 }, // Tier 0: Far background DOF
    { blurPx: 0, alpha: 0.95 },   // Tier 1: Mid-plane crisp focus
    { blurPx: 1.8, alpha: 0.82 }, // Tier 2: Near foreground soft bokeh
  ];

  const size = 64;
  const half = size / 2;
  const radius = 21;

  return tiers.map(({ blurPx, alpha }) => {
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

    // Delicate sakura blush gradient from pale base to rosy cleft tip
    const grad = ctx.createLinearGradient(0, radius, 0, -radius);
    grad.addColorStop(0, '#FFF1F7');
    grad.addColorStop(0.45, '#F6B4D2');
    grad.addColorStop(1, '#E57FB0');

    traceSakuraPetalPath(ctx, radius);
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle translucent central botanical vein & rim highlight
    ctx.strokeStyle = 'rgba(255, 240, 247, 0.45)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, radius * 0.78);
    ctx.quadraticCurveTo(radius * 0.05, 0, 0, -radius * 0.52);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 0.75;
    ctx.stroke();

    ctx.restore();
    return canvas;
  });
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
  } = params;

  if (width <= 0 || height <= 0) return;

  bgCtx?.clearRect(0, 0, width, height);
  fgCtx?.clearRect(0, 0, width, height);

  const wind = evaluateWindField(timeSec, scrollProgress);
  const dt = Math.min(0.05, Math.max(0.001, dtSec));
  const margin = 42;

  for (let i = 0; i < particles.length; i += 1) {
    const pt = particles[i];
    if (!pt) continue;

    // Advance 3D orientation & flutter
    pt.pitch += pt.pitchSpeed * dt;
    pt.flutterPhase += pt.flutterFreq * dt;
    const flatFactor = Math.abs(Math.cos(pt.pitch)); // 1 when flat to air, 0 when edge-on
    pt.yaw += (pt.yawSpeed + wind.gust * 0.9) * dt;

    // Sample spatial wind current
    const nx = clamp01(pt.x / width);
    const ny = clamp01(pt.y / height);
    const localWind = sampleLocalWind(wind, nx, ny, pt.depth);

    // Aerodynamic falling-leaf coupling: flat petals catch lateral sway and fall slower
    const swayVx = Math.cos(pt.flutterPhase) * pt.swayAmpPx * (0.45 + 0.55 * flatFactor);
    const gravityVy = pt.fallSpeedPxPerSec * (1.18 - 0.36 * flatFactor);

    pt.x += (localWind.vx + swayVx) * dt;
    pt.y += (gravityVy + localWind.vy) * dt;

    // Seamless toroidal wrapping with organic entry offset so patterns never repeat
    if (pt.y > height + margin) {
      pt.y = -margin;
      pt.x = ((pt.x + width * 0.37) % (width + margin * 2)) - margin;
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

    const targetCtx = pt.depth >= 0.76 ? fgCtx ?? bgCtx : bgCtx;
    if (!targetCtx) continue;

    // Attenuate floating glyphs over the left-hand Selected Work column on desktop in Scene 3
    let readingZoneScale = 1;
    if (!isMobile && scrollProgress > 0.62 && pt.x < width * 0.46) {
      readingZoneScale = 1 - 0.68 * smoothstep(0.62, 0.9, scrollProgress);
    }

    // 1. Draw sakura petal sprite with 3D pitch foreshortening
    if (petalAlpha > 0.008) {
      const sprite = sprites[pt.spriteTier] ?? sprites[1];
      if (sprite) {
        const scaleY = 0.24 + 0.76 * flatFactor;
        const drawSize = pt.baseSizePx * 1.55;
        targetCtx.save();
        targetCtx.globalAlpha = petalAlpha * readingZoneScale;
        targetCtx.translate(pt.x, pt.y);
        targetCtx.rotate(pt.yaw + Math.sin(pt.flutterPhase) * 0.28);
        targetCtx.scale(1, scaleY);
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

    // 2. Draw floating digital ASCII glyph along the exact same wind trajectory
    if (glyphAlpha > 0.008) {
      // Calm occasional character step (~every 2.4s), never frantic random noise
      const slowStep = Math.floor(timeSec * 0.42 + pt.glyphCyclePhase);
      const glyph =
        DIGITAL_PARTICLE_GLYPHS[
          (pt.glyphIndex + slowStep) % DIGITAL_PARTICLE_GLYPHS.length
        ] ?? '*';
      const fontPx = Math.round(10 + pt.depth * (isMobile ? 4 : 6));

      targetCtx.save();
      targetCtx.globalAlpha = glyphAlpha * readingZoneScale;
      targetCtx.font = `500 ${fontPx}px "JetBrains Mono", ui-monospace, monospace`;
      targetCtx.fillStyle = pt.tintColor;
      targetCtx.textAlign = 'center';
      targetCtx.textBaseline = 'middle';
      targetCtx.fillText(glyph, pt.x, pt.y);
      targetCtx.restore();
    }
  }
}
