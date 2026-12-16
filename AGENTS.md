# AGENTS.md — Repository Guidelines for AI Agents

## 1. Canonical Documentation
Before writing or modifying code, read the relevant specification in `docs/`:
- [`docs/PROJECT.md`](docs/PROJECT.md) — Vision, MVP scope, portfolio sections, and terminal commands.
- [`docs/DESIGN.md`](docs/DESIGN.md) — Strict color tokens, WCAG contrast limits, monospace typography, and responsive layout rules.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Stack choices, directory structure, zero-rerender scroll boundary, and risk mitigations.
- [`docs/ANIMATION.md`](docs/ANIMATION.md) — SVG `viewBox` geometry, 9-layer petal kinematics, math helpers, and quote envelopes.
- [`docs/TASKS.md`](docs/TASKS.md) — Ordered milestones (`M1`–`M6`), acceptance criteria, and non-AI verification checks.
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — Architectural Decision Records (ADRs).

## 2. Non-Negotiable Constraints
1. **No Unapproved Dependencies**: Runtime dependencies are restricted to `react` and `react-dom`. Do not install animation libraries (GSAP, Framer Motion), CSS frameworks (Tailwind), icon packs, or backend SDKs unless explicitly requested by the user and recorded in `docs/DECISIONS.md`.
2. **No Backend or Database**: Everything must compile to static assets via Vite.
3. **Strict Visual System**:
   - Background: `#000000` only.
   - Allowed foreground tokens: `#F2A0C5` (soft pink), `#FF69B4` (hot pink), `#777777` (muted gray — never darker for readable text), `#FFFFFF` (white).
   - Typography: 100% monospace (`JetBrains Mono`, `IBM Plex Mono`) across every HTML and SVG text node.
   - Forbidden UI patterns: conventional cards, CSS gradients, drop shadows, rounded decorative boxes.
4. **60fps Scroll Discipline**:
   - Never store scroll progress in React `useState`.
   - Animate only `<g>` `transform` and `opacity` via DOM refs inside `requestAnimationFrame`, and terminate the `rAF` loop once scroll settles.
   - Always honor `prefers-reduced-motion: reduce`.
5. **No Invented Personal Content**:
   - Never fabricate the owner's biography, quotes, job history, projects, or social links.
   - Keep all portfolio content in `src/data/` using explicit typed placeholders until provided by the user.

## 3. Execution Workflow
1. Check current phase instructions from the user (e.g., **PLANNER** vs. **DEVELOPER**). Never write application code while in planning mode.
2. Execute one milestone at a time from `docs/TASKS.md` (`M1` -> `M6`).
3. Keep pure logic (`lilyMath.ts`, `commands.ts`) decoupled from React/DOM so it can be tested deterministically.
4. Run all `[CLI-AUTO]` verification checks (`tsc --noEmit`, `vite build`, unit tests) before reporting a milestone complete.
5. Record any new architectural trade-offs in `docs/DECISIONS.md`.
