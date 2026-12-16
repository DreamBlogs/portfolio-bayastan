import { useEffect, useRef, type RefObject } from 'react';
import { clamp } from '../components/lily/lilyMath.ts';

export interface ScrollTrackMetrics {
  readonly trackTop: number;
  readonly trackHeight: number;
  readonly viewportHeight: number;
}

/**
 * Pure helper computing normalized scroll progress in [0, 1] for a sticky track.
 * Exported for deterministic non-DOM unit testing.
 */
export function calculateNormalizedScrollProgress(
  scrollY: number,
  metrics: ScrollTrackMetrics
): number {
  const scrollable = Math.max(1, metrics.trackHeight - metrics.viewportHeight);
  return clamp((scrollY - metrics.trackTop) / scrollable, 0, 1);
}

/**
 * Pure single-step frame-rate-independent exponential smoothing step.
 * Returns { next, settled } so loop termination can be unit-tested deterministically.
 */
export function stepSmoothedProgress(
  current: number,
  target: number,
  dtMs: number,
  smoothingPerFrame = 0.18,
  epsilon = 0.0005
): { readonly next: number; readonly settled: boolean } {
  const clampedDt = Math.min(64, Math.max(1, dtMs));
  const factor = 1 - Math.pow(1 - smoothingPerFrame, clampedDt / 16.667);
  const candidate = current + (target - current) * factor;

  if (Math.abs(target - candidate) < epsilon) {
    return { next: target, settled: true };
  }
  return { next: candidate, settled: false };
}

export interface UseScrollProgressOptions {
  readonly trackRef: RefObject<HTMLElement | null>;
  readonly viewportRef: RefObject<HTMLElement | null>;
  readonly disabled?: boolean;
  readonly onProgressFrame: (progress: number) => void;
}

/**
 * Zero-rerender scroll controller.
 * Never calls React setState; mutates subscriber DOM refs inside requestAnimationFrame
 * and shuts off completely (0% idle CPU) once scroll settles within epsilon.
 */
export function useScrollProgress({
  trackRef,
  viewportRef,
  disabled = false,
  onProgressFrame,
}: UseScrollProgressOptions): void {
  const callbackRef = useRef(onProgressFrame);
  callbackRef.current = onProgressFrame;

  useEffect(() => {
    const trackEl = trackRef.current;
    const viewportEl = viewportRef.current;

    if (!trackEl || !viewportEl) {
      return;
    }

    if (disabled) {
      viewportEl.removeAttribute('data-stage-active');
      callbackRef.current(1);
      return;
    }

    let cachedMetrics: ScrollTrackMetrics = {
      trackTop: 0,
      trackHeight: 1,
      viewportHeight: 1,
    };
    let lastMeasuredWidth = window.innerWidth;

    const measureMetrics = () => {
      const rect = trackEl.getBoundingClientRect();
      cachedMetrics = {
        trackTop: rect.top + window.scrollY,
        trackHeight: trackEl.offsetHeight,
        viewportHeight: viewportEl.offsetHeight || window.innerHeight,
      };
    };

    measureMetrics();
    let targetProgress = calculateNormalizedScrollProgress(
      window.scrollY,
      cachedMetrics
    );
    let currentProgress = targetProgress;
    callbackRef.current(currentProgress);

    let rafId: number | null = null;
    let lastTimestamp = 0;

    const tick = (now: number) => {
      const dt = lastTimestamp === 0 ? 16.667 : now - lastTimestamp;
      lastTimestamp = now;

      const { next, settled } = stepSmoothedProgress(
        currentProgress,
        targetProgress,
        dt
      );
      currentProgress = next;
      callbackRef.current(currentProgress);

      if (settled) {
        rafId = null;
        lastTimestamp = 0;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleTick = () => {
      if (rafId === null) {
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleScroll = () => {
      targetProgress = calculateNormalizedScrollProgress(
        window.scrollY,
        cachedMetrics
      );
      scheduleTick();
    };

    const handleWindowResize = () => {
      // Width-gated re-measurement avoids mobile URL-bar height jump jitter
      if (window.innerWidth !== lastMeasuredWidth) {
        lastMeasuredWidth = window.innerWidth;
        measureMetrics();
        targetProgress = calculateNormalizedScrollProgress(
          window.scrollY,
          cachedMetrics
        );
        scheduleTick();
      }
    };

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        measureMetrics();
        targetProgress = calculateNormalizedScrollProgress(
          window.scrollY,
          cachedMetrics
        );
        scheduleTick();
      });
      resizeObserver.observe(trackEl);
    }

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) {
            return;
          }
          if (entry.isIntersecting) {
            viewportEl.setAttribute('data-stage-active', 'true');
          } else {
            viewportEl.removeAttribute('data-stage-active');
          }
        },
        { rootMargin: '200px 0px' }
      );
      intersectionObserver.observe(trackEl);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleWindowResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleWindowResize);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      viewportEl.removeAttribute('data-stage-active');
    };
  }, [disabled, trackRef, viewportRef]);
}
