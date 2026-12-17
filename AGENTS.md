# AGENTS.md — Repository Guidelines for AI Agents (Portfolio V2)

## 1. Canonical Documentation
Before writing or modifying code, read the relevant V2 specification in `docs/`:
- [`docs/PROJECT.md`](docs/PROJECT.md) — V2 cinematic vision, 3-scene narrative, editorial sections, and future scene extensibility.
- [`docs/DESIGN.md`](docs/DESIGN.md) — Pure black & soft-pink editorial visual system, modern expressive typography, and responsive composition.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Stack choices, extensible stage registry, zero-rerender scroll boundary, and directory layout.
- [`docs/ANIMATION.md`](docs/ANIMATION.md) — Photographic layer registration, silhouette masking, progressive technological mask reveal, and center-to-right choreography.
- [`docs/TASKS.md`](docs/TASKS.md) — V2 redesign workflow, acceptance criteria, and deterministic verification checks.
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — Architectural Decision Records (including V1 -> V2 evolution).

## 2. Non-Negotiable V2 Constraints
1. **Photographic Lily Integrity**:
   - Always render the provided photographs `public/images/lily-nature.jpeg` and `public/images/lily-tech.jpeg` preserving their original `2720x1530` proportions and photographic quality.
   - Never recreate or replace the flowers with primitive SVG paths or synthetic substitutes.
2. **Minimal Runtime Dependencies**:
   - Runtime dependencies remain strictly `react` and `react-dom`. Do not install WebGL/3D engines, heavy animation libraries, CSS frameworks, or backend SDKs.
3. **Editorial Visual System**:
   - Pure black `#000000` background with soft pink `#F2A0C5` accents, crisp `#FFFFFF` primary text, and accessible muted gray (`#8E8E93` / `#777777` >= 4.5:1 contrast).
   - Modern readable sans-serif typography (`Inter`) for expressive headings and body prose; `JetBrains Mono` reserved strictly as a subtle technical accent (metadata, years, stack tags).
   - No interactive terminal interface or CLI jargon; use natural, clear editorial language and generous negative space.
4. **60fps Scroll Discipline & Extensibility**:
   - Never store continuous scroll progress in React `useState`.
   - Drive opacity, CSS transforms (`translate3d`, `scale`), and progressive CSS mask reveals via DOM refs inside `requestAnimationFrame`, terminating the loop when settled.
   - Keep the lily transformation stage data-driven so future variants (such as a `frost` scene for skiing) can be added cleanly without rewriting the engine.
   - Always honor `prefers-reduced-motion: reduce` and allow direct navigation to Projects without completing the full scroll animation.
5. **No Invented Personal Content**:
   - Preserve existing typed portfolio data in `src/data/`; do not fabricate personal biography, projects, or social links.
