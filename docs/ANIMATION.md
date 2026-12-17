# Lily Transformation & Scroll Choreography — Portfolio V2

## 1. Scroll Timeline Geometry
Scenes 1, 2, and 3 share a unified container (`.evolution-experience`):
- **Sticky Visual Canvas (`.evolution-sticky`)**: `position: sticky; top: 0; height: 100svh; overflow: hidden;`
  - Layer 1 (`z-index: 1`): Monumental `BAYASTAN` outlined SVG wordmark.
  - Layer 2 (`z-index: 2`): Masked `LilyLayerStack` (`lily-nature.jpeg` + `lily-tech.jpeg`, silhouette-masked via `/images/lily-mask.png` so `BAYASTAN` sits cleanly **behind** the petals and leaves with zero black-rectangle occlusion).
  - Layer 3 (`z-index: 3`): Minimal bottom scroll indicator (`Scroll`).
- **Transformation Runway (`.evolution-runway`)**: `height: 220vh` desktop (`175vh` mobile).
  - Normalized transformation progress $p \in [0, 1]$ is measured over this runway (`0` at page top -> `1.0` when `.evolution-projects` enters its reading zone).
  - Because `#projects` sits immediately after `.evolution-runway` inside `.evolution-experience`, clicking `Work` (`href="#projects"`) jumps directly to $p = 1.0$ where the technological lily is already poised on the right and all projects are immediately readable on the left.

## 2. Continuous Phase Map ($p \in [0, 1]$)

| Element | Active $p$ Range | Behavior (`start -> end`) | Reversibility |
| :--- | :--- | :--- | :--- |
| **`BAYASTAN` Wordmark** | `0.03 -> 0.36` | `opacity: 1 -> 0`, `scale(1 -> 0.965)`, `translateY(0 -> -18px)` | Restores to `opacity: 1` at `p = 0`. |
| **Scroll Indicator** | `0.00 -> 0.16` | `opacity: 1 -> 0`, `translateY(0 -> 10px)` | Reappears cleanly at top of Scene 1. |
| **Tech Lily Mask Wavefront** | `0.10 -> 0.86` | Radial/organic mask centered at `(50%, 46%)` expands inner core `-22% -> 88%` and outer feathered rim `0% -> 118%`, paired with smooth opacity ramp `0 -> 1` | Contracts smoothly back into natural lily when scrolling up. |
| **Wavefront Shimmer Crest** | `0.12 -> 0.84` | Subtle soft-pink specular ring rides along the active mask boundary, fading to `0` at `p = 0` and `p >= 0.86` | Reverses along the exact wavefront radius. |
| **Lily Spatial Glide (Desktop)** | `0.20 -> 0.88` | `translate3d(0vw -> 22vw, 0, 0) scale(1.0 -> 0.92)` | Returns smoothly to dead center (`0vw`). |
| **Lily Spatial Settle (Mobile)** | `0.20 -> 0.88` | `translate3d(0, 0svh -> -12svh, 0) scale(1.0 -> 0.90)` | Returns smoothly to center (`0svh`). |
| **Projects Column Entrance** | `0.58 -> 0.96` | `opacity: 0 -> 1`, `translate3d(0, 24px -> 0px, 0)` | Fades gently out as user scrolls back up into Scene 2/1. |

## 3. Zero-Misalignment Image Registration
1. Both `lily-nature.jpeg` and `lily-tech.jpeg` share identical native dimensions (`2720 x 1530`, `16:9`).
2. Both `<img>` nodes sit inside a single shared `.lily-frame` wrapper (`aspect-ratio: 2720 / 1530`, `position: relative`) with `position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain`.
3. Spatial motion (`translate3d`, `scale`) is applied **exclusively to `.lily-frame`**, never independently to individual `<img>` elements—making relative drift, jumping, or ghosting between nature and tech layers physically impossible.
4. Outer background removal uses `mask-image: url('/images/lily-mask.png')` (`mask-size: 100% 100%`) on `.lily-frame`, eliminating subtle JPEG studio vignette edges against `#000000` while preserving 100% of original photographic pixels inside the lily and leaves.

## 4. Progressive Technological Mask Formula
To avoid a flat threshold swap or ghosted 50/50 double-exposure look, each transition stage $k \to k+1$ combines a feathered radial wavefront mask with an eased presence curve:
```css
/* Applied dynamically via DOM ref on the incoming stage layer */
-webkit-mask-image: radial-gradient(
  ellipse 85% 95% at 50% 46%,
  #000000 var(--reveal-inner, -22%),
  rgba(0, 0, 0, 0.65) var(--reveal-mid, -11%),
  transparent var(--reveal-outer, 0%)
);
```
- At $t = 0$: `inner = -24%`, `outer = 0%`, `opacity = 0` (100% natural lily).
- At $t = 0.5$: `inner = 32%`, `mid = 46%`, `outer = 60%`, `opacity = 0.92` (the heart, stamens, and inner petal circuitry are vividly technological while outer petal tips and lower green leaves are mid-metamorphosis!).
- At $t = 1.0$: `inner = 105%`, `outer = 130%`, `opacity = 1` (mask fully open; 100% technological lily).

## 5. Reduced-Motion Accessibility (`prefers-reduced-motion: reduce`)
- Collapses the long `220vh` scroll-scrubbing runway into a direct static editorial layout:
  - **Opening Hero**: Fullscreen static Scene 1 showing the natural lily in front of `BAYASTAN`.
  - **Selected Work**: Static two-column Scene 3 showing the technological lily poised on the right beside the Selected Work list on the left—zero continuous scroll parallax or sweeping masks.
