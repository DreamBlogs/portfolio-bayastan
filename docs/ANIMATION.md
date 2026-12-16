# Lily Bloom & Quote Animation Specification

## 1. Scroll Track Geometry
- **Outer Track (`LilyStage`)**: Vertical container with `height: 360vh` on desktop (`280vh` on mobile `< 768px`).
- **Sticky Viewport**: Inner stage with `position: sticky; top: 0; height: 100svh` (`100dvh` fallback) centered on `#000000`.
- **Normalized Target Progress**:
  ```ts
  const scrollable = Math.max(1, trackHeight - viewportHeight);
  const rawProgress = (window.scrollY - trackTop) / scrollable;
  const targetProgress = Math.min(1, Math.max(0, rawProgress));
  ```

## 2. Frame-Rate Independent Smoothing & Idle Shutoff
Discrete mouse-wheel ticks can look stepped without light interpolation, while trackpads emit smooth deltas.
- Inside `requestAnimationFrame(now)`:
  ```ts
  const dt = Math.min(64, now - lastTime);
  const factor = 1 - Math.pow(1 - 0.18, dt / 16.667);
  current += (target - current) * factor;

  if (Math.abs(target - current) < 0.0005) {
    current = target;
    applyFrame(current);
    rafId = null; // Stop loop completely: 0% idle CPU
    return;
  }
  applyFrame(current);
  rafId = requestAnimationFrame(tick);
  ```
- **Reversibility**: Because `applyFrame(p)` is a pure deterministic function of `p`, scrolling upward decreases `target`, smoothly reversing every petal angle, scale, stamen reveal, and quote opacity along the exact same curve.

## 3. SVG Coordinate System & Visual Styling
- **Canonical `viewBox`**: `0 0 400 480`
- **Primary Pivot (Receptacle Base)**: `(200, 330)` — all rotating petal `<g>` layers anchor their SVG transform origin at `200px 330px` (`transform-box: view-box; transform-origin: 200px 330px`).
- **Occlusion & Aesthetics**:
  - Petals use solid `--bg-void` (`#000000`) fill with crisp `1.5px–2px` `--color-primary` (`#F2A0C5`) vector strokes (`vector-effect: non-scaling-stroke` optional if uniform scaling only).
  - Solid `#000000` fills naturally occlude back layers without requiring clipping masks or expensive alpha compositing.
  - Inner botanical details (nectar guides, midribs, stipple dots) use `--color-primary` (`#F2A0C5`) and `--color-muted` (`#777777`); anther tips use `--color-accent` (`#FF69B4`).

## 4. Layered SVG Anatomy & Kinematic Phases

Layers are ordered back-to-front in the SVG DOM:

| DOM Order | Group ID | `p` Interval | Transform (`p_start -> p_end`) | Botanical Role |
| :--- | :--- | :--- | :--- | :--- |
| 1 (Back) | `g-reticle` | `0.00 -> 1.00` | `opacity: 0.25 -> 0.55` | Subtle ASCII/crosshair calibration ticks framing the flower. |
| 2 | `g-back-tepal` | `0.10 -> 0.75` | `translateY(14px -> -10px) scaleX(0.72 -> 1.0)` | Central rear tepal rising and widening behind the core. |
| 3 | `g-outer-left` | `0.04 -> 0.68` | `rotate(0deg -> -44deg) scaleX(0.82 -> 1.0)` | Left outer sepal peeling away first from the closed bud. |
| 4 | `g-outer-right` | `0.04 -> 0.68` | `rotate(0deg -> +44deg) scaleX(0.82 -> 1.0)` | Right outer sepal mirroring left outer sepal. |
| 5 | `g-mid-left` | `0.18 -> 0.84` | `rotate(0deg -> -25deg) scaleX(0.86 -> 1.0)` | Left inner petal unfurling to reveal inner throat stippling. |
| 6 | `g-mid-right` | `0.18 -> 0.84` | `rotate(0deg -> +25deg) scaleX(0.86 -> 1.0)` | Right inner petal mirroring left inner petal. |
| 7 | `g-stamens` | `0.42 -> 0.96` | `scaleY(0.35 -> 1.0)`, outer filaments fan `0deg -> ±18deg`, `opacity: 0 -> 1` | 6 filaments + `#FF69B4` anthers + central pistil emerging from throat. |
| 8 | `g-front-petal` | `0.26 -> 0.92` | `scaleY(1.0 -> 0.68) scaleX(0.84 -> 1.08) translateY(0px -> 12px)` | Foreground lip curling forward/downward toward viewer (2.5D foreshortening). |
| 9 (Front) | `g-stem-calyx` | `0.00 -> 1.00` | Static base (`translateY(0 -> 2px)`) | Stem and calyx cup anchoring all petal bases cleanly. |

### Math Helpers (`lilyMath.ts`)
```ts
export const clamp = (v: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, v));

export const remap = (p: number, start: number, end: number): number =>
  clamp((p - start) / (end - start), 0, 1);

export const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
```

## 5. Quote Synchronization Strategy
Quotes are defined in `src/data/quotes.ts` with non-overlapping per-side windows so left and right flanks remain uncluttered:

```ts
export interface ScrollQuote {
  id: string;
  side: 'left' | 'right';
  start: number; // e.g. 0.12
  end: number;   // e.g. 0.44
  text: string;  // Placeholder until owner provides quotes
}
```

### Trapezoidal Visibility Envelope
For a quote spanning `[start, end]` with fade margin `m = 0.08`:
- **Below `start` or above `end`**: `opacity: 0`, `visibility: hidden` (prevents screen-reader/pointer ghost interactions when invisible).
- **Fade-in `[start, start + m]`**: `opacity` interpolates `0 -> 1`; `translate3d(0, 8px -> 0px, 0)`.
- **Plateau `[start + m, end - m]`**: `opacity: 1`; `translate3d(0, 0, 0)`.
- **Fade-out `[end - m, end]`**: `opacity` interpolates `1 -> 0`; `translate3d(0, 0px -> -8px, 0)`.
- *(Optional final quote)*: If `holdAtEnd: true`, remains visible at `p = 1.0` as the user scrolls out of the sticky stage.

## 6. Performance & Accessibility Rules
1. **GPU-Only Properties**: Never animate `d`, `stroke-width`, `filter`, `top`, `left`, or `height` during scroll. Use `transform` and `opacity` exclusively.
2. **Avoid Forced `will-change` Overuse**: Apply `will-change: transform` only to the active animated `<g>` groups while the `LilyStage` intersects the viewport (`IntersectionObserver`), releasing layer memory once scrolled past.
3. **`prefers-reduced-motion: reduce`**:
   - Bypass `rAF` lerp smoothing.
   - Render the lily immediately in its open bloom posture (`p = 1.0`) and render the stage quotes in clean static visibility (or collapse track height to `auto`) so motion-sensitive users experience zero parallax/rotation sweep while retaining 100% of the visual art and text.
