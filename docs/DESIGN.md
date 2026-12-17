# Visual Design System — Spring to Digital

## 1. Visual Identity
- **Canvas**: Pure `#000000` background throughout.
- **Atmosphere & Depth**: Restrained, gallery-grade contrast—a subtle localized pink blush halo (`rgba(242, 160, 197, 0.085)` peak, smooth elliptical Gaussian decay) sits behind the flower without creating visible gradient rings or neon bloom, adapting tighter during digital crystallization.
- **Imperceptible Stem Dissolve**: `.lily-frame` applies a smooth vertical alpha dissolve (`100%` opaque across `0%..78.5%`, easing softly to `0%` at `99.8%`) so upper petals remain crisp while the cropped lower stem and leaves melt seamlessly into `#000000` across both photographic and ASCII layers.
- **Non-Intrusive Motion**: All particle, halo, and flower canvases run with `pointer-events: none` so navigation, text selection, and project controls remain effortless.

## 2. Color Palette

### UI & Editorial Tokens (`src/styles/tokens.css`)
| Token | Value | Contrast vs `#000000` | Role |
| :--- | :--- | :--- | :--- |
| `--bg-void` | `#000000` | Base | Global pure black background. |
| `--color-primary` | `#F2A0C5` | 10.7:1 (AAA) | `BAYASTAN` hairline outline, active nav indicator, links, eyebrow accents. |
| `--color-accent` | `#FAD1E6` | 14.8:1 (AAA) | Link hover state, wavefront highlight, focus interaction. |
| `--color-white` | `#FFFFFF` | 21.0:1 (AAA) | Primary headings, active navigation label, project titles. |
| `--color-body` | `#D4D4D8` | 13.9:1 (AAA) | Readable editorial prose and project summaries. |
| `--color-muted` | `#8E8E93` | 6.3:1 (AA+) | Metadata, years, secondary labels, resting navigation links. |

### Living ASCII Lily 15-Shade Ramp (`ASCII_PALETTE`)
Sampled natural lily pixels map into a curated 15-bucket pink/white tonal palette:
- **Specular Ridges & Light Blush**: `#FFFFFF`, `#FEEBF4`, `#FCD9EA`, `#F9C7DF`, `#F6B4D2`
- **Signature & Classic Lily Pinks**: `#F2A0C5`, `#EC9EC3`, `#DC8FB3`, `#C67B9E`
- **Vibrant Rose Stamen Accents**: `#FF9ACE`, `#FF78B7`
- **Muted Rose & Deep Mauve Foliage/Shadows**: `#AC6586`, `#8F516E`, `#744058`, `#5A3144`

## 3. Bilingual Typography (Latin & Cyrillic)
- **Editorial Headings & Body (`--font-sans`)**: Self-hosted `Inter` (`400`, `500`, `600`, `700`) with full Latin and Cyrillic WOFF2 subsets (`src/styles/fonts.css`).
- **ASCII Art, Floating Digital Glyphs, Language Toggle & Metadata (`--font-mono`)**: Self-hosted `JetBrains Mono` (`400`, `500`, Latin + Cyrillic subsets).

## 4. Responsive Navigation & Breakpoints
- **`>= 960px` (Desktop)**: Horizontal top navigation + `EN / RU` switcher; centered opening lily gliding rightward (`22vw`) beside the left-hand Selected Work showcase with hover/focus project previews.
- **`681px – 959px` (Tablet)**: Compact inline navigation + `EN / RU` switcher; stacked single-column Selected Work with tap-based preview and expandable detail toggles.
- **`<= 680px` (Mobile down to `320px`)**: Brand + `EN / RU` switcher + accessible `Menu / Меню` drawer button (`aria-expanded`, `Escape` dismissal, outside-tap close) ensuring zero horizontal overflow in both English and Russian.
