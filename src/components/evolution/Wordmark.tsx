import { useId, type Ref } from 'react';

export interface WordmarkProps {
  readonly text: string;
  readonly svgRef?: Ref<SVGSVGElement>;
}

/**
 * Monumental outlined wordmark: transparent fill, single razor-thin pink
 * hairline contour (an SVG mask removes internal glyph-construction overlaps
 * on letters like A and N while keeping the letter interiors transparent).
 */
export function Wordmark({ text, svgRef }: WordmarkProps) {
  const maskId = useId();

  return (
    <svg
      ref={svgRef}
      className="wordmark"
      viewBox="0 0 1000 180"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-40" y="-40" width="1080" height="260">
          <rect x="-40" y="-40" width="1080" height="260" fill="#ffffff" />
          <text
            x="500"
            y="138"
            textAnchor="middle"
            textLength="980"
            lengthAdjust="spacingAndGlyphs"
            className="wordmark__mask-glyphs"
          >
            {text}
          </text>
        </mask>
      </defs>

      <text
        x="500"
        y="138"
        textAnchor="middle"
        textLength="980"
        lengthAdjust="spacingAndGlyphs"
        mask={`url(#${maskId})`}
        className="wordmark__text"
      >
        {text}
      </text>
    </svg>
  );
}
