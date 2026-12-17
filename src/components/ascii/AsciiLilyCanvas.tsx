import {
  useEffect,
  useRef,
  type MutableRefObject,
  type RefObject,
} from 'react';
import { LAYOUT_BREAKPOINT_PX } from '../evolution/evolutionMath.ts';
import {
  preloadAsciiLilyGrid,
  type AsciiLilyGrid,
} from './asciiSampler.ts';
import { renderAsciiLily } from './asciiLilyRenderer.ts';

export interface AsciiLilyCanvasProps {
  readonly imageSrc: string;
  readonly maskSrc: string;
  /** Container observed to pause living shimmer when scrolled out of view. */
  readonly stageRootRef?: RefObject<HTMLElement | null>;
  /** Imperative morph progress ref in [0, 1] (0 = hidden, 1 = full ASCII lily). */
  readonly morphProgressRef?: MutableRefObject<number>;
  /** Static fixed morph progress (used by reduced-motion static ASCII display). */
  readonly staticMorphProgress?: number;
  readonly animateShimmer?: boolean;
}

export function AsciiLilyCanvas({
  imageSrc,
  maskSrc,
  stageRootRef,
  morphProgressRef,
  staticMorphProgress,
  animateShimmer = true,
}: AsciiLilyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let grid: AsciiLilyGrid | null = null;
    let cssWidth = 0;
    let cssHeight = 0;
    let dpr = 1;
    let isMobile = window.innerWidth < LAYOUT_BREAKPOINT_PX;

    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let rafId: number | null = null;
    let startTime = 0;

    const getMorph = (): number =>
      staticMorphProgress !== undefined
        ? staticMorphProgress
        : (morphProgressRef?.current ?? 0);

    const drawOnce = (timeSec: number) => {
      if (!grid || cssWidth <= 0 || cssHeight <= 0) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderAsciiLily({
        ctx,
        grid,
        width: cssWidth,
        height: cssHeight,
        morphProgress: getMorph(),
        timeSec,
        animateShimmer,
      });
    };

    const syncDimensions = () => {
      const rect = canvas.getBoundingClientRect();
      // Note: getBoundingClientRect reflects parent CSS scale(); use clientWidth/Height for unscaled local space!
      const nextW = canvas.clientWidth || rect.width;
      const nextH = canvas.clientHeight || rect.height;
      if (nextW <= 0 || nextH <= 0) return;

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetPxW = Math.max(1, Math.round(nextW * dpr));
      const targetPxH = Math.max(1, Math.round(nextH * dpr));

      if (canvas.width !== targetPxW || canvas.height !== targetPxH) {
        canvas.width = targetPxW;
        canvas.height = targetPxH;
      }
      cssWidth = nextW;
      cssHeight = nextH;
    };

    const loadGridForTier = (mobileTier: boolean) => {
      preloadAsciiLilyGrid(imageSrc, maskSrc, mobileTier)
        .then((loaded) => {
          if (cancelled) return;
          grid = loaded;
          syncDimensions();
          drawOnce(0);
          syncLoopState();
        })
        .catch(() => {
          // Handled gracefully if offline during teardown
        });
    };

    const tick = (now: number) => {
      if (cancelled || !animateShimmer || !isInViewport || !isTabVisible) {
        rafId = null;
        return;
      }

      if (startTime === 0) startTime = now;
      const elapsedSec = (now - startTime) / 1000;

      // Only pay Canvas draw cost when morphProgress > 0 (or clearing transition back to 0)
      drawOnce(elapsedSec);
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoopState = () => {
      if (!animateShimmer) {
        drawOnce(0);
        return;
      }
      if (grid && isInViewport && isTabVisible) {
        if (rafId === null) {
          rafId = window.requestAnimationFrame(tick);
        }
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    syncDimensions();
    loadGridForTier(isMobile);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        const nextMobile = window.innerWidth < LAYOUT_BREAKPOINT_PX;
        syncDimensions();
        if (nextMobile !== isMobile) {
          isMobile = nextMobile;
          loadGridForTier(isMobile);
        } else {
          drawOnce(0);
        }
      });
      ro.observe(canvas);
    }

    let io: IntersectionObserver | null = null;
    const rootEl = stageRootRef?.current;
    if (rootEl && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            isInViewport = entry.isIntersecting;
            syncLoopState();
          }
        },
        { rootMargin: '120px 0px' }
      );
      io.observe(rootEl);
    }

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      syncLoopState();
    };

    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      ro?.disconnect();
      io?.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [
    animateShimmer,
    imageSrc,
    maskSrc,
    morphProgressRef,
    stageRootRef,
    staticMorphProgress,
  ]);

  return (
    <canvas
      ref={canvasRef}
      className="ascii-lily-canvas"
      aria-hidden="true"
    />
  );
}
