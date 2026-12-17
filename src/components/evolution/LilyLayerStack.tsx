import type { CSSProperties, Ref } from 'react';
import type { LilyStageDefinition } from '../../types/portfolio.ts';
import { computeStageLayer } from './evolutionMath.ts';

export interface LilyLayerStackProps {
  readonly stages: readonly LilyStageDefinition[];
  readonly frameRef?: Ref<HTMLDivElement>;
  readonly onLayerRef?: (index: number, el: HTMLImageElement | null) => void;
  /** Index of the stage shown fully at first render (used by static/reduced layouts). */
  readonly initialStageIndex?: number;
  readonly initialFrameStyle?: CSSProperties;
  readonly className?: string;
}

/**
 * Pixel-registered stack of lily photographs. All stage images share one
 * 2720:1530 frame; spatial motion is applied only to the frame so layers can
 * never drift apart. The frame is silhouette-masked so text behind it shows
 * around the petals.
 */
export function LilyLayerStack({
  stages,
  frameRef,
  onLayerRef,
  initialStageIndex = 0,
  initialFrameStyle,
  className,
}: LilyLayerStackProps) {
  const first = stages[0];
  const aspect = first ? `${first.width} / ${first.height}` : '16 / 9';

  return (
    <div
      ref={frameRef}
      className={className ? `lily-frame ${className}` : 'lily-frame'}
      style={{ aspectRatio: aspect, ...initialFrameStyle }}
    >
      {stages.map((stage, index) => {
        const state =
          index === 0
            ? null
            : computeStageLayer(index <= initialStageIndex ? 1 : 0);
        const style: CSSProperties = state
          ? {
              opacity: state.opacity,
              WebkitMaskImage: state.maskImage,
              maskImage: state.maskImage,
            }
          : {};
        return (
          <img
            key={stage.id}
            ref={(el) => onLayerRef?.(index, el)}
            className="lily-layer"
            data-stage={stage.id}
            src={stage.imageSrc}
            alt={index === 0 ? stage.imageAlt : ''}
            aria-hidden={index === 0 ? undefined : true}
            width={stage.width}
            height={stage.height}
            decoding="async"
            loading="eager"
            fetchPriority={index === 0 ? 'high' : 'auto'}
            draggable={false}
            style={style}
          />
        );
      })}
    </div>
  );
}
