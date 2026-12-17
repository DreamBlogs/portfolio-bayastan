# AGENTS.md — Repository Guidelines for AI Agents (Spring to Digital)

## 1. Canonical Documentation
Before writing or modifying code, read the relevant specification in `docs/`:
- [`docs/PROJECT.md`](docs/PROJECT.md) — "Spring to Digital" vision, sakura atmosphere, living ASCII lily, editorial sections, and future `Frost` scene extensibility.
- [`docs/DESIGN.md`](docs/DESIGN.md) — Pure black & soft-pink editorial palette, `Inter` + `JetBrains Mono` typography, ASCII pink shade ramp, and responsive layout.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Responsibility boundaries (Wind simulation, Sakura particle system, ASCII lily sampler/renderer, Scroll controller, Scene layout).
- [`docs/ANIMATION.md`](docs/ANIMATION.md) — Procedural wind harmonics, petal-to-ASCII particle morphing, precomputed living ASCII lily wavefront, and reduced-motion behavior.
- [`docs/TASKS.md`](docs/TASKS.md) — Acceptance criteria and deterministic + browser verification checks.
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — Architectural Decision Records.

## 2. Non-Negotiable Constraints
1. **Visual Assets & Real Living ASCII**:
   - Use `public/images/lily-nature.jpeg` (`2720x1530`) for the opening natural lily, masked cleanly against `#000000` via `public/images/lily-mask.png` so the outlined `BAYASTAN` wordmark behind the flower is never occluded by the image's black background rectangle.
   - Render the transformed lily using **real monospace ASCII characters** on Canvas 2D sampled from `lily-nature.jpeg` luminance, color, and contour gradients—never a static raster image pretending to be ASCII.
   - `public/images/lily-tech.jpeg` remains in the repository solely as a historical reference asset.
2. **Permitted Stack & Minimal Dependencies**:
   - React 19 + TypeScript (`strict: true`) + Vite 6 + Native CSS + **Canvas 2D** (`requestAnimationFrame`).
   - Runtime `dependencies` in `package.json` remain strictly `react` and `react-dom`. Do not introduce Three.js, WebGL, GSAP, Framer Motion, or CSS frameworks.
3. **Performance & Lifecycle Discipline**:
   - Precompute ASCII cell luminance, color buckets, and characters once per resolution tier—never sample `getImageData` inside the animation loop.
   - Never store continuous scroll progress in React `useState`.
   - Use adaptive particle counts and ASCII grid resolutions on mobile viewports.
   - Pause Canvas `requestAnimationFrame` loops automatically when `document.hidden` is true or when the evolution stage scrolls out of the viewport.
   - Honor `prefers-reduced-motion: reduce` and keep Projects (`#projects`) directly accessible via navigation without completing the scroll animation.
4. **No Invented Personal Content**:
   - Preserve existing typed portfolio data in `src/data/`; do not fabricate personal biography, projects, or social links.
