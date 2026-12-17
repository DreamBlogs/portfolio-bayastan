import { useEffect, type MutableRefObject, type RefObject } from 'react';
import { LAYOUT_BREAKPOINT_PX } from '../evolution/evolutionMath.ts';
import {
  buildSakuraSprites,
  createSakuraParticles,
  stepAndRenderAtmosphere,
  type SakuraParticle,
} from './sakuraSystem.ts';

export interface AtmosphereCanvasPairProps {
  /** Container observed to pause rendering when scrolled completely out of view. */
  readonly stageRootRef: RefObject<HTMLElement | null>;
  /** Imperative scroll progress ref in [0, 1] read each animation frame (0 React re-renders). */
  readonly progressRef: MutableRefObject<number>;
  /** Imperative smoothed pointer parallax offset in CSS px. */
  readonly parallaxRef?: MutableRefObject<{ x: number; y: number }>;
  readonly bgCanvasRef: RefObject<HTMLCanvasElement | null>;
  readonly fgCanvasRef: RefObject<HTMLCanvasElement | null>;
  readonly disabled?: boolean;
}

/**
 * Headless controller driving both background (behind wordmark & lily) and
 * foreground (soft bokeh in front of lily) Canvas 2D atmosphere planes in one
 * unified requestAnimationFrame loop. Automatically pauses when hidden or offscreen.
 */
export function AtmosphereController({
  stageRootRef,
  progressRef,
  parallaxRef,
  bgCanvasRef,
  fgCanvasRef,
  disabled = false,
}: AtmosphereCanvasPairProps): null {
  useEffect(() => {
    if (disabled) {
      return;
    }

    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    if (!bgCanvas && !fgCanvas) {
      return;
    }

    const lowPower =
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 4;

    const sprites = buildSakuraSprites();
    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < LAYOUT_BREAKPOINT_PX;
    let particles: SakuraParticle[] = createSakuraParticles({
      width,
      height,
      isMobile,
      lowPowerDevice: lowPower,
    });
    const bgCtx = bgCanvas?.getContext('2d') ?? null;
    const fgCtx = fgCanvas?.getContext('2d') ?? null;

    const syncCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const nextMobile = width < LAYOUT_BREAKPOINT_PX;
      const maxDpr = lowPower || nextMobile ? 1.5 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

      for (const [c, ctx] of [
        [bgCanvas, bgCtx],
        [fgCanvas, fgCtx],
      ] as const) {
        if (!c) continue;
        c.width = Math.max(1, Math.floor(width * dpr));
        c.height = Math.max(1, Math.floor(height * dpr));
        ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      if (nextMobile !== isMobile) {
        isMobile = nextMobile;
        particles = createSakuraParticles({
          width,
          height,
          isMobile,
          lowPowerDevice: lowPower,
        });
      }
    };

    syncCanvasSize();

    let isVisibleInViewport = true;
    let isPageVisible = !document.hidden;
    let rafId: number | null = null;
    let lastNow = 0;
    let elapsedSec = 0;

    const tick = (now: number) => {
      if (!isVisibleInViewport || !isPageVisible) {
        rafId = null;
        return;
      }

      const dtSec = lastNow === 0 ? 0.0167 : Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      elapsedSec += dtSec;

      stepAndRenderAtmosphere({
        particles,
        sprites,
        bgCtx,
        fgCtx,
        width,
        height,
        timeSec: elapsedSec,
        dtSec,
        scrollProgress: progressRef.current,
        isMobile,
        ...(parallaxRef ? { parallax: parallaxRef.current } : {}),
      });

      rafId = window.requestAnimationFrame(tick);
    };

    const updateLoopState = () => {
      if (isVisibleInViewport && isPageVisible) {
        if (rafId === null) {
          lastNow = 0;
          rafId = window.requestAnimationFrame(tick);
        }
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onVisibilityChange = () => {
      isPageVisible = !document.hidden;
      updateLoopState();
    };

    let lastWidth = width;
    const onResize = () => {
      // Ignore small vertical-only mobile address bar shifts unless > 120px
      if (
        window.innerWidth !== lastWidth ||
        Math.abs(window.innerHeight - height) > 120
      ) {
        lastWidth = window.innerWidth;
        syncCanvasSize();
      }
    };

    let io: IntersectionObserver | null = null;
    const rootEl = stageRootRef.current;
    if (rootEl && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            isVisibleInViewport = entry.isIntersecting;
            updateLoopState();
          }
        },
        { rootMargin: '120px 0px' }
      );
      io.observe(rootEl);
    }

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', onResize, { passive: true });
    updateLoopState();

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      io?.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [bgCanvasRef, disabled, fgCanvasRef, progressRef, stageRootRef]);

  return null;
}
