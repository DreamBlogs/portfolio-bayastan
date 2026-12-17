import { useCallback, useRef } from 'react';
import {
  tField,
  type Locale,
  type UiStrings,
} from '../../i18n/translations.ts';
import type {
  LilyStageDefinition,
  ProfileData,
  ProjectEntry,
} from '../../types/portfolio.ts';
import { useReducedMotion } from '../../hooks/useReducedMotion.ts';
import { useScrollProgress } from '../../hooks/useScrollProgress.ts';
import {
  usePointerParallax,
  type NormalizedPointerState,
} from '../../hooks/usePointerParallax.ts';
import { AtmosphereController } from '../atmosphere/AtmosphereCanvas.tsx';
import {
  computeEvolutionFrame,
  LAYOUT_BREAKPOINT_PX,
  type EvolutionLayout,
} from './evolutionMath.ts';
import { LilyTransformFrame } from './LilyTransformFrame.tsx';
import { Wordmark } from './Wordmark.tsx';
import { ProjectsList } from '../sections/ProjectsList.tsx';

export interface EvolutionStageProps {
  readonly profile: ProfileData;
  readonly stages: readonly LilyStageDefinition[];
  readonly projects: readonly ProjectEntry[];
  readonly locale: Locale;
  readonly ui: UiStrings;
}

const currentLayout = (): EvolutionLayout =>
  typeof window !== 'undefined' && window.innerWidth < LAYOUT_BREAKPOINT_PX
    ? 'mobile'
    : 'desktop';

const endViewportRatio = (): number => (currentLayout() === 'mobile' ? 0.5 : 0);

/**
 * "BAYASTAN — Spring to Digital" unified sticky composition with composed
 * scroll + desktop pointer parallax layers and interactive living ASCII lily.
 */
export function EvolutionStage({
  profile,
  stages,
  projects,
  locale,
  ui,
}: EvolutionStageProps) {
  const reducedMotion = useReducedMotion();

  const stageRootRef = useRef<HTMLDivElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const bgAtmosphereRef = useRef<HTMLCanvasElement | null>(null);
  const fgAtmosphereRef = useRef<HTMLCanvasElement | null>(null);

  // Parallax wrapper refs (outer) vs scroll transform refs (inner) so transforms compose cleanly
  const haloParallaxRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const wordmarkParallaxRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<SVGSVGElement | null>(null);
  const lilyParallaxRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);

  const cueRef = useRef<HTMLDivElement | null>(null);
  const photoImgRef = useRef<HTMLImageElement | null>(null);
  const projectsRef = useRef<HTMLDivElement | null>(null);

  // Shared imperative refs read by Canvas 2D loops (zero React state updates)
  const scrollProgressRef = useRef<number>(0);
  const atmosphereProgressRef = useRef<number>(0);
  const atmosphereParallaxRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const asciiMorphRef = useRef<number>(0);
  const asciiWakeRef = useRef<(() => void) | null>(null);
  const asciiFallbackRef = useRef<boolean>(false);
  const pointerStateRef = useRef<NormalizedPointerState>({
    nx: 0,
    ny: 0,
    clientX: -9999,
    clientY: -9999,
    active: false,
  });

  const baseStage = stages[0];

  const wakeAsciiIfVisible = useCallback(() => {
    asciiWakeRef.current?.();
  }, []);

  const applyFrame = useCallback(
    (progress: number) => {
      scrollProgressRef.current = progress;
      const f = computeEvolutionFrame(progress, stages.length, currentLayout());

      atmosphereProgressRef.current = f.digitalAtmosphere;
      asciiMorphRef.current = f.asciiMorph;
      asciiWakeRef.current?.();

      const halo = haloRef.current;
      if (halo) {
        halo.style.opacity = String(f.halo.opacity);
        halo.style.transform = f.halo.transform;
      }

      const wm = wordmarkRef.current;
      if (wm) {
        wm.style.opacity = String(f.wordmark.opacity);
        wm.style.transform = f.wordmark.transform;
      }

      const cue = cueRef.current;
      if (cue) {
        cue.style.opacity = String(f.scrollCue.opacity);
        cue.style.transform = f.scrollCue.transform;
      }

      const frame = frameRef.current;
      if (frame) {
        frame.style.opacity = String(f.lily.opacity);
        frame.style.transform = f.lily.transform;
      }

      const photoImg = photoImgRef.current;
      if (photoImg && !asciiFallbackRef.current) {
        photoImg.style.opacity = String(f.photo.opacity);
        photoImg.style.setProperty('-webkit-mask-image', f.photo.maskImage);
        photoImg.style.setProperty('mask-image', f.photo.maskImage);
      }

      const proj = projectsRef.current;
      if (proj) {
        proj.style.opacity = String(f.projects.opacity);
        proj.style.transform = f.projects.transform;
        // Prevent invisible animated project links from becoming confusing keyboard focus targets
        proj.style.visibility = f.projects.opacity <= 0.02 ? 'hidden' : 'visible';
      }
    },
    [stages.length]
  );

  useScrollProgress({
    trackRef: runwayRef,
    getEndViewportRatio: endViewportRatio,
    disabled: reducedMotion,
    onProgressFrame: applyFrame,
  });

  usePointerParallax({
    stageRootRef,
    scrollProgressRef,
    pointerStateRef,
    wordmarkParallaxRef,
    haloParallaxRef,
    lilyParallaxRef,
    atmosphereParallaxRef,
    disabled: reducedMotion,
    onPointerActivity: wakeAsciiIfVisible,
  });

  if (!baseStage) {
    return null;
  }

  const initial = computeEvolutionFrame(0, stages.length, 'desktop');

  if (reducedMotion) {
    return (
      <div ref={stageRootRef} className="evolution evolution--static" id="top">
        <section className="hero-static" aria-label={ui.introSectionAria}>
          <div className="evolution-canvas">
            <div className="lily-halo-parallax">
              <div className="lily-halo" aria-hidden="true" />
            </div>
            <div className="wordmark-wrap">
              <Wordmark text={profile.heroWordmark} />
            </div>
            <div className="lily-parallax">
              <LilyTransformFrame
                baseStage={baseStage}
                locale={locale}
                staticMode="photo-only"
              />
            </div>
          </div>
          <h1 className="sr-only">{profile.heroWordmark}</h1>
        </section>

        <section
          id="projects"
          className="work work--static"
          aria-labelledby="projects-heading"
        >
          <div className="work__column">
            <ProjectsList projects={projects} locale={locale} ui={ui} />
          </div>
          <div
            className="work__static-lily"
            role="img"
            aria-label={tField(stages[1]?.imageAlt ?? baseStage.imageAlt, locale)}
          >
            <LilyTransformFrame
              baseStage={baseStage}
              locale={locale}
              staticMode="ascii-only"
            />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div ref={stageRootRef} className="evolution" id="top">
      <AtmosphereController
        stageRootRef={stageRootRef}
        progressRef={atmosphereProgressRef}
        parallaxRef={atmosphereParallaxRef}
        bgCanvasRef={bgAtmosphereRef}
        fgCanvasRef={fgAtmosphereRef}
        disabled={reducedMotion}
      />

      <div className="evolution-sticky">
        <canvas
          ref={bgAtmosphereRef}
          className="atmosphere-canvas atmosphere-canvas--bg"
          aria-hidden="true"
        />

        <div className="evolution-canvas">
          <div ref={haloParallaxRef} className="lily-halo-parallax">
            <div
              ref={haloRef}
              className="lily-halo"
              aria-hidden="true"
              style={{
                opacity: initial.halo.opacity,
                transform: initial.halo.transform,
              }}
            />
          </div>

          <div ref={wordmarkParallaxRef} className="wordmark-wrap">
            <Wordmark text={profile.heroWordmark} svgRef={wordmarkRef} />
          </div>

          <div ref={lilyParallaxRef} className="lily-parallax">
            <LilyTransformFrame
              baseStage={baseStage}
              locale={locale}
              frameRef={frameRef}
              photoImgRef={photoImgRef}
              stageRootRef={stageRootRef}
              asciiMorphRef={asciiMorphRef}
              asciiWakeRef={asciiWakeRef}
              pointerStateRef={pointerStateRef}
              asciiFallbackRef={asciiFallbackRef}
              initialFrameStyle={{
                opacity: initial.lily.opacity,
                transform: initial.lily.transform,
              }}
            />
          </div>
        </div>

        <canvas
          ref={fgAtmosphereRef}
          className="atmosphere-canvas atmosphere-canvas--fg"
          aria-hidden="true"
        />

        <div ref={cueRef} className="scroll-cue" aria-hidden="true">
          <span className="scroll-cue__label">{ui.scrollCue}</span>
          <span className="scroll-cue__line" />
        </div>
      </div>

      <h1 className="sr-only">{profile.heroWordmark}</h1>
      <div ref={runwayRef} className="evolution-runway" aria-hidden="true" />

      <section id="projects" className="work" aria-labelledby="projects-heading">
        <div
          ref={projectsRef}
          className="work__column"
          style={{
            opacity: initial.projects.opacity,
            transform: initial.projects.transform,
            visibility: initial.projects.opacity <= 0.02 ? 'hidden' : 'visible',
          }}
        >
          <ProjectsList projects={projects} locale={locale} ui={ui} />
        </div>
      </section>
    </div>
  );
}
