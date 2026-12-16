# Visual Design System

## 1. Aesthetic Principles
- **Void-first minimalism**: Pure `#000000` background everywhere; the screen boundary disappears into negative space.
- **Strict monospace**: Every character—headings, quotes, terminal prompts, body text, and metadata—uses monospace typography.
- **Anti-chrome**: No cards, no rounded containers, no drop shadows, no CSS gradients, and no decorative borders.
- **ASCII structural cues**: Visual separation relies on generous whitespace reinforced sparingly by plain characters (`//`, `>`, `---`, `[01]`, `│`, `+`).

## 2. Color Palette & Accessibility Contrast
All colors are defined exclusively as CSS Custom Properties in `src/styles/tokens.css`.

| Token | Hex | Contrast vs `#000000` | WCAG Rating | Permitted Usage |
| :--- | :--- | :--- | :--- | :--- |
| `--bg-void` | `#000000` | 1.0:1 | Base | Global page, stage, and terminal background; opaque petal occlusion fills. |
| `--color-primary` | `#F2A0C5` | **10.7:1** | AAA | Lily petal strokes/fills, section indices, prompt labels, primary accents. |
| `--color-accent` | `#FF69B4` | **7.5:1** | AAA | Terminal cursor, active focus indicators, lily stamen/core highlights, link hover states. |
| `--color-white` | `#FFFFFF` | **21.0:1** | AAA | Primary headings, body copy, quote text, user-typed terminal input. |
| `--color-muted` | `#777777` | **4.68:1** | AA | Timestamps, command hints, ASCII dividers, secondary captions. |

> **Accessibility Rule**: Never darken `--color-muted` below `#767676` for readable text, as `#777777` sits just above the WCAG AA 4.5:1 threshold against `#000000`. Avoid lowering text opacity when dimming; use `--color-muted` instead so contrast remains predictable.

## 3. Typography
- **Font Families**:
  - `--font-mono-ui`: `'JetBrains Mono', 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` (used for terminal I/O, headings, navigation, metadata, and ASCII markers).
  - `--font-mono-prose`: `'IBM Plex Mono', 'JetBrains Mono', ui-monospace, monospace` (used for quotes and longer section prose).
- **Font Loading**:
  - Prefer self-hosted subsetted `.woff2` files (`Regular 400`, `Medium 500`, `Italic 400` for quotes) preloaded in `index.html` to eliminate Cumulative Layout Shift (CLS) caused by character-width (`ch`) differences.
- **Type Scale (Fluid / Rem)**:
  - `--text-xs`: `0.75rem` (`12px`) — ASCII coordinates, scroll progress indicator, subtle hints.
  - `--text-sm`: `0.875rem` (`14px`) — Secondary metadata, terminal timestamps, tags.
  - `--text-base`: `1rem` (`16px`) — Body prose, terminal input (`>= 16px` prevents iOS Safari auto-zoom on focus).
  - `--text-lg`: `1.125rem` (`18px`) — Flanking bloom quotes, project titles.
  - `--text-xl`: `clamp(1.25rem, 2.2vw, 1.75rem)` — Section headers (`01 // INTRODUCTION`).
- **Measure**: Constrain prose lines to `60ch–68ch` (`line-height: 1.65`) for comfortable reading on high-contrast black.

## 4. Spatial System & Responsive Layout

### Spacing Rhythm
- Section vertical padding: `clamp(5rem, 12vh, 9rem)` to preserve generous negative space.
- Content max-width: `72rem` (`1152px`) centered container for the bloom stage; `68ch` aligned column for reading sections and terminal log.

### Desktop Bloom Stage (`>= 768px`)
```text
+-----------------------------------------------------------------------+
| > [OWNER_NAME] // portfolio                              [scroll 00%] |
|                                                                       |
|   "Left quote appears          (  LILY   )                            |
|    in negative space."         (  SVG    )          "Right quote      |
|                                (  STAGE  )           balances stage." |
|                                     |                                 |
|                              [ scroll down ]                          |
+-----------------------------------------------------------------------+
```
- Three-zone CSS grid inside a `100dvh` sticky viewport:
  - Left quote column: `minmax(18ch, 26ch)`, right-aligned or left-aligned with ample gutter.
  - Center lily stage: `minmax(260px, 440px)`, aspect-ratio `1 / 1.15`, dead center.
  - Right quote column: `minmax(18ch, 26ch)`.

### Mobile Bloom Stage (`< 768px`)
- Side-by-side columns collapse into a vertical three-row `100svh` sticky flex/grid container:
  1. **Top header + upper quote slot** (reserved min-height `4.5rem` so appearing quotes never push the flower).
  2. **Centered lily SVG** (`width: min(74vw, 300px)`).
  3. **Lower quote slot + minimal scroll hint** (reserved min-height `4.5rem`).
- Quotes alternate between upper and lower reserved slots (or render in a single dedicated quote slot) so text **never overlaps** lily petals on narrow screens.

## 5. Interactive States & Focus
- **Links**: Underlined or prefixed with `->`, default `--color-primary`, hover/focus `--color-accent`.
- **Keyboard Focus**: `:focus-visible` renders a sharp `1px solid var(--color-accent)` outline with `4px` offset (no blurred glow rings).
- **Terminal Cursor**: Solid block cursor (`█` or `0.6ch` block) in `--color-accent` blinking via step animation (`steps(2, start)`), pausing solid while typing or when `prefers-reduced-motion: reduce` is active.
