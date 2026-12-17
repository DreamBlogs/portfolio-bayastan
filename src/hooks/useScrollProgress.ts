import { useEffect, useRef, type RefObject } from 'react';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export interface ScrollRangeMetrics {
  /** Document Y offset where progress = 0. */
  readonly start: number;
  /** Scroll distance (px) over which progress goes 0 -> 1. */
  readonly length: number;
}

/** Pure helper: normalized progress in [0, 1]. */
export function calculateNormalizedScrollProgress(
  scrollY: number,
  metrics: ScrollRangeMetrics
): number {
  return clamp01((scrollY - metrics.start) / Math.max(1, metrics.length));
}

/** Pure frame-rate-independent exponential smoothing step with settle detection. */
export function stepSmoothedProgress(
  current: number,
  target: number,
  dtMs: number,
  smoothingPerFrame = 0.18,
  epsilon = 0.0005
): { readonly next: number; readonly settled: boolean } {
  const dt = Math.min(64, Math.max(1, dtMs));
  const factor = 1 - Math.pow(1 - smoothingPerFrame, dt / 16.667);
  const next = current + (target - current) * factor;
  if (Math.abs(target - next) < epsilon) {
    return { next: target, settled: true };
  }
  return { next, settled: false };
}

export interface UseScrollProgressOptions {
  /** Element whose document top marks progress 0 and whose height is the runway. */
  readonly trackRef: RefObject<HTMLElement | null>;
  /**
   * Fraction of the viewport height subtracted from the runway length,
   * so progress can reach 1 before the runway fully scrolls past.
   */
  readonly getEndViewportRatio?: () => number;
  readonly disabled?: boolean;
  readonly onProgressFrame: (progress: number) => void;
}

/**
 * Zero-rerender scroll controller. Never calls setState: the subscriber mutates
 * DOM refs inside requestAnimationFrame, and the loop stops once settled.
 */
export function useScrollProgress({
  trackRef,
  getEndViewportRatio,
  disabled = false,
  onProgressFrame,
}: UseScrollProgressOptions): void {
  const callbackRef = useRef(onProgressFrame);
  callbackRef.current = onProgressFrame;
  const ratioRef = useRef(getEndViewportRatio);
  ratioRef.current = getEndViewportRatio;

  useEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl || disabled) {
      return;
    }

    let metrics: ScrollRangeMetrics = { start: 0, length: 1 };
    let lastWidth = window.innerWidth;

    const measure = () => {
      const rect = trackEl.getBoundingClientRect();
      const ratio = ratioRef.current?.() ?? 0;
      metrics = {
        start: rect.top + window.scrollY,
        length: trackEl.offsetHeight - window.innerHeight * ratio,
      };
    };

    measure();
    let target = calculateNormalizedScrollProgress(window.scrollY, metrics);
    let current = target;
    callbackRef.current(current);

    let rafId: number | null = null;
    let lastTs = 0;

    const tick = (now: number) => {
      const dt = lastTs === 0 ? 16.667 : now - lastTs;
      lastTs = now;
      const { next, settled } = stepSmoothedProgress(current, target, dt);
      current = next;
      callbackRef.current(current);
      if (settled) {
        rafId = null;
        lastTs = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (rafId === null) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      target = calculateNormalizedScrollProgress(window.scrollY, metrics);
      schedule();
    };

    const remeasure = () => {
      measure();
      target = calculateNormalizedScrollProgress(window.scrollY, metrics);
      // Force one frame even if already settled so layout-dependent output refreshes.
      callbackRef.current(current);
      schedule();
    };

    const onResize = () => {
      // Width-gated: ignore mobile URL-bar height changes.
      if (window.innerWidth !== lastWidth) {
        lastWidth = window.innerWidth;
        remeasure();
      }
    };

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(remeasure);
      ro.observe(document.body);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [disabled, trackRef]);
}
