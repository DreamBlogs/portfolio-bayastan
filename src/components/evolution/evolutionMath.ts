/**
 * Pure, deterministic scroll kinematics for the lily evolution experience.
 * Zero React / DOM dependencies so it can be unit-tested in Node.
 *
 * Supports N >= 2 lily stages: the transformation window is split into N-1
 * consecutive segments, each revealing stage k on top of stage k-1.
 */

export type EvolutionLayout = 'desktop' | 'mobile';

export const TIMELINE = {
  wordmark: [0.03, 0.36],
  scrollCue: [0.0, 0.16],
  transform: [0.1, 0.86],
  glide: [0.2, 0.88],
  projects: [0.58, 0.96],
  mobileDim: [0.6, 0.95],
} as const;

export const LAYOUT_BREAKPOINT_PX = 960;

export interface ElementState {
  readonly opacity: number;
  readonly transform: string;
}

export interface StageLayerState {
  readonly opacity: number;
  /** Local transition progress for this layer in [0, 1]. */
  readonly t: number;
  readonly revealInner: number;
  readonly revealOuter: number;
  readonly maskImage: string;
}

export interface EvolutionFrame {
  readonly progress: number;
  readonly wordmark: ElementState;
  readonly scrollCue: ElementState;
  readonly lily: ElementState;
  readonly projects: ElementState;
  readonly layers: readonly StageLayerState[];
  /** Index of the stage that is currently most visible. */
  readonly activeStageIndex: number;
}

export const clamp = (v: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const remap = (p: number, start: number, end: number): number =>
  end <= start ? (p >= end ? 1 : 0) : clamp((p - start) / (end - start));

export const easeInOutCubic = (t: number): number => {
  const c = clamp(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - clamp(t), 3);

const r3 = (n: number): number => {
  const v = Math.round(n * 1000) / 1000;
  return Object.is(v, -0) ? 0 : v;
};

const MASK_INNER_START = -22;
const MASK_INNER_END = 104;
const MASK_FEATHER = 22;

export function buildRevealMask(inner: number, outer: number): string {
  const mid = (inner + outer) / 2;
  return `radial-gradient(ellipse 35% 60% at 50% 48%, #000 ${r3(inner)}%, rgba(0,0,0,0.58) ${r3(mid)}%, transparent ${r3(outer)}%)`;
}

/** Computes the incoming-layer state for a single transition with local progress t. */
export function computeStageLayer(t: number): StageLayerState {
  const local = clamp(t);
  const e = easeInOutCubic(local);
  const inner = lerp(MASK_INNER_START, MASK_INNER_END, e);
  const outer = inner + MASK_FEATHER;
  const opacity = local <= 0 ? 0 : clamp(easeOutCubic(local * 1.85));
  return {
    opacity: r3(opacity),
    t: r3(local),
    revealInner: r3(inner),
    revealOuter: r3(outer),
    maskImage: local >= 1 ? 'none' : buildRevealMask(inner, outer),
  };
}

export function computeEvolutionFrame(
  rawProgress: number,
  stageCount: number,
  layout: EvolutionLayout = 'desktop'
): EvolutionFrame {
  const p = clamp(Number.isFinite(rawProgress) ? rawProgress : 0);
  const count = Math.max(1, Math.floor(stageCount));

  // Wordmark
  const tw = easeInOutCubic(remap(p, TIMELINE.wordmark[0], TIMELINE.wordmark[1]));
  const wordmark: ElementState = {
    opacity: r3(1 - tw),
    transform: `translate3d(0, ${r3(lerp(0, -18, tw))}px, 0) scale(${r3(lerp(1, 0.965, tw))})`,
  };

  // Scroll cue
  const tc = easeOutCubic(remap(p, TIMELINE.scrollCue[0], TIMELINE.scrollCue[1]));
  const scrollCue: ElementState = {
    opacity: r3(1 - tc),
    transform: `translate3d(0, ${r3(lerp(0, 10, tc))}px, 0)`,
  };

  // Stage layers (layer 0 is the base and always fully present)
  const segments = Math.max(1, count - 1);
  const [ts, te] = TIMELINE.transform;
  const segLen = (te - ts) / segments;
  const layers: StageLayerState[] = [];
  let activeStageIndex = 0;
  for (let k = 0; k < count; k += 1) {
    if (k === 0) {
      layers.push({
        opacity: 1,
        t: 1,
        revealInner: MASK_INNER_END,
        revealOuter: MASK_INNER_END + MASK_FEATHER,
        maskImage: 'none',
      });
      continue;
    }
    const segStart = ts + segLen * (k - 1);
    const local = remap(p, segStart, segStart + segLen);
    layers.push(computeStageLayer(local));
    if (local >= 0.5) activeStageIndex = k;
  }

  // Lily spatial choreography
  const tg = easeInOutCubic(remap(p, TIMELINE.glide[0], TIMELINE.glide[1]));
  let lily: ElementState;
  if (layout === 'desktop') {
    lily = {
      opacity: 1,
      transform: `translate3d(${r3(lerp(0, 22, tg))}vw, 0, 0) scale(${r3(lerp(1, 0.92, tg))})`,
    };
  } else {
    const td = easeInOutCubic(remap(p, TIMELINE.mobileDim[0], TIMELINE.mobileDim[1]));
    lily = {
      opacity: r3(lerp(1, 0.9, td)),
      transform: `translate3d(0, ${r3(lerp(0, -17, tg))}svh, 0) scale(${r3(lerp(1, 0.86, tg))})`,
    };
  }

  // Projects column entrance
  const tp = easeOutCubic(remap(p, TIMELINE.projects[0], TIMELINE.projects[1]));
  const projects: ElementState = {
    opacity: r3(tp),
    transform: `translate3d(0, ${r3(lerp(24, 0, tp))}px, 0)`,
  };

  return { progress: p, wordmark, scrollCue, lily, projects, layers, activeStageIndex };
}
