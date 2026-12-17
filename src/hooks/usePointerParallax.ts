import { useEffect, useRef, type MutableRefObject, type RefObject } from 'react';

export interface NormalizedPointerState {
  /** Smoothed normalized pointer offset in [-1, 1] (0 at viewport center). */
  nx: number;
  ny: number;
  /** Client pointer coordinates in CSS px (-9999 when inactive/outside). */
  clientX: number;
  clientY: number;
  active: boolean;
}

export interface LayerParallaxMultipliers {
  readonly wordmarkPx: number;
  readonly haloPx: number;
  readonly lilyPx: number;
  readonly atmospherePx: number;
}

export const DEFAULT_PARALLAX_MULTIPLIERS: LayerParallaxMultipliers = {
  wordmarkPx: -6,   // Recedes gently behind the flower
  haloPx: 5,        // Soft mid-background drift
  lilyPx: 9.5,      // Focal centerpiece response
  atmospherePx: 14, // Scaled per particle depth (3-6px bg, 10-15px fg)
};

/**
 * Pure helper computing per-layer CSS pixel displacements from normalized
 * pointer coordinates `nx, ny` in [-1, 1] and `scrollProgress` in [0, 1].
 * Exported for deterministic Node unit testing.
 */
export function computeParallaxOffsets(
  nx: number,
  ny: number,
  scrollProgress: number,
  multipliers: LayerParallaxMultipliers = DEFAULT_PARALLAX_MULTIPLIERS
) {
  const clamp = (v: number, lo: number, hi: number) =>
    Math.min(hi, Math.max(lo, v));
  const x = clamp(nx, -1, 1);
  const y = clamp(ny, -1, 1);
  // Full 5-15px response in opening composition, gently calming to 45% in Scene 3
  const atten = 1 - 0.55 * clamp(scrollProgress, 0, 1);
  const r2 = (n: number) => {
    const v = Math.round(n * 100) / 100;
    return Object.is(v, -0) ? 0 : v;
  };

  return {
    wordmark: {
      x: r2(x * multipliers.wordmarkPx * atten),
      y: r2(y * multipliers.wordmarkPx * 0.75 * atten),
    },
    halo: {
      x: r2(x * multipliers.haloPx * atten),
      y: r2(y * multipliers.haloPx * 0.8 * atten),
    },
    lily: {
      x: r2(x * multipliers.lilyPx * atten),
      y: r2(y * multipliers.lilyPx * 0.75 * atten),
    },
    atmosphere: {
      x: r2(x * multipliers.atmospherePx * atten),
      y: r2(y * multipliers.atmospherePx * 0.8 * atten),
    },
  };
}

/** Pure single-frame spring-lerp step for pointer smoothing & settling. */
export function stepPointerSmoothing(
  currentX: number,
  currentY: number,
  targetX: number,
  targetY: number,
  dtMs: number,
  smoothingPerFrame = 0.11,
  epsilon = 0.0015
): { readonly nx: number; readonly ny: number; readonly settled: boolean } {
  const dt = Math.min(64, Math.max(1, dtMs));
  const factor = 1 - Math.pow(1 - smoothingPerFrame, dt / 16.667);
  const nx = currentX + (targetX - currentX) * factor;
  const ny = currentY + (targetY - currentY) * factor;

  if (Math.abs(targetX - nx) < epsilon && Math.abs(targetY - ny) < epsilon) {
    return { nx: targetX, ny: targetY, settled: true };
  }
  return { nx, ny, settled: false };
}

export function supportsFinePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export interface UsePointerParallaxOptions {
  readonly stageRootRef: RefObject<HTMLElement | null>;
  readonly scrollProgressRef: MutableRefObject<number>;
  readonly pointerStateRef: MutableRefObject<NormalizedPointerState>;
  readonly wordmarkParallaxRef: RefObject<HTMLElement | null>;
  readonly haloParallaxRef: RefObject<HTMLElement | null>;
  readonly lilyParallaxRef: RefObject<HTMLElement | null>;
  readonly atmosphereParallaxRef: MutableRefObject<{ x: number; y: number }>;
  readonly disabled?: boolean;
  readonly onPointerActivity?: () => void;
}

/**
 * Zero-rerender desktop pointer parallax controller.
 * Composes via dedicated parallax wrapper layers so scroll transforms on inner
 * elements are never overwritten and photo-to-ASCII registration remains exact.
 * Automatically disabled on touch devices and in reduced-motion mode.
 */
export function usePointerParallax({
  stageRootRef,
  scrollProgressRef,
  pointerStateRef,
  wordmarkParallaxRef,
  haloParallaxRef,
  lilyParallaxRef,
  atmosphereParallaxRef,
  disabled = false,
  onPointerActivity,
}: UsePointerParallaxOptions): void {
  const activityRef = useRef(onPointerActivity);
  activityRef.current = onPointerActivity;

  useEffect(() => {
    const resetTransforms = () => {
      pointerStateRef.current.nx = 0;
      pointerStateRef.current.ny = 0;
      pointerStateRef.current.clientX = -9999;
      pointerStateRef.current.clientY = -9999;
      pointerStateRef.current.active = false;
      atmosphereParallaxRef.current = { x: 0, y: 0 };
      if (wordmarkParallaxRef.current) {
        wordmarkParallaxRef.current.style.transform = 'translate(-50%, -50%)';
      }
      if (haloParallaxRef.current) {
        haloParallaxRef.current.style.transform = 'translate3d(0px, 0px, 0)';
      }
      if (lilyParallaxRef.current) {
        lilyParallaxRef.current.style.transform = 'translate3d(0px, 0px, 0)';
      }
    };

    if (disabled || !supportsFinePointer()) {
      resetTransforms();
      return;
    }

    let targetNx = 0;
    let targetNy = 0;
    let currentNx = 0;
    let currentNy = 0;
    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let rafId: number | null = null;
    let lastTs = 0;

    const applyOffsets = (nx: number, ny: number) => {
      const offsets = computeParallaxOffsets(
        nx,
        ny,
        scrollProgressRef.current
      );

      if (wordmarkParallaxRef.current) {
        wordmarkParallaxRef.current.style.transform = `translate3d(calc(-50% + ${offsets.wordmark.x}px), calc(-50% + ${offsets.wordmark.y}px), 0)`;
      }
      if (haloParallaxRef.current) {
        haloParallaxRef.current.style.transform = `translate3d(${offsets.halo.x}px, ${offsets.halo.y}px, 0)`;
      }
      if (lilyParallaxRef.current) {
        lilyParallaxRef.current.style.transform = `translate3d(${offsets.lily.x}px, ${offsets.lily.y}px, 0)`;
      }
      atmosphereParallaxRef.current = offsets.atmosphere;
    };

    const tick = (now: number) => {
      if (!isInViewport || !isTabVisible) {
        rafId = null;
        return;
      }

      const dt = lastTs === 0 ? 16.667 : now - lastTs;
      lastTs = now;

      const step = stepPointerSmoothing(
        currentNx,
        currentNy,
        targetNx,
        targetNy,
        dt
      );
      currentNx = step.nx;
      currentNy = step.ny;
      pointerStateRef.current.nx = currentNx;
      pointerStateRef.current.ny = currentNy;

      applyOffsets(currentNx, currentNy);

      if (step.settled) {
        rafId = null;
        lastTs = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (rafId === null && isInViewport && isTabVisible) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        return;
      }
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      targetNx = ((event.clientX / w) - 0.5) * 2;
      targetNy = ((event.clientY / h) - 0.5) * 2;
      pointerStateRef.current.clientX = event.clientX;
      pointerStateRef.current.clientY = event.clientY;
      pointerStateRef.current.active = true;
      activityRef.current?.();
      schedule();
    };

    const onPointerLeave = () => {
      targetNx = 0;
      targetNy = 0;
      pointerStateRef.current.clientX = -9999;
      pointerStateRef.current.clientY = -9999;
      pointerStateRef.current.active = false;
      activityRef.current?.();
      schedule();
    };

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      if (!isTabVisible && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (isTabVisible) {
        schedule();
      }
    };

    let io: IntersectionObserver | null = null;
    const rootEl = stageRootRef.current;
    if (rootEl && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            isInViewport = entry.isIntersecting;
            if (!isInViewport && rafId !== null) {
              window.cancelAnimationFrame(rafId);
              rafId = null;
            }
          }
        },
        { rootMargin: '100px 0px' }
      );
      io.observe(rootEl);
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener(
        'pointerleave',
        onPointerLeave
      );
      window.removeEventListener('blur', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      io?.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [
    atmosphereParallaxRef,
    disabled,
    haloParallaxRef,
    lilyParallaxRef,
    pointerStateRef,
    scrollProgressRef,
    stageRootRef,
    wordmarkParallaxRef,
  ]);
}
