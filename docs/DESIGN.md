# Visual Design System — Spring to Digital

## 1. Visual Identity
- **Canvas**: Pure `#000000` background throughout.
- **Atmosphere**: Restrained, poetic, gallery-grade contrast—delicate sakura blush tones transitioning into luminous pink, soft-white, and muted-rose monospace ASCII art.
- **Non-Intrusive Motion**: All particle and flower canvases run with `pointer-events: none` so navigation, text selection, and project links remain effortless.

## 2. Color Palette

### UI & Editorial Tokens (`src/styles/tokens.css`)
| Token | Value | Contrast vs `#000000` | Role |
| :--- | :--- | :--- | :--- |
| `--bg-void` | `#000000` | Base | Global pure black background. |
| `--color-primary` | `#F2A0C5` | 10.7:1 (AAA) | `BAYASTAN` hairline outline, links, eyebrow accents. |
| `--color-accent` | `#FAD1E6` | 14.8:1 (AAA) | Link hover state, wavefront highlight, focus outline. |
| `--color-white` | `#FFFFFF` | 21.0:1 (AAA) | Primary headings and project titles. |
| `--color-body` | `#D4D4D8` | 13.9:1 (AAA) | Readable editorial prose and project summaries. |
| `--color-muted` | `#8E8E93` | 6.3:1 (AA+) | Metadata, years, secondary labels, navigation links. |

### Living ASCII Lily Shade Ramp
Sampled natural lily pixels map into a curated 16-bucket pink/white tonal palette so the entire ASCII flower—including shadowed petals, warm anthers, and muted foliage—stays strictly within harmonious pink, soft white, and muted pink tones:
- **Specular Highlights**: `#FFFFFF`, `#FFF3F8`, `#FCE4F0`
- **Lit Petal Surfaces**: `#F8C8E0`, `#F2A0C5`, `#EA8AB6`
- **Warm Stamen / Core Accents**: `#FF85BE`, `#F072AC`
- **Mid-Shadow & Muted Foliage**: `#C87A9D`, `#A45F7F`, `#824963`, `#613549`

### Sakura Petal Rendering
Pre-baked botanical sakura sprites feature a cleft V-notched apex, tapered base, and soft translucent radial blush (`#FFF2F7` -> `#F3A6C8` -> `#DF7BA9`), rendered across three depth-of-field blur tiers (far soft bokeh, mid sharp focus, near soft foreground bokeh).

## 3. Typography
- **Editorial Headings & Body (`--font-sans`)**: Self-hosted `Inter` (`400`, `500`, `600`, `700`).
- **ASCII Art, Floating Digital Glyphs & Technical Metadata (`--font-mono`)**: Self-hosted `JetBrains Mono` (`400`, `500`), ensuring an exact, uniform monospace character cell grid for the ASCII lily.
