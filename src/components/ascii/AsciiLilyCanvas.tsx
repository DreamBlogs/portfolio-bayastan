import {
  useEffect,
  useRef,
  type MutableRefObject,
  type RefObject,
} from 'react';
import { LAYOUT_BREAKPOINT_PX } from '../evolution/evolutionMath.ts';
import {
  supportsFinePointer,
  type NormalizedPointerState,
} from '../../hooks/usePointerParallax.ts';
import {
  preloadAsciiLilyGrid,
  type AsciiLilyGrid,
} from './asciiSampler.ts';
import {
  createAsciiInteractionBuffers,
  renderAsciiLily,
  stepAsciiPointerInteraction,
  type AsciiInteractionBuffers,
} from './asciiLilyRenderer.ts';

export interface AsciiLilyCanvasProps {
  readonly imageSrc: string;
  readonly maskSrc: string;
  /** Container observed to pause living shimmer when scrolled out of view. */
  readonly stageRootRef?: RefObject<HTMLElement | null>;
  /** Imperative morph progress ref in [0, 1] (0 = hidden, 1 = full ASCII lily). */
  readonly morphProgressRef?: MutableRefObject<number>;
  /** Imperative wake handle invoked when morphProgress crosses above 0 or pointer moves. */
  readonly wakeRef?: MutableRefObject<(() => void) | null>;
  /** Imperative desktop pointer state ref for localized character repulsion. */
  readonly pointerStateRef?: MutableRefObject<NormalizedPointerState>;
  /** Static fixed morph progress (used by reduced-motion static ASCII display). */
  readonly staticMorphProgress?: number;
  readonly animateShimmer?: boolean;
  /** Optional ref notified if ASCII sampling fails so photo fallback stays visible. */
  readonly fallbackActiveRef?: MutableRefObject<boolean>;
  readonly photoFallbackElRef?: RefObject<HTMLImageElement | null>;
}

export function AsciiLilyCanvas({
  imageSrc,
  maskSrc,
  stageRootRef,
  morphProgressRef,
  wakeRef,
  pointerStateRef,
  staticMorphProgress,
  animateShimmer = true,
  fallbackActiveRef,
  photoFallbackElRef,
}: AsciiLilyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      if (fallbackActiveRef) fallbackActiveRef.current = true;
      return;
    }

    const lowPower =
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 4;

    let cancelled = false;
    let loadGeneration = 0;
    let grid: AsciiLilyGrid | null = null;
    let interaction: AsciiInteractionBuffers | null = null;
    let cssWidth = 0;
    let cssHeight = 0;
    let dpr = 1;
    let isMobile = window.innerWidth < LAYOUT_BREAKPOINT_PX;
    let finePointerEnabled = animateShimmer && supportsFinePointer();

    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let isCleared = false;
    let rafId: number | null = null;
    let startTime = 0;
    let lastNow = 0;

    const getMorph = (): number =>
      staticMorphProgress !== undefined
        ? staticMorphProgress
        : (morphProgressRef?.current ?? 0);

    const clearIfNeeded = () => {
      if (!isCleared && cssWidth > 0 && cssHeight > 0) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cssWidth, cssHeight);
        isCleared = true;
      }
    };

    const drawFrame = (timeSec: number, dtSec: number) => {
      if (!grid || cssWidth <= 0 || cssHeight <= 0) return;

      const morph = getMorph();
      if (morph <= 0.001) {
        clearIfNeeded();
        return;
      }

      if (finePointerEnabled && interaction && pointerStateRef) {
        const ptr = pointerStateRef.current;
        let localX = -9999;
        let localY = -9999;
        let ptrInside = false;

        if (ptr.active && !isMobile) {
          const rect = canvas.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            localX = ((ptr.clientX - rect.left) / rect.width) * cssWidth;
            localY = ((ptr.clientY - rect.top) / rect.height) * cssHeight;
            const pad = 96;
            ptrInside =
              localX >= -pad &&
              localX <= cssWidth + pad &&
              localY >= -pad &&
              localY <= cssHeight + pad;
          }
        }

        stepAsciiPointerInteraction({
          grid,
          buffers: interaction,
          width: cssWidth,
          height: cssHeight,
          pointerLocalX: localX,
          pointerLocalY: localY,
          pointerActive: ptrInside,
          dtSec,
        });
      }

      isCleared = false;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderAsciiLily({
        ctx,
        grid,
        width: cssWidth,
        height: cssHeight,
        morphProgress: morph,
        timeSec,
        animateShimmer,
        interaction: finePointerEnabled ? interaction : null,
      });
    };

    const syncDimensions = () => {
      const nextW = canvas.clientWidth || canvas.getBoundingClientRect().width;
      const nextH = canvas.clientHeight || canvas.getBoundingClientRect().height;
      if (nextW <= 0 || nextH <= 0) return;

      const maxDpr = lowPower || isMobile ? 1.5 : 2;
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const targetPxW = Math.max(1, Math.round(nextW * dpr));
      const targetPxH = Math.max(1, Math.round(nextH * dpr));

      if (canvas.width !== targetPxW || canvas.height !== targetPxH) {
        canvas.width = targetPxW;
        canvas.height = targetPxH;
        isCleared = false;
      }
      cssWidth = nextW;
      cssHeight = nextH;
    };

    const tick = (now: number) => {
      if (cancelled || !animateShimmer || !isInViewport || !isTabVisible) {
        rafId = null;
        lastNow = 0;
        return;
      }

      const morph = getMorph();
      // Performance discipline: completely stop rAF loop when morphProgress is 0!
      if (morph <= 0.001) {
        clearIfNeeded();
        rafId = null;
        lastNow = 0;
        return;
      }

      if (startTime === 0) startTime = now;
      const dtSec = lastNow === 0 ? 0.0167 : Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      drawFrame((now - startTime) / 1000, dtSec);
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoopState = () => {
      if (!grid) return;

      const morph = getMorph();
      if (!animateShimmer) {
        if (morph <= 0.001) {
          clearIfNeeded();
        } else {
          drawFrame(0, 0.0167);
        }
        return;
      }

      if (morph <= 0.001) {
        clearIfNeeded();
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
          lastNow = 0;
        }
        return;
      }

      if (isInViewport && isTabVisible) {
        if (rafId === null) {
          lastNow = 0;
          rafId = window.requestAnimationFrame(tick);
        }
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        lastNow = 0;
      }
    };

    if (wakeRef) {
      wakeRef.current = syncLoopState;
    }

    const loadGridForTier = (mobileTier: boolean) => {
      loadGeneration += 1;
      const gen = loadGeneration;
      preloadAsciiLilyGrid(imageSrc, maskSrc, mobileTier)
        .then((loaded) => {
          if (cancelled || gen !== loadGeneration) return;
          if (fallbackActiveRef) fallbackActiveRef.current = false;
          grid = loaded;
          interaction = createAsciiInteractionBuffers(loaded.cells.length);
          syncDimensions();
          syncLoopState();
        })
        .catch(() => {
          if (cancelled || gen !== loadGeneration) return;
          // Graceful fallback: keep photographic lily visible if sampling fails
          if (fallbackActiveRef) fallbackActiveRef.current = true;
          if (photoFallbackElRef?.current) {
            photoFallbackElRef.current.style.opacity = '1';
            photoFallbackElRef.current.style.setProperty('-webkit-mask-image', 'none');
            photoFallbackElRef.current.style.setProperty('mask-image', 'none');
          }
        });
    };

    syncDimensions();
    loadGridForTier(isMobile);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        const nextMobile = window.innerWidth < LAYOUT_BREAKPOINT_PX;
        finePointerEnabled = animateShimmer && !nextMobile && supportsFinePointer();
        syncDimensions();
        if (nextMobile !== isMobile) {
          isMobile = nextMobile;
          loadGridForTier(isMobile);
        } else {
          syncLoopState();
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
      if (wakeRef) {
        wakeRef.current = null;
      }
      document.removeEventListener('visibilitychange', onVisibility);
      ro?.disconnect();
      io?.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [
    animateShimmer,
    fallbackActiveRef,
    imageSrc,
    maskSrc,
    morphProgressRef,
    photoFallbackElRef,
    pointerStateRef,
    stageRootRef,
    staticMorphProgress,
    wakeRef,
  ]);

  return (
    <canvas
      ref={canvasRef}
      className="ascii-lily-canvas"
      aria-hidden="true"
    />
  );
}
