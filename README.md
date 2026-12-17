# BAYASTAN — Evolution (Portfolio V2)

Cinematic, minimalist, scroll-driven personal website built around the progressive transformation of a natural pink lily into a futuristic technological lily on a pure `#000000` canvas.

## Concept & Narrative

1. **Scene 1 — Nature**: Fullscreen opening composition featuring the natural pink lily (`public/images/lily-nature.jpeg`) poised in front of the outlined uppercase wordmark **BAYASTAN**, paired with unobtrusive navigation and a minimal scroll cue.
2. **Scene 2 — Transformation**: As the visitor scrolls, **BAYASTAN** fades away while the natural lily transforms progressively into the technological lily (`public/images/lily-tech.jpeg`) through pixel-registered layers, an organic radial wavefront mask, and smooth crossfading—gliding from center stage to the right while revealing selected work on the left. All motion reverses smoothly when scrolling upward.
3. **Scene 3 — Technology**: The technological lily rests on the right beside an editorial **Selected work** list on the left. Visitors can also jump directly to `#projects` from the top navigation without scrubbing through the scroll runway.
4. **Editorial Sections**: Clean, readable **About**, **Skills**, and **Contact** sections styled with `Inter` for headings and prose and `JetBrains Mono` as a subtle technical accent.

## Tech Stack

- **Framework**: React 19 + TypeScript (`strict: true`) + Vite 6
- **Runtime Dependencies**: Strictly `react` and `react-dom`
- **Animation**: Zero-rerender `requestAnimationFrame` scroll engine mutating DOM refs (`translate3d`, `scale`, `opacity`, CSS `mask-image`) with `prefers-reduced-motion: reduce` static fallback
- **Extensibility**: Data-driven `LilyStageDefinition[]` stage registry (`src/data/lilyStages.ts`) and $N$-stage kinematics (`src/components/evolution/evolutionMath.ts`) ready for future variants (such as a `Frost` skiing scene)

## Local Development

Requires **Node.js >= 20** (tested with Node.js v22 LTS).

```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build
npm run preview
```

## Editable Content Placeholders

Personal biography, skills, projects, and contact links live in typed modules under `src/data/`:

- `src/data/profile.ts` — `ownerName`, `roleTagline`, `introSummary`, `aboutParagraphs`, `facts`, and `contacts`
- `src/data/projects.ts` — `slug`, `title`, `year`, `summary`, `stack`, `repoUrl`, and optional `liveUrl`
- `src/data/skills.ts` — `category` and `items`
- `src/data/lilyStages.ts` — ordered lily variant descriptors (`nature`, `tech`)
