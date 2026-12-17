# BAYASTAN — Spring to Digital

Cinematic, minimalist, scroll-driven personal portfolio combining a procedural spring sakura petal atmosphere with the scroll-synchronized metamorphosis of a natural pink lily into a living generative ASCII lily on a pure `#000000` canvas.

## Narrative & Visual Architecture

1. **Spring Atmosphere**: Pre-baked 3-DOF cleft cherry blossom (*sakura*) petals drift across background and foreground depth planes under an incommensurate multi-harmonic procedural wind simulation with occasional gentle gusts.
2. **Opening Scene (Nature)**: The natural pink lily (`public/images/lily-nature.jpeg`) stands centered in front of the outlined uppercase **BAYASTAN** wordmark (transparent fill, thin `#F2A0C5` pink hairline contour), silhouette-masked cleanly via `public/images/lily-mask.png`.
3. **Scroll-Driven Digital Transformation**: Scrolling smoothly fades out **BAYASTAN**, intensifies wind energy, dissolves falling sakura petals into wind-borne monospace ASCII glyphs, and progressively crystallizes the natural lily from its core out to its petal tips into real Canvas 2D ASCII characters while gliding rightward to reveal **Selected work** on the left. Scrolling upward reverses every phase continuously.
4. **Technology Scene (Living ASCII)**: The living ASCII lily rests on the right—sculpted from precomputed luminance, contour tangents, and a 15-shade pink/soft-white/muted-rose palette with calm travelling light shimmer—accompanied by sparse floating digital glyphs and readable editorial project entries on the left.
5. **Editorial Sections**: Clean, readable **About**, **Skills**, and **Contact** sections styled with self-hosted `Inter` and subtle `JetBrains Mono` accents.

## Tech Stack

- **Framework**: React 19 + TypeScript (`strict: true`) + Vite 6
- **Runtime Dependencies**: Strictly `react` and `react-dom`
- **Rendering**: Native CSS + Canvas 2D (`requestAnimationFrame`) with one-time ASCII precomputation, adaptive mobile density, automatic offscreen/`visibilitychange` pausing, and `prefers-reduced-motion: reduce` static fallback
- **Extensibility**: Declarative `LilyStageDefinition[]` registry (`src/data/lilyStages.ts`) and $N$-stage kinematics (`src/components/evolution/evolutionMath.ts`) ready for a future **Frost Lily** skiing scene

## Local Development

Requires **Node.js >= 20** (tested on Node.js v22 LTS).

```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build
npm run preview
```

## Editable Content Placeholders

- `src/data/profile.ts` — `ownerName`, `roleTagline`, `introSummary`, `aboutParagraphs`, `facts`, and `contacts`
- `src/data/projects.ts` — `slug`, `title`, `year`, `summary`, `stack`, `repoUrl`, and optional `liveUrl`
- `src/data/skills.ts` — `category` and `items`
- `src/data/lilyStages.ts` — ordered lily variant descriptors (`nature`, `ascii`)
