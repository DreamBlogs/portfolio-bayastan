# AGENTS.md — Repository Guidelines for AI Agents (Spring to Digital)

## 1. Canonical Documentation
Before writing or modifying code, read the relevant specification in `docs/`:
- [`docs/PROJECT.md`](docs/PROJECT.md) — "Spring to Digital" vision, sakura atmosphere, interactive living ASCII lily, bilingual EN/RU editorial sections, and future `Frost` scene extensibility.
- [`docs/DESIGN.md`](docs/DESIGN.md) — Pure black & soft-pink editorial palette, Latin + Cyrillic `Inter` + `JetBrains Mono` typography, bottom-edge alpha dissolve, localized halo, and responsive layout.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Responsibility boundaries (Wind simulation, 4-tier Sakura particle system, ASCII lily sampler/renderer, Scroll & Pointer Parallax controllers, EN/RU i18n, Scene layout).
- [`docs/ANIMATION.md`](docs/ANIMATION.md) — Procedural wind harmonics, petal-to-ASCII morphing, desktop pointer parallax, interactive ASCII repulsion, and reduced-motion behavior.
- [`docs/TASKS.md`](docs/TASKS.md) — Acceptance criteria and deterministic + 7-viewport browser verification checks.
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — Architectural Decision Records.

## 2. Non-Negotiable Constraints
1. **Visual Assets & Real Living ASCII**:
   - Use `public/images/lily-nature.jpeg` (`2720x1530`) for the opening natural lily, masked cleanly against `#000000` via `public/images/lily-mask.png` so the outlined `BAYASTAN` wordmark behind the flower is never occluded by the image's black background rectangle, with a vertical bottom alpha dissolve on `.lily-frame`.
   - Render the transformed lily using **real monospace ASCII characters** on Canvas 2D sampled from `lily-nature.jpeg` luminance, color, and contour gradients—never a static raster image pretending to be ASCII.
   - `public/images/lily-tech.jpeg` remains in the repository solely as a historical reference asset.
2. **Permitted Stack & Minimal Dependencies**:
   - React 19 + TypeScript (`strict: true`, `exactOptionalPropertyTypes: true`) + Vite 6 + Native CSS + **Canvas 2D** (`requestAnimationFrame`).
   - Runtime `dependencies` in `package.json` remain strictly `react` and `react-dom`. Do not introduce Three.js, WebGL, GSAP, Framer Motion, heavy i18n libraries, or CSS frameworks.
3. **Performance & Lifecycle Discipline**:
   - Precompute ASCII cell luminance, color buckets, and characters once per resolution tier—never sample `getImageData` inside the animation loop.
   - Completely halt the ASCII `requestAnimationFrame` loop while `morphProgress === 0`, waking cleanly via ref when transformation begins.
   - Never store continuous scroll progress or pointer coordinates in React `useState`.
   - Use adaptive particle counts, DPR caps, and ASCII grid resolutions on mobile/low-power viewports.
   - Pause Canvas `requestAnimationFrame` loops automatically when `document.hidden` is true or when the evolution stage scrolls out of the viewport.
   - Honor `prefers-reduced-motion: reduce`, set `visibility: hidden` on invisible animated containers so hidden links never trap keyboard focus, and keep Projects (`#projects`) directly accessible via navigation without completing the scroll animation.
4. **No Invented Personal Content**:
   - Preserve existing owner data in `src/data/`; do not fabricate personal biography, projects, screenshots, resume files, production domains, or social links. Hide unconfigured optional fields/links from the public UI.
