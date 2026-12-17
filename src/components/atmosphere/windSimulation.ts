/**
 * Pure procedural wind simulation using incommensurate harmonic ratios
 * (1, golden ratio phi, sqrt(2), sqrt(3)) so horizontal drift, vertical eddies,
 * and occasional gusts never exhibit a repetitive loop.
 *
 * Zero React or DOM dependencies for deterministic unit testing.
 */

const PHI = 1.61803398875;
const SQRT2 = 1.41421356237;
const SQRT3 = 1.73205080757;

export interface WindFieldSnapshot {
  readonly timeSec: number;
  /** Normalized scroll digital progress in [0, 1]. */
  readonly digitalIntensity: number;
  /** Smooth occasional gust envelope in [0, 1]. */
  readonly gust: number;
  /** Base horizontal wind velocity in px/sec at depth = 1. */
  readonly baseHorizontalPxPerSec: number;
  /** Base vertical drift modifier in px/sec at depth = 1. */
  readonly verticalLiftPxPerSec: number;
  /** Overall wind intensity multiplier (>= 1). */
  readonly intensityScale: number;
}

export interface LocalWindVector {
  readonly vx: number;
  readonly vy: number;
  readonly turbulence: number;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/**
 * Computes the global wind field at `timeSec` modulated by `scrollProgress` in [0, 1].
 * Scrolling smoothly increases wind energy and horizontal sweep.
 */
export function evaluateWindField(
  timeSec: number,
  scrollProgress: number
): WindFieldSnapshot {
  const digital = clamp01(scrollProgress);

  // Smooth non-repeating breeze harmonics
  const h1 = Math.sin(timeSec * 0.31 + 0.4);
  const h2 = Math.sin(timeSec * 0.31 * PHI + 1.7) * 0.6;
  const h3 = Math.sin(timeSec * 0.19 * SQRT2 + 2.9) * 0.35;
  const ambientWave = (h1 + h2 + h3) / 1.95; // [-1, 1]

  // Occasional smooth wind gusts: stays near 0 most of the time, swells organically
  const gRaw =
    Math.sin(timeSec * 0.22 + 0.65) * Math.sin(timeSec * 0.22 * PHI + 1.85);
  const gust = gRaw > 0 ? Math.pow(gRaw, 2.6) : 0;

  // Scrolling from spring -> digital smoothly intensifies wind (1.0x -> 1.85x)
  const intensityScale = 1 + digital * 0.85;

  // Gentle prevailing rightward spring breeze + ambient wave + occasional gust surge
  const baseHorizontalPxPerSec =
    (22 + ambientWave * 16 + gust * 68 + digital * 18) * intensityScale;

  // Subtle upward lift during strong gusts so petals buoy naturally in air currents
  const verticalLiftPxPerSec =
    (Math.sin(timeSec * 0.27 * SQRT3 + 1.1) * 7 - gust * 16) *
    (1 + digital * 0.3);

  return {
    timeSec,
    digitalIntensity: digital,
    gust,
    baseHorizontalPxPerSec,
    verticalLiftPxPerSec,
    intensityScale,
  };
}

/**
 * Samples local air current velocity (px/sec) at normalized viewport coordinates
 * (nx, ny in [0, 1]) for a particle at `depth` in [0.25, 1.0].
 */
export function sampleLocalWind(
  field: WindFieldSnapshot,
  nx: number,
  ny: number,
  depth: number
): LocalWindVector {
  const t = field.timeSec;
  const depthFactor = 0.38 + 0.62 * clamp01(depth);

  // Spatial swirl eddies travelling diagonally across the viewport
  const eddyA = Math.sin(nx * 3.1 + ny * 2.2 - t * 0.55);
  const eddyB = Math.cos(nx * 2.3 * PHI - ny * 2.9 + t * 0.37 * SQRT2);
  const turbulence = (eddyA * 0.6 + eddyB * 0.4) * field.intensityScale;

  const vx = (field.baseHorizontalPxPerSec + eddyA * 14 * field.intensityScale) * depthFactor;
  const vy = (field.verticalLiftPxPerSec + eddyB * 9 * field.intensityScale) * depthFactor;

  return { vx, vy, turbulence };
}
