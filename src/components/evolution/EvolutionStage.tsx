import { useCallback, useRef } from 'react';
import type {
  LilyStageDefinition,
  ProfileData,
  ProjectEntry,
} from '../../types/portfolio.ts';
import { useReducedMotion } from '../../hooks/useReducedMotion.ts';
import { useScrollProgress } from '../../hooks/useScrollProgress.ts';
import {
  computeEvolutionFrame,
  LAYOUT_BREAKPOINT_PX,
  type EvolutionLayout,
} from './evolutionMath.ts';
import { LilyLayerStack } from './LilyLayerStack.tsx';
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

/** Mobile: progress completes while the projects sheet top sits at ~half viewport. */
const endViewportRatio = (): number => (currentLayout() === 'mobile' ? 0.5 : 0);

/**
 * Scenes 1–3 in one sticky composition:
 *  1. Nature — natural lily in front of the outlined wordmark.
 *  2. Transformation — wordmark fades, tech lily is revealed by a mask
 *     wavefront, flower glides right, projects column rises on the left.
 *  3. Technology — tech lily rests on the right beside the selected work.
 */
export function EvolutionStage({ profile, stages, projects }: EvolutionStageProps) {
  const reducedMotion = useReducedMotion();
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<SVGSVGElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const projectsRef = useRef<HTMLDivElement | null>(null);
  const layerRefs = useRef<(HTMLImageElement | null)[]>([]);

  const handleLayerRef = useCallback((index: number, el: HTMLImageElement | null) => {
    layerRefs.current[index] = el;
  }, []);

  const applyFrame = useCallback(
    (progress: number) => {
      const f = computeEvolutionFrame(progress, stages.length, currentLayout());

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
      for (let i = 1; i < f.layers.length; i += 1) {
        const el = layerRefs.current[i];
        const layer = f.layers[i];
        if (!el || !layer) continue;
        el.style.opacity = String(layer.opacity);
        el.style.setProperty('-webkit-mask-image', layer.maskImage);
        el.style.setProperty('mask-image', layer.maskImage);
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

  const initial = computeEvolutionFrame(0, stages.length, 'desktop');
  const lastStageIndex = Math.max(0, stages.length - 1);

  if (reducedMotion) {
    return (
      <div className="evolution evolution--static" id="top">
        <section className="hero-static" aria-label="Introduction">
          <div className="evolution-canvas">
            <div className="wordmark-wrap">
              <Wordmark text={profile.heroWordmark} />
            </div>
            <LilyLayerStack stages={stages.slice(0, 1)} />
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
          <div className="work__static-lily" aria-hidden="true">
            <LilyLayerStack stages={stages} initialStageIndex={lastStageIndex} />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="evolution" id="top">
      <div className="evolution-sticky">
        <div className="evolution-canvas">
          <div className="wordmark-wrap">
            <Wordmark text={profile.heroWordmark} svgRef={wordmarkRef} />
          </div>
          <LilyLayerStack
            stages={stages}
            frameRef={frameRef}
            onLayerRef={handleLayerRef}
            initialFrameStyle={{
              opacity: initial.lily.opacity,
              transform: initial.lily.transform,
            }}
          />
        </div>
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
