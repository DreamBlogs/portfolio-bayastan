import { useCallback, useRef } from 'react';
import type { ProfileData, ScrollQuote } from '../../types/portfolio.ts';
import { useReducedMotion } from '../../hooks/useReducedMotion.ts';
import { useScrollProgress } from '../../hooks/useScrollProgress.ts';
import {
  computeLilyFrame,
  computeQuoteEnvelope,
  LILY_LAYER_IDS,
  type LilyLayerId,
} from './lilyMath.ts';
import { LilySvg } from './LilySvg.tsx';
import { QuoteOverlay } from './QuoteOverlay.tsx';

export interface LilyStageProps {
  readonly profile: ProfileData;
  readonly quotes: readonly ScrollQuote[];
}

export function LilyStage({ profile, quotes }: LilyStageProps) {
  const reducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const progressReadoutRef = useRef<HTMLSpanElement | null>(null);
  const scrollHintRef = useRef<HTMLSpanElement | null>(null);

  const layerElementsRef = useRef<Partial<Record<LilyLayerId, SVGGElement | null>>>(
    {}
  );
  const quoteElementsRef = useRef<Record<string, HTMLElement | null>>({});
  const lastPercentRef = useRef<number>(-1);
  const lastCompleteStateRef = useRef<boolean>(false);

  const handleLayerRef = useCallback(
    (id: LilyLayerId, element: SVGGElement | null) => {
      layerElementsRef.current[id] = element;
    },
    []
  );

  const handleQuoteRef = useCallback(
    (id: string, element: HTMLElement | null) => {
      quoteElementsRef.current[id] = element;
    },
    []
  );

  const applyFrame = useCallback(
    (progress: number) => {
      const frame = computeLilyFrame(progress);

      for (const layerId of LILY_LAYER_IDS) {
        const el = layerElementsRef.current[layerId];
        if (!el) {
          continue;
        }
        const state = frame[layerId];
        el.style.transform = state.transform;
        el.style.opacity = String(state.opacity);
      }

      if (!reducedMotion) {
        for (const quote of quotes) {
          const el = quoteElementsRef.current[quote.id];
          if (!el) {
            continue;
          }
          const env = computeQuoteEnvelope(progress, quote);
          el.style.opacity = String(env.opacity);
          el.style.transform = env.transform;
          el.style.visibility = env.visible ? 'visible' : 'hidden';
        }
      }

      const pct = Math.round(progress * 100);
      if (pct !== lastPercentRef.current && progressReadoutRef.current) {
        lastPercentRef.current = pct;
        progressReadoutRef.current.textContent = `[bloom ${String(pct).padStart(
          3,
          '0'
        )}%]`;
      }

      const isComplete = progress >= 0.96;
      if (isComplete !== lastCompleteStateRef.current && scrollHintRef.current) {
        lastCompleteStateRef.current = isComplete;
        scrollHintRef.current.textContent = isComplete
          ? '[ bloom complete // scroll to explore ]'
          : '[ scroll down to open lily ]';
      }
    },
    [quotes, reducedMotion]
  );

  useScrollProgress({
    trackRef,
    viewportRef,
    disabled: reducedMotion,
    onProgressFrame: applyFrame,
  });

  const initialProgress = reducedMotion ? 1 : 0;

  return (
    <section
      id="introduction"
      ref={trackRef}
      aria-labelledby="intro-heading"
      className={`lily-stage-track${
        reducedMotion ? ' lily-stage-track--reduced' : ''
      }`}
    >
      <div ref={viewportRef} className="lily-stage-viewport">
        {/* Top minimal terminal status bar / Section 01 Introduction */}
        <header className="stage-topbar">
          <div className="stage-topbar__identity">
            <span className="section-index stage-topbar__index">
              01 // INTRODUCTION
            </span>
            <h1 id="intro-heading" className="stage-topbar__title">
              <span className="prompt-caret" aria-hidden="true">
                &gt;{' '}
              </span>
              {profile.ownerName}{' '}
              <span className="stage-topbar__role">// {profile.roleTagline}</span>
            </h1>
            <p className="stage-topbar__summary">{profile.introSummary}</p>
          </div>
          <div className="stage-topbar__telemetry" aria-hidden="true">
            <span ref={progressReadoutRef} className="stage-progress-readout">
              {reducedMotion ? '[bloom 100%]' : '[bloom 000%]'}
            </span>
          </div>
        </header>

        {/* Three-zone stage: Left quotes | Central Lily SVG | Right quotes */}
        <div className="stage-arena">
          <QuoteOverlay
            quotes={quotes}
            side="left"
            initialProgress={initialProgress}
            reducedMotion={reducedMotion}
            onQuoteRef={handleQuoteRef}
          />

          <div className="stage-lily-wrap">
            <LilySvg
              initialProgress={initialProgress}
              onLayerRef={handleLayerRef}
            />
          </div>

          <QuoteOverlay
            quotes={quotes}
            side="right"
            initialProgress={initialProgress}
            reducedMotion={reducedMotion}
            onQuoteRef={handleQuoteRef}
          />
        </div>

        {/* Accessible screen-reader transcript of scroll-revealed quotes when animated */}
        {!reducedMotion ? (
          <ul className="sr-only" aria-label="Bloom stage quotes">
            {quotes.map((quote) => (
              <li key={quote.id}>
                {quote.text}
                {quote.caption ? ` — ${quote.caption}` : ''}
              </li>
            ))}
          </ul>
        ) : null}

        {/* Minimal bottom scroll cue */}
        <footer className="stage-footer">
          <span ref={scrollHintRef} className="stage-scroll-cue">
            {reducedMotion
              ? '[ reduced motion active // static open bloom ]'
              : '[ scroll down to open lily ]'}
          </span>
        </footer>
      </div>
    </section>
  );
}
