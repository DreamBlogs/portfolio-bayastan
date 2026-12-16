import type { CSSProperties } from 'react';
import {
  computeLilyFrame,
  LILY_VIEWBOX,
  type LilyLayerId,
} from './lilyMath.ts';

export type LilyLayerElementMap = Partial<Record<LilyLayerId, SVGGElement | null>>;

export interface LilySvgProps {
  /**
   * Initial progress applied synchronously on render (e.g. 0 for closed bud,
   * 1 for reduced-motion open bloom). Continuous updates mutate refs directly.
   */
  readonly initialProgress?: number;
  /**
   * Callback invoked as each SVG <g> layer mounts/unmounts so the scroll engine
   * can cache direct DOM references without causing React state updates.
   */
  readonly onLayerRef?: (id: LilyLayerId, element: SVGGElement | null) => void;
  readonly className?: string;
}

const layerStyle = (transform: string, opacity: number): CSSProperties => ({
  transform,
  opacity,
});

export function LilySvg({
  initialProgress = 0,
  onLayerRef,
  className,
}: LilySvgProps) {
  const initialFrame = computeLilyFrame(initialProgress);

  const bindRef = (id: LilyLayerId) => (el: SVGGElement | null) => {
    onLayerRef?.(id, el);
  };

  return (
    <svg
      className={className ? `lily-svg ${className}` : 'lily-svg'}
      viewBox={`0 0 ${LILY_VIEWBOX.width} ${LILY_VIEWBOX.height}`}
      role="img"
      aria-labelledby="lily-svg-title lily-svg-desc"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="lily-svg-title">Animated Botanical Lily</title>
      <desc id="lily-svg-desc">
        High-contrast vector lily illustration composed of nine botanical layers
        that unfurl from a closed bud into full bloom as you scroll.
      </desc>

      {/* 1. Back layer: ASCII / polar botanical calibration reticle */}
      <g
        id="g-reticle"
        ref={bindRef('g-reticle')}
        className="lily-layer"
        style={layerStyle(
          initialFrame['g-reticle'].transform,
          initialFrame['g-reticle'].opacity
        )}
      >
        {/* Corner ASCII brackets */}
        <path
          d="M 44 68 L 44 52 L 60 52 M 356 68 L 356 52 L 340 52 M 44 412 L 44 428 L 60 428 M 356 412 L 356 428 L 340 428"
          fill="none"
          stroke="var(--color-muted)"
          strokeWidth="1"
        />
        {/* Polar bloom guide arc & axis ticks */}
        <circle
          cx="200"
          cy="226"
          r="138"
          fill="none"
          stroke="var(--color-muted)"
          strokeWidth="0.85"
          strokeDasharray="2 7"
        />
        <line
          x1="200"
          y1="62"
          x2="200"
          y2="82"
          stroke="var(--color-muted)"
          strokeWidth="0.9"
        />
        <line
          x1="46"
          y1="226"
          x2="62"
          y2="226"
          stroke="var(--color-muted)"
          strokeWidth="0.9"
        />
        <line
          x1="338"
          y1="226"
          x2="354"
          y2="226"
          stroke="var(--color-muted)"
          strokeWidth="0.9"
        />
        <text
          x="50"
          y="46"
          fill="var(--color-muted)"
          fontSize="9"
          letterSpacing="1.2"
        >
          SPEC // LILIUM.09
        </text>
        <text
          x="294"
          y="46"
          fill="var(--color-muted)"
          fontSize="9"
          letterSpacing="1.2"
        >
          PIVOT(200,330)
        </text>
      </g>

      {/* 2. Rear central tepal (12 o'clock crown petal) */}
      <g
        id="g-back-tepal"
        ref={bindRef('g-back-tepal')}
        className="lily-layer"
        style={layerStyle(
          initialFrame['g-back-tepal'].transform,
          initialFrame['g-back-tepal'].opacity
        )}
      >
        <path
          d="M 200 330 C 174 294, 156 226, 168 164 C 175 130, 190 108, 200 94 C 210 108, 225 130, 232 164 C 244 226, 226 294, 200 330 Z"
          fill="var(--bg-void)"
          stroke="var(--color-primary)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Midrib & subtle lateral venation */}
        <path
          d="M 200 324 L 200 108"
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="1"
          strokeDasharray="4 3"
        />
        <path
          d="M 200 266 C 188 232, 184 192, 188 152 M 200 266 C 212 232, 216 192, 212 152"
          fill="none"
          stroke="var(--color-muted)"
          strokeWidth="0.85"
        />
        {/* Botanical papillae speckles */}
        <circle cx="192" cy="242" r="1.3" fill="var(--color-accent)" />
        <circle cx="208" cy="238" r="1.3" fill="var(--color-accent)" />
        <circle cx="195" cy="220" r="1.1" fill="var(--color-primary)" />
        <circle cx="206" cy="214" r="1.1" fill="var(--color-primary)" />
      </g>

      {/* 3. Left outer sepal — peels outward first to -48deg */}
      <g
        id="g-outer-left"
        ref={bindRef('g-outer-left')}
        className="lily-layer"
        style={layerStyle(
          initialFrame['g-outer-left'].transform,
          initialFrame['g-outer-left'].opacity
        )}
      >
        <path
          d="M 200 330 C 172 302, 156 244, 164 178 C 169 142, 184 118, 197 104 C 206 122, 218 158, 218 206 C 218 258, 210 302, 200 330 Z"
          fill="var(--bg-void)"
          stroke="var(--color-primary)"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M 200 324 C 190 272, 188 198, 197 114"
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="1.05"
        />
        <path
          d="M 194 278 C 178 242, 175 198, 182 154"
          fill="none"
          stroke="var(--color-muted)"
          strokeWidth="0.8"
        />
        <circle cx="187" cy="252" r="1.2" fill="var(--color-accent)" />
        <circle cx="196" cy="236" r="1.1" fill="var(--color-primary)" />
      </g>

      {/* 4. Right outer sepal — mirrors left outer sepal to +48deg */}
      <g
        id="g-outer-right"
        ref={bindRef('g-outer-right')}
        className="lily-layer"
        style={layerStyle(
          initialFrame['g-outer-right'].transform,
          initialFrame['g-outer-right'].opacity
        )}
      >
        <path
          d="M 200 330 C 228 302, 244 244, 236 178 C 231 142, 216 118, 203 104 C 194 122, 182 158, 182 206 C 182 258, 190 302, 200 330 Z"
          fill="var(--bg-void)"
          stroke="var(--color-primary)"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M 200 324 C 210 272, 212 198, 203 114"
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="1.05"
        />
        <path
          d="M 206 278 C 222 242, 225 198, 218 154"
          fill="none"
          stroke="var(--color-muted)"
          strokeWidth="0.8"
        />
        <circle cx="213" cy="252" r="1.2" fill="var(--color-accent)" />
        <circle cx="204" cy="236" r="1.1" fill="var(--color-primary)" />
      </g>

      {/* 5. Left mid inner tepal — broadens and unfurls to -26deg */}
      <g
        id="g-mid-left"
        ref={bindRef('g-mid-left')}
        className="lily-layer"
        style={layerStyle(
          initialFrame['g-mid-left'].transform,
          initialFrame['g-mid-left'].opacity
        )}
      >
        <path
          d="M 200 330 C 170 298, 152 238, 162 174 C 168 138, 184 116, 198 102 C 212 120, 226 158, 224 210 C 222 262, 212 302, 200 330 Z"
          fill="var(--bg-void)"
          stroke="var(--color-primary)"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M 200 324 C 194 270, 192 198, 198 112"
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="1.1"
        />
        <path
          d="M 196 284 C 178 248, 174 202, 181 156 M 199 278 C 212 244, 214 204, 208 160"
          fill="none"
          stroke="var(--color-muted)"
          strokeWidth="0.8"
        />
        {/* Rich inner throat nectar-guide papillae */}
        <circle cx="186" cy="262" r="1.4" fill="var(--color-accent)" />
        <circle cx="192" cy="246" r="1.3" fill="var(--color-accent)" />
        <circle cx="183" cy="234" r="1.2" fill="var(--color-primary)" />
        <circle cx="203" cy="252" r="1.3" fill="var(--color-accent)" />
        <circle cx="195" cy="222" r="1.1" fill="var(--color-primary)" />
      </g>

      {/* 6. Right mid inner tepal — mirrors left mid tepal to +26deg */}
      <g
        id="g-mid-right"
        ref={bindRef('g-mid-right')}
        className="lily-layer"
        style={layerStyle(
          initialFrame['g-mid-right'].transform,
          initialFrame['g-mid-right'].opacity
        )}
      >
        <path
          d="M 200 330 C 230 298, 248 238, 238 174 C 232 138, 216 116, 202 102 C 188 120, 174 158, 176 210 C 178 262, 188 302, 200 330 Z"
          fill="var(--bg-void)"
          stroke="var(--color-primary)"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M 200 324 C 206 270, 208 198, 202 112"
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="1.1"
        />
        <path
          d="M 204 284 C 222 248, 226 202, 219 156 M 201 278 C 188 244, 186 204, 192 160"
          fill="none"
          stroke="var(--color-muted)"
          strokeWidth="0.8"
        />
        <circle cx="214" cy="262" r="1.4" fill="var(--color-accent)" />
        <circle cx="208" cy="246" r="1.3" fill="var(--color-accent)" />
        <circle cx="217" cy="234" r="1.2" fill="var(--color-primary)" />
        <circle cx="197" cy="252" r="1.3" fill="var(--color-accent)" />
        <circle cx="205" cy="222" r="1.1" fill="var(--color-primary)" />
      </g>

      {/* 7. Six radiating stamen filaments + #FF69B4 versatile anthers + central pistil */}
      <g
        id="g-stamens"
        ref={bindRef('g-stamens')}
        className="lily-layer"
        style={layerStyle(
          initialFrame['g-stamens'].transform,
          initialFrame['g-stamens'].opacity
        )}
      >
        {/* 6 arched filaments */}
        <path
          d="M 200 322 C 194 268, 172 214, 146 176
             M 200 322 C 196 266, 182 206, 166 162
             M 200 322 C 198 264, 192 204, 186 154
             M 200 322 C 202 264, 208 204, 214 154
             M 200 322 C 204 266, 218 206, 234 162
             M 200 322 C 206 268, 228 214, 254 176"
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        {/* Central pistil style */}
        <path
          d="M 200 324 L 200 138"
          fill="none"
          stroke="var(--color-white)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* 3-lobed lily stigma at apex of pistil */}
        <circle
          cx="200"
          cy="135"
          r="4.2"
          fill="var(--bg-void)"
          stroke="var(--color-accent)"
          strokeWidth="1.8"
        />
        <circle cx="197.5" cy="134" r="1.4" fill="var(--color-accent)" />
        <circle cx="202.5" cy="134" r="1.4" fill="var(--color-accent)" />
        <circle cx="200" cy="137.2" r="1.4" fill="var(--color-accent)" />

        {/* 6 versatile T-mounted hot-pink lily anthers */}
        <ellipse
          cx="145"
          cy="175"
          rx="7.5"
          ry="2.6"
          transform="rotate(-34 145 175)"
          fill="var(--color-accent)"
        />
        <ellipse
          cx="165"
          cy="161"
          rx="7.5"
          ry="2.5"
          transform="rotate(-22 165 161)"
          fill="var(--color-accent)"
        />
        <ellipse
          cx="185"
          cy="153"
          rx="7"
          ry="2.4"
          transform="rotate(-12 185 153)"
          fill="var(--color-accent)"
        />
        <ellipse
          cx="215"
          cy="153"
          rx="7"
          ry="2.4"
          transform="rotate(12 215 153)"
          fill="var(--color-accent)"
        />
        <ellipse
          cx="235"
          cy="161"
          rx="7.5"
          ry="2.5"
          transform="rotate(22 235 161)"
          fill="var(--color-accent)"
        />
        <ellipse
          cx="255"
          cy="175"
          rx="7.5"
          ry="2.6"
          transform="rotate(34 255 175)"
          fill="var(--color-accent)"
        />
      </g>

      {/* 8. Foreground central tepal — seals closed bud at p=0, curls forward at p=1 */}
      <g
        id="g-front-petal"
        ref={bindRef('g-front-petal')}
        className="lily-layer"
        style={layerStyle(
          initialFrame['g-front-petal'].transform,
          initialFrame['g-front-petal'].opacity
        )}
      >
        <path
          d="M 200 332 C 171 300, 162 242, 170 180 C 175 144, 188 120, 200 104 C 212 120, 225 144, 230 180 C 238 242, 229 300, 200 332 Z"
          fill="var(--bg-void)"
          stroke="var(--color-primary)"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        {/* Central midrib & lateral veins */}
        <path
          d="M 200 326 L 200 112"
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="1.2"
        />
        <path
          d="M 200 292 C 184 254, 178 206, 185 154 M 200 292 C 216 254, 222 206, 215 154"
          fill="none"
          stroke="var(--color-muted)"
          strokeWidth="0.9"
        />
        {/* Foreground throat papillae */}
        <circle cx="191" cy="276" r="1.4" fill="var(--color-accent)" />
        <circle cx="209" cy="276" r="1.4" fill="var(--color-accent)" />
        <circle cx="187" cy="258" r="1.3" fill="var(--color-accent)" />
        <circle cx="213" cy="258" r="1.3" fill="var(--color-accent)" />
        <circle cx="195" cy="244" r="1.2" fill="var(--color-primary)" />
        <circle cx="205" cy="244" r="1.2" fill="var(--color-primary)" />
      </g>

      {/* 9. Front layer: stem, lanceolate stem leaves, and receptacle calyx cup */}
      <g
        id="g-stem-calyx"
        ref={bindRef('g-stem-calyx')}
        className="lily-layer"
        style={layerStyle(
          initialFrame['g-stem-calyx'].transform,
          initialFrame['g-stem-calyx'].opacity
        )}
      >
        {/* Left stem leaf */}
        <path
          d="M 199 406 C 180 398, 160 384, 146 364 C 166 370, 186 384, 199 398 Z"
          fill="var(--bg-void)"
          stroke="var(--color-primary)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Right stem leaf */}
        <path
          d="M 201 422 C 220 414, 240 400, 254 380 C 234 386, 214 400, 201 414 Z"
          fill="var(--bg-void)"
          stroke="var(--color-primary)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Pedicel / main stem */}
        <path
          d="M 197 334 C 197 374, 196 418, 197 458 L 203 458 C 202 418, 203 374, 203 334 Z"
          fill="var(--bg-void)"
          stroke="var(--color-primary)"
          strokeWidth="1.5"
        />
        {/* Receptacle & 3-pointed calyx cup anchoring (200, 330) */}
        <path
          d="M 181 323 L 191 331 L 200 321 L 209 331 L 219 323 L 211 339 C 205 344, 195 344, 189 339 Z"
          fill="var(--bg-void)"
          stroke="var(--color-primary)"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
