import type { CSSProperties } from 'react';
import type { ScrollQuote } from '../../types/portfolio.ts';
import { computeQuoteEnvelope } from './lilyMath.ts';

export interface QuoteOverlayProps {
  readonly quotes: readonly ScrollQuote[];
  readonly side: 'left' | 'right';
  readonly initialProgress: number;
  readonly reducedMotion: boolean;
  readonly onQuoteRef?: (id: string, element: HTMLElement | null) => void;
}

export function QuoteOverlay({
  quotes,
  side,
  initialProgress,
  reducedMotion,
  onQuoteRef,
}: QuoteOverlayProps) {
  const sideQuotes = quotes.filter((q) => q.side === side);

  return (
    <div
      className={`quote-zone quote-zone--${side}${
        reducedMotion ? ' quote-zone--reduced' : ''
      }`}
      aria-hidden={!reducedMotion}
    >
      {sideQuotes.map((quote) => {
        const initialEnv = computeQuoteEnvelope(initialProgress, quote);
        const style: CSSProperties = reducedMotion
          ? {
              opacity: 1,
              visibility: 'visible',
              transform: 'none',
            }
          : {
              opacity: initialEnv.opacity,
              visibility: initialEnv.visible ? 'visible' : 'hidden',
              transform: initialEnv.transform,
            };

        return (
          <figure
            key={quote.id}
            ref={(el) => onQuoteRef?.(quote.id, el)}
            className="scroll-quote"
            data-quote-id={quote.id}
            style={style}
          >
            <blockquote className="scroll-quote__text">
              &ldquo;{quote.text}&rdquo;
            </blockquote>
            {quote.caption ? (
              <figcaption className="scroll-quote__caption">
                // {quote.caption}
              </figcaption>
            ) : null}
          </figure>
        );
      })}
    </div>
  );
}
