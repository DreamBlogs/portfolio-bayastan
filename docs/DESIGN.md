# Visual Design System — Portfolio V2

## 1. Aesthetic Direction
- **Cinematic & Editorial**: Pure `#000000` void canvas, soft pink accents, monumental display typography, and generous negative space.
- **Photographic Centerpiece**: The natural and technological pink lilies remain the unmistakable focal anchor across Scenes 1–3.
- **Restrained Chrome**: Minimal navigation, hairline dividers (`rgba(242, 160, 197, 0.16)` / `#262626` structural rules), zero generic portfolio cards, zero heavy boxes, and zero decorative clutter.

## 2. Color Tokens (`src/styles/tokens.css`)

| Token | Value | Contrast vs `#000000` | Role |
| :--- | :--- | :--- | :--- |
| `--bg-void` | `#000000` | 1.0:1 | Pure black page and stage canvas. |
| `--color-primary` | `#F2A0C5` | **10.7:1** (AAA) | `BAYASTAN` hairline outline, interactive links, active highlights, subtle technical accents. |
| `--color-accent` | `#FAD1E6` | **14.8:1** (AAA) | Hover luminance, transformation wavefront highlight, focus-visible ring. |
| `--color-white` | `#FFFFFF` | **21.0:1** (AAA) | Primary editorial headings and project titles. |
| `--color-body` | `#D4D4D8` | **13.9:1** (AAA) | Long-form body copy and project descriptions for comfortable reading on pure black. |
| `--color-muted` | `#8E8E93` | **6.3:1** (AA+) | Secondary labels, years, subtle navigation items, scroll hint. |
| `--border-hairline` | `rgba(242, 160, 197, 0.18)` | Decorative rule | Delicate editorial section and project separators. |

## 3. Typography
- **Primary Editorial Sans (`--font-sans`)**: `'Inter', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif` (self-hosted WOFF2 subsets `400`, `500`, `600`, `700` for Latin & Cyrillic).
  - Used for navigation, section headings, project titles, and all body prose.
- **Technical Accent Mono (`--font-mono`)**: `'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace` (self-hosted WOFF2 subsets `400`, `500`).
  - Used sparingly for project years, technology stack tags, and subtle scene captions.
- **Hero Wordmark (`BAYASTAN`)**:
  - Rendered via crisp inline `<svg>` uppercase display lettering spanning `min(92vw, 1280px)`, `fill: transparent`, `stroke: var(--color-primary)`, `stroke-width: 1.25px` (`vector-effect: non-scaling-stroke`), positioned at `z-index: 1` directly behind the masked lily photograph (`z-index: 2`).

## 4. Spatial Composition & Responsive Adaptation

### Desktop (`>= 960px`)
- **Top Navigation**: Fixed minimal bar (`padding: 1.5rem 3rem`) with subtle `Bayastan` home link on left and `Work`, `About`, `Skills`, `Contact` on right.
- **Scene 1 (Nature)**: Centered natural lily (`width: min(76vw, 980px)` in 16:9 frame) overlapping in front of the centered `BAYASTAN` outlined wordmark; minimal `Scroll` indicator at bottom center.
- **Scene 2 -> Scene 3 (Transformation -> Technology)**:
  - The lily translates smoothly to the right (`translateX(22vw) scale(0.92)`), resting cleanly in the right half of the viewport.
  - On the left half (`max-width: 34rem`, `padding-left: clamp(2rem, 6vw, 5rem)`), the **Selected Work** editorial list fades/glides into view and scrolls naturally while the technological lily remains sticky on the right.

### Mobile & Tablet (`< 960px`)
- **Scene 1**: Fullscreen centered natural lily sized generously (`width: min(118vw, 680px)`) in front of `BAYASTAN` (`width: 92vw`), keeping petals prominent on portrait screens.
- **Scene 2 -> Scene 3**: Rather than pushing the lily off-screen horizontally on narrow viewports, the lily transforms from nature to technology in center alignment while gently rising/scaling slightly (`translateY(-14svh) scale(0.88)` with subtle atmospheric dimming behind the lower gradient zone or clean vertical handoff) so the **Selected Work** editorial list below/over remains 100% legible at full mobile column width (`padding-inline: 1.5rem`) with zero horizontal overflow.
