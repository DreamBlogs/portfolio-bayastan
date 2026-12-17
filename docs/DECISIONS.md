# Architectural Decision Records (ADR)

## ADR-001: Pure Static Frontend with Vite + React + TypeScript
- **Status**: Accepted
- **Decision**: Static SPA built with Vite 6, React 19, and TypeScript (`strict: true`), restricted to `react` and `react-dom` runtime dependencies.

## ADR-003: Zero-Rerender `requestAnimationFrame` Scroll Pipeline
- **Status**: Accepted
- **Decision**: Drive scroll progress via passive scroll listeners + exponential smoothing inside `requestAnimationFrame`, updating DOM refs and Canvas controllers imperatively without React `useState` re-renders.

## ADR-006: Placeholder-Only Data Isolation
- **Status**: Accepted
- **Decision**: Keep personal biography, skills, projects, and contact endpoints isolated in typed `src/data/` modules without inventing personal details.

## ADR-008: Editorial Visual Direction & Typography
- **Status**: Accepted
- **Decision**: Use `Inter` for expressive headings and editorial prose, `JetBrains Mono` for the ASCII lily grid, floating digital glyphs, and subtle metadata accents, and natural human-readable navigation (`Work`, `About`, `Skills`, `Contact`).

## ADR-009: Extensible Stage Registry for Future `Frost` Scene
- **Status**: Accepted
- **Decision**: Parameterize stage definitions (`src/data/lilyStages.ts`) and `computeEvolutionFrame` across $N \ge 2$ stages (`['nature', 'ascii']` today) so a future `Frost` skiing stage can be appended cleanly without rewriting the engine.

## ADR-010: Canvas 2D Procedural Sakura & Precomputed Living ASCII Lily (Supersedes ADR-007 Tech Photo Target)
- **Status**: Accepted
- **Context**: "Spring to Digital" replaces the static technological lily photograph target with a poetic metamorphosis from falling spring sakura petals and a natural pink lily into wind-borne digital characters and a living generative ASCII lily.
- **Decision**:
  1. Permit **Canvas 2D** (`requestAnimationFrame`) for two dedicated responsibilities:
     - `AtmosphereCanvas` (background + foreground depth planes) driven by an incommensurate multi-harmonic procedural wind simulation (`windSimulation.ts`) and pre-baked 3-DOF botanical sakura petal sprites (`sakuraSystem.ts`) that morph into sparse floating ASCII glyphs on scroll.
     - `AsciiLilyCanvas` driven by a one-time offscreen image sampler (`asciiSampler.ts`) that extracts luminance, contour tangents, and pink/white palette buckets from `lily-nature.jpeg` + `lily-mask.png`, rendered via palette-batched `fillText` calls (`asciiLilyRenderer.ts`) with a gentle travelling shimmer wave.
  2. Pause all Canvas loops via `IntersectionObserver` and `visibilitychange` when offscreen or hidden, and retain `public/images/lily-tech.jpeg` in the repository solely as a reference asset.
