import { useCallback, useRef } from 'react';
import type {
  LilyStageDefinition,
  ProfileData,
  ProjectEntry,
} from '../../types/portfolio.ts';
import { useReducedMotion } from '../../hooks/useReducedMotion.ts';
import { useScrollProgress } from '../../hooks/useScrollProgress.ts';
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
}

const currentLayout = (): EvolutionLayout =>
  typeof window !== 'undefined' && window.innerWidth < LAYOUT_BREAKPOINT_PX
    ? 'mobile'
    : 'desktop';

const endViewportRatio = (): number => (currentLayout() === 'mobile' ? 0.5 : 0);

/**
 * "BAYASTAN — Spring to Digital" unified sticky composition:
 *  - Scene 1 (Opening): Natural pink lily centered in front of outlined BAYASTAN,
 *    surrounded by background & foreground falling sakura petals.
 *  - Scene 2 (Transformation): Wordmark fades, wind intensifies, sakura petals
 *    dissolve into wind-borne ASCII glyphs, natural lily progressively converts
 *    from core to petal tips into a living ASCII lily while gliding rightward.
 *  - Scene 3 (Technology): Living ASCII lily rests on the right with sparse
 *    floating digital glyphs; Selected Work displays cleanly on the left.
 */
export function EvolutionStage({
  profile,
  stages,
  projects,
}: EvolutionStageProps) {
  const reducedMotion = useReducedMotion();

  const stageRootRef = useRef<HTMLDivElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const bgAtmosphereRef = useRef<HTMLCanvasElement | null>(null);
  const fgAtmosphereRef = useRef<HTMLCanvasElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<SVGSVGElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const photoImgRef = useRef<HTMLImageElement | null>(null);
  const projectsRef = useRef<HTMLDivElement | null>(null);

  // Shared imperative progress refs read by Canvas 2D loops (zero React state updates)
  const atmosphereProgressRef = useRef<number>(0);
  const asciiMorphRef = useRef<number>(0);

  const baseStage = stages[0];

  const applyFrame = useCallback(
    (progress: number) => {
      const f = computeEvolutionFrame(progress, stages.length, currentLayout());

      atmosphereProgressRef.current = f.digitalAtmosphere;
      asciiMorphRef.current = f.asciiMorph;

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
      if (photoImg) {
        photoImg.style.opacity = String(f.photo.opacity);
        photoImg.style.setProperty('-webkit-mask-image', f.photo.maskImage);
        photoImg.style.setProperty('mask-image', f.photo.maskImage);
      }

      const proj = projectsRef.current;
      if (proj) {
        proj.style.opacity = String(f.projects.opacity);
        proj.style.transform = f.projects.transform;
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

  if (!baseStage) {
    return null;
  }

  const initial = computeEvolutionFrame(0, stages.length, 'desktop');

  if (reducedMotion) {
    return (
      <div ref={stageRootRef} className="evolution evolution--static" id="top">
        <section className="hero-static" aria-label="Introduction">
          <div className="evolution-canvas">
            <div className="lily-halo" aria-hidden="true" />
            <div className="wordmark-wrap">
              <Wordmark text={profile.heroWordmark} />
            </div>
            <LilyTransformFrame
              baseStage={baseStage}
              staticMode="photo-only"
            />
          </div>
          <h1 className="sr-only">{profile.heroWordmark}</h1>
        </section>

        <section
          id="projects"
          className="work work--static"
          aria-labelledby="projects-heading"
        >
          <div className="work__column">
            <ProjectsList projects={projects} />
          </div>
          <div
            className="work__static-lily"
            role="img"
            aria-label={stages[1]?.imageAlt ?? baseStage.imageAlt}
          >
            <LilyTransformFrame
              baseStage={baseStage}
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
          <div
            ref={haloRef}
            className="lily-halo"
            aria-hidden="true"
            style={{
              opacity: initial.halo.opacity,
              transform: initial.halo.transform,
            }}
          />

          <div className="wordmark-wrap">
            <Wordmark text={profile.heroWordmark} svgRef={wordmarkRef} />
          </div>

          <LilyTransformFrame
            baseStage={baseStage}
            frameRef={frameRef}
            photoImgRef={photoImgRef}
            stageRootRef={stageRootRef}
            asciiMorphRef={asciiMorphRef}
            initialFrameStyle={{
              opacity: initial.lily.opacity,
              transform: initial.lily.transform,
            }}
          />
        </div>

        <canvas
          ref={fgAtmosphereRef}
          className="atmosphere-canvas atmosphere-canvas--fg"
          aria-hidden="true"
        />

        <div ref={cueRef} className="scroll-cue" aria-hidden="true">
          <span className="scroll-cue__label">Scroll</span>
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
          }}
        >
          <ProjectsList projects={projects} />
        </div>
      </section>
    </div>
  );
}
