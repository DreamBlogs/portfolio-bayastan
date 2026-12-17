/**
 * Pure, deterministic scroll kinematics for "BAYASTAN — Spring to Digital".
 * Zero React / DOM dependencies so it can be unit-tested in Node.
 *
 * Supports N >= 2 lily stages: the transformation window is split into N-1
 * consecutive segments, driving both the retreating natural photo mask and the
 * advancing living ASCII wavefront (plus future stages such as 'frost').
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

export interface PhotoRetreatState {
  readonly opacity: number;
  readonly maskImage: string;
  readonly holeInnerPct: number;
  readonly holeOuterPct: number;
}

export interface StageTransitionState {
  /** Local transition progress in [0, 1] for this stage segment. */
  readonly t: number;
  readonly opacity: number;
}

export interface EvolutionFrame {
  readonly progress: number;
  /** Progress of the primary photo -> ASCII conversion in [0, 1]. */
  readonly asciiMorph: number;
  /** Normalized atmospheric digital wind & particle morph intensity in [0, 1]. */
  readonly digitalAtmosphere: number;
  readonly wordmark: ElementState;
  readonly scrollCue: ElementState;
  readonly lily: ElementState;
  /** Subtle localized atmospheric halo behind the lily adapting across scroll. */
  readonly halo: ElementState;
  readonly photo: PhotoRetreatState;
  readonly projects: ElementState;
  readonly stages: readonly StageTransitionState[];
  /** Index of the stage that is currently dominant. */
  readonly activeStageIndex: number;
}

export const clamp = (v: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

export const remap = (p: number, start: number, end: number): number =>
  end <= start ? (p >= end ? 1 : 0) : clamp((p - start) / (end - start));

export const easeInOutCubic = (t: number): number => {
  const c = clamp(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

export const easeOutCubic = (t: number): number =>
  1 - Math.pow(1 - clamp(t), 3);

const r3 = (n: number): number => {
  const v = Math.round(n * 1000) / 1000;
  return Object.is(v, -0) ? 0 : v;
};

/**
 * Inverse radial mask retreating the natural lily photograph outward from the
 * core (50%, 47%) slightly behind the advancing ASCII crystallization wavefront,
 * so converted core characters float cleanly over pure #000000 without gaps.
 */
export function computePhotoRetreatState(morphProgress: number): PhotoRetreatState {
  const m = clamp(morphProgress);
  if (m <= 0.001) {
    return {
      opacity: 1,
      maskImage: 'none',
      holeInnerPct: -28,
      holeOuterPct: -4,
    };
  }
  if (m >= 0.999) {
    return {
      opacity: 0,
      maskImage: 'none',
      holeInnerPct: 102,
      holeOuterPct: 126,
    };
  }

  const inner = lerp(-28, 98, m);
  const outer = inner + 24;
  const mid = (inner + outer) * 0.5;
  // Smooth terminal fade over the final 18% ensures zero residual outer fringe
  const opacity = r3(1 - easeInOutCubic(remap(m, 0.82, 1.0)));
  const maskImage = `radial-gradient(ellipse 36% 62% at 50% 47%, transparent ${r3(
    inner
  )}%, rgba(0,0,0,0.48) ${r3(mid)}%, #000 ${r3(outer)}%)`;

  return {
    opacity,
    maskImage,
    holeInnerPct: r3(inner),
    holeOuterPct: r3(outer),
  };
}

export function computeEvolutionFrame(
  rawProgress: number,
  stageCount: number,
  layout: EvolutionLayout = 'desktop'
): EvolutionFrame {
  const p = clamp(Number.isFinite(rawProgress) ? rawProgress : 0);
  const count = Math.max(1, Math.floor(stageCount));

  // Wordmark fade-out
  const tw = easeInOutCubic(
    remap(p, TIMELINE.wordmark[0], TIMELINE.wordmark[1])
  );
  const wordmark: ElementState = {
    opacity: r3(1 - tw),
    transform: `translate3d(0, ${r3(lerp(0, -18, tw))}px, 0) scale(${r3(
      lerp(1, 0.965, tw)
    )})`,
  };

  // Scroll cue fade-out
  const tc = easeOutCubic(
    remap(p, TIMELINE.scrollCue[0], TIMELINE.scrollCue[1])
  );
  const scrollCue: ElementState = {
    opacity: r3(1 - tc),
    transform: `translate3d(0, ${r3(lerp(0, 10, tc))}px, 0)`,
  };

  // Multi-stage timeline segmentation (N >= 2 stages)
  const segments = Math.max(1, count - 1);
  const [ts, te] = TIMELINE.transform;
  const segLen = (te - ts) / segments;
  const stages: StageTransitionState[] = [];
  let activeStageIndex = 0;

  for (let k = 0; k < count; k += 1) {
    if (k === 0) {
      stages.push({ t: 1, opacity: 1 });
      continue;
    }
    const segStart = ts + segLen * (k - 1);
    const local = remap(p, segStart, segStart + segLen);
    const eased = r3(easeInOutCubic(local));
    stages.push({
      t: r3(local),
      opacity: eased,
    });
    if (local >= 0.5) activeStageIndex = k;
  }

  // Stage 1 drives the photo -> living ASCII conversion
  const asciiMorph = stages[1]?.opacity ?? 0;
  const photo = computePhotoRetreatState(asciiMorph);
  const digitalAtmosphere = r3(easeInOutCubic(remap(p, 0.06, 0.9)));

  // Lily spatial choreography (center -> right on desktop, center -> upper frame on mobile)
  const tg = easeInOutCubic(remap(p, TIMELINE.glide[0], TIMELINE.glide[1]));
  let lily: ElementState;
  let halo: ElementState;
  if (layout === 'desktop') {
    const shiftVw = r3(lerp(0, 22, tg));
    lily = {
      opacity: 1,
      transform: `translate3d(${shiftVw}vw, 0, 0) scale(${r3(
        lerp(1, 0.92, tg)
      )})`,
    };
    halo = {
      opacity: r3(lerp(1, 0.76, asciiMorph)),
      transform: `translate3d(${shiftVw}vw, 0, 0) scale(${r3(
        lerp(1, 0.86, asciiMorph)
      )})`,
    };
  } else {
    const td = easeInOutCubic(
      remap(p, TIMELINE.mobileDim[0], TIMELINE.mobileDim[1])
    );
    const shiftSvh = r3(lerp(0, -17, tg));
    lily = {
      opacity: r3(lerp(1, 0.92, td)),
      transform: `translate3d(0, ${shiftSvh}svh, 0) scale(${r3(
        lerp(1, 0.86, tg)
      )})`,
    };
    halo = {
      opacity: r3(lerp(1, 0.72, asciiMorph)),
      transform: `translate3d(0, ${shiftSvh}svh, 0) scale(${r3(
        lerp(1, 0.82, asciiMorph)
      )})`,
    };
  }

  // Selected projects column entrance on the left
  const tp = easeOutCubic(remap(p, TIMELINE.projects[0], TIMELINE.projects[1]));
  const projects: ElementState = {
    opacity: r3(tp),
    transform: `translate3d(0, ${r3(lerp(24, 0, tp))}px, 0)`,
  };

  return {
    progress: p,
    asciiMorph,
    digitalAtmosphere,
    wordmark,
    scrollCue,
    lily,
    halo,
    photo,
    projects,
    stages,
    activeStageIndex,
  };
}
