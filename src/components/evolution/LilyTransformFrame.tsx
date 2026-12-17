import type { CSSProperties, MutableRefObject, Ref, RefObject } from 'react';
import { tField, type Locale } from '../../i18n/translations.ts';
import type { LilyStageDefinition } from '../../types/portfolio.ts';
import type { NormalizedPointerState } from '../../hooks/usePointerParallax.ts';
import { AsciiLilyCanvas } from '../ascii/AsciiLilyCanvas.tsx';

export interface LilyTransformFrameProps {
  readonly baseStage: LilyStageDefinition;
  readonly locale: Locale;
  readonly frameRef?: Ref<HTMLDivElement>;
  readonly photoImgRef?: RefObject<HTMLImageElement | null>;
  readonly stageRootRef?: RefObject<HTMLElement | null>;
  readonly asciiMorphRef?: MutableRefObject<number>;
  readonly asciiWakeRef?: MutableRefObject<(() => void) | null>;
  readonly pointerStateRef?: MutableRefObject<NormalizedPointerState>;
  readonly asciiFallbackRef?: MutableRefObject<boolean>;
  /** Mode for reduced-motion static renders: 'photo-only' or 'ascii-only'. */
  readonly staticMode?: 'photo-only' | 'ascii-only';
  readonly initialFrameStyle?: CSSProperties;
}

/**
 * Pixel-registered 2720:1530 frame housing both:
 *  1. The natural pink lily photograph (silhouette-masked via `lily-mask.png` on
 *     its wrapper so `BAYASTAN` behind it is never occluded, and dynamically
 *     retreated outward on the `<img>` itself as ASCII crystallizes).
 *  2. The real Canvas 2D living ASCII lily (`AsciiLilyCanvas`), aligned 1:1.
 *
 * Spatial transforms (`translate3d`, `scale`) apply exclusively to `.lily-frame`
 * (and its outer parallax wrapper) so the photographic and ASCII representations
 * can never drift out of alignment.
 */
export function LilyTransformFrame({
  baseStage,
  locale,
  frameRef,
  photoImgRef,
  stageRootRef,
  asciiMorphRef,
  asciiWakeRef,
  pointerStateRef,
  asciiFallbackRef,
  staticMode,
  initialFrameStyle,
}: LilyTransformFrameProps) {
  const aspect = `${baseStage.width} / ${baseStage.height}`;
  const showPhoto = staticMode !== 'ascii-only';
  const showAscii = staticMode !== 'photo-only';

  return (
    <div
      ref={frameRef}
      className="lily-frame"
      style={{ aspectRatio: aspect, ...initialFrameStyle }}
    >
      {showPhoto ? (
        <div
          className="lily-photo-silhouette"
          style={{
            WebkitMaskImage: `url('${baseStage.maskSrc}')`,
            maskImage: `url('${baseStage.maskSrc}')`,
          }}
        >
          <img
            ref={photoImgRef}
            className="lily-photo"
            src={baseStage.imageSrc}
            alt={tField(baseStage.imageAlt, locale)}
            width={baseStage.width}
            height={baseStage.height}
            decoding="async"
            loading="eager"
            fetchPriority="high"
            draggable={false}
          />
        </div>
      ) : null}

      {showAscii ? (
        <AsciiLilyCanvas
          imageSrc={baseStage.imageSrc}
          maskSrc={baseStage.maskSrc}
          {...(stageRootRef ? { stageRootRef } : {})}
          {...(asciiMorphRef ? { morphProgressRef: asciiMorphRef } : {})}
          {...(asciiWakeRef ? { wakeRef: asciiWakeRef } : {})}
          {...(pointerStateRef ? { pointerStateRef } : {})}
          {...(asciiFallbackRef ? { fallbackActiveRef: asciiFallbackRef } : {})}
          {...(photoImgRef ? { photoFallbackElRef: photoImgRef } : {})}
          {...(staticMode === 'ascii-only'
            ? { staticMorphProgress: 1, animateShimmer: false }
            : { animateShimmer: true })}
        />
      ) : null}
    </div>
  );
}
