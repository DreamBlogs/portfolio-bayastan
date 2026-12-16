import type { ScrollQuote } from '../../types/portfolio.ts';

export const LILY_VIEWBOX = {
  width: 400,
  height: 480,
} as const;

export const LILY_PIVOT = {
  x: 200,
  y: 330,
} as const;

export const LILY_LAYER_IDS = [
  'g-reticle',
  'g-back-tepal',
  'g-outer-left',
  'g-outer-right',
  'g-mid-left',
  'g-mid-right',
  'g-stamens',
  'g-front-petal',
  'g-stem-calyx',
] as const;

export type LilyLayerId = (typeof LILY_LAYER_IDS)[number];

export interface LayerTransformState {
  readonly translateX: number;
  readonly translateY: number;
  readonly rotateDeg: number;
  readonly scaleX: number;
  readonly scaleY: number;
  readonly opacity: number;
  readonly transform: string;
}

export type LilyFrame = Readonly<Record<LilyLayerId, LayerTransformState>>;

export interface QuoteEnvelopeState {
  readonly opacity: number;
  readonly translateY: number;
  readonly visible: boolean;
  readonly transform: string;
}

export const clamp = (value: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, value));

export const lerp = (from: number, to: number, t: number): number =>
  from + (to - from) * t;

export const remap = (progress: number, start: number, end: number): number => {
  if (end <= start) {
    return progress >= end ? 1 : 0;
  }
  return clamp((progress - start) / (end - start), 0, 1);
};

export const easeInOutCubic = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

export const easeOutCubic = (t: number): number => {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
};

const round4 = (n: number): number => {
  const rounded = Math.round(n * 10000) / 10000;
  return Object.is(rounded, -0) ? 0 : rounded;
};

export function formatPivotTransform(
  translateX: number,
  translateY: number,
  rotateDeg: number,
  scaleX: number,
  scaleY: number,
  pivotX = LILY_PIVOT.x,
  pivotY = LILY_PIVOT.y
): string {
  const px = round4(pivotX + translateX);
  const py = round4(pivotY + translateY);
  const r = round4(rotateDeg);
  const sx = round4(scaleX);
  const sy = round4(scaleY);
  return `translate3d(${px}px, ${py}px, 0) rotate(${r}deg) scale(${sx}, ${sy}) translate3d(${-pivotX}px, ${-pivotY}px, 0)`;
}

function buildLayerState(
  translateX: number,
  translateY: number,
  rotateDeg: number,
  scaleX: number,
  scaleY: number,
  opacity: number
): LayerTransformState {
  const tx = round4(translateX);
  const ty = round4(translateY);
  const rot = round4(rotateDeg);
  const sx = round4(scaleX);
  const sy = round4(scaleY);
  const op = round4(clamp(opacity, 0, 1));
  return {
    translateX: tx,
    translateY: ty,
    rotateDeg: rot,
    scaleX: sx,
    scaleY: sy,
    opacity: op,
    transform: formatPivotTransform(tx, ty, rot, sx, sy),
  };
}

/**
 * Pure deterministic kinematics mapping normalized scroll progress p in [0, 1]
 * to all 9 back-to-front botanical SVG layers.
 */
export function computeLilyFrame(rawProgress: number): LilyFrame {
  const p = clamp(rawProgress, 0, 1);

  // 1. Reticle: subtle ASCII/polar calibration frame brightens gently as bloom opens
  const tReticle = easeInOutCubic(remap(p, 0.0, 1.0));
  const reticle = buildLayerState(0, 0, 0, 1, 1, lerp(0.25, 0.55, tReticle));

  // 2. Back central tepal: rises behind the core and widens into 12 o'clock crown petal
  const tBack = easeInOutCubic(remap(p, 0.1, 0.75));
  const backTepal = buildLayerState(
    0,
    lerp(14, -10, tBack),
    0,
    lerp(0.72, 1.02, tBack),
    lerp(0.94, 1.04, tBack),
    1
  );

  // 3 & 4. Outer left & right sepals: first to peel away from the closed bud
  const tOuter = easeInOutCubic(remap(p, 0.04, 0.68));
  const outerAngle = lerp(0, 48, tOuter);
  const outerScaleX = lerp(0.82, 1.0, tOuter);
  const outerLeft = buildLayerState(0, 0, -outerAngle, outerScaleX, 1, 1);
  const outerRight = buildLayerState(0, 0, outerAngle, outerScaleX, 1, 1);

  // 5 & 6. Mid left & right inner petals: second wave unfurling to reveal stippled throat
  const tMid = easeInOutCubic(remap(p, 0.18, 0.84));
  const midAngle = lerp(0, 26, tMid);
  const midScaleX = lerp(0.86, 1.0, tMid);
  const midLeft = buildLayerState(0, 0, -midAngle, midScaleX, 1, 1);
  const midRight = buildLayerState(0, 0, midAngle, midScaleX, 1, 1);

  // 7. Stamens & central 3-lobed pistil: emerge upward and fan outward from throat
  const tStamens = easeOutCubic(remap(p, 0.42, 0.96));
  const tStamensOpacity = easeInOutCubic(remap(p, 0.38, 0.72));
  const stamens = buildLayerState(
    0,
    lerp(8, 0, tStamens),
    0,
    lerp(0.38, 1.0, tStamens),
    lerp(0.35, 1.0, tStamens),
    tStamensOpacity
  );

  // 8. Foreground lower petal lip: curls forward/downward via 2.5D foreshortening
  const tFront = easeInOutCubic(remap(p, 0.26, 0.92));
  const frontPetal = buildLayerState(
    0,
    lerp(0, 10, tFront),
    0,
    lerp(0.84, 1.1, tFront),
    lerp(1.0, 0.5, tFront),
    1
  );

  // 9. Stem & calyx cup: anchors all tepal bases cleanly at (200, 330)
  const tStem = easeInOutCubic(remap(p, 0.0, 1.0));
  const stemCalyx = buildLayerState(0, lerp(0, 2, tStem), 0, 1, 1, 1);

  return {
    'g-reticle': reticle,
    'g-back-tepal': backTepal,
    'g-outer-left': outerLeft,
    'g-outer-right': outerRight,
    'g-mid-left': midLeft,
    'g-mid-right': midRight,
    'g-stamens': stamens,
    'g-front-petal': frontPetal,
    'g-stem-calyx': stemCalyx,
  };
}

/**
 * Trapezoidal visibility envelope for scroll-synchronized flanking quotes.
 */
export function computeQuoteEnvelope(
  rawProgress: number,
  quote: Pick<ScrollQuote, 'start' | 'end' | 'holdAtEnd'>,
  fadeMargin = 0.08
): QuoteEnvelopeState {
  const p = clamp(rawProgress, 0, 1);
  const span = Math.max(0.01, quote.end - quote.start);
  const m = Math.min(fadeMargin, span * 0.45);

  if (p < quote.start || (!quote.holdAtEnd && p > quote.end)) {
    return {
      opacity: 0,
      translateY: p < quote.start ? 8 : -8,
      visible: false,
      transform: `translate3d(0, ${p < quote.start ? 8 : -8}px, 0)`,
    };
  }

  // Fade-in ramp
  if (p < quote.start + m) {
    const t = easeOutCubic(remap(p, quote.start, quote.start + m));
    const op = round4(t);
    const ty = round4(lerp(8, 0, t));
    return {
      opacity: op,
      translateY: ty,
      visible: op > 0.005,
      transform: `translate3d(0, ${ty}px, 0)`,
    };
  }

  // Fade-out ramp (skipped when holdAtEnd is true)
  if (!quote.holdAtEnd && p > quote.end - m) {
    const t = easeInOutCubic(remap(p, quote.end - m, quote.end));
    const op = round4(1 - t);
    const ty = round4(lerp(0, -8, t));
    return {
      opacity: op,
      translateY: ty,
      visible: op > 0.005,
      transform: `translate3d(0, ${ty}px, 0)`,
    };
  }

  // Plateau
  return {
    opacity: 1,
    translateY: 0,
    visible: true,
    transform: 'translate3d(0, 0px, 0)',
  };
}
