# Architectural Decision Records (ADR)

## ADR-001: Pure Static Frontend with Vite + React + TypeScript
- **Status**: Proposed
- **Context**: The portfolio requires an interactive terminal and a scroll-synchronized botanical animation, with no dynamic user-generated data or authentication.
- **Decision**: Build a static client-side SPA using Vite, React, and TypeScript (`strict: true`), with zero backend and zero database.
- **Consequences**:
  - Instant static hosting anywhere (GitHub Pages, Cloudflare Pages, Vercel, Netlify) at zero cost and zero attack surface.
  - Content updates require editing `src/data/*.ts` and rebuilding.

## ADR-002: Layered Inline SVG over HTML5 Canvas
- **Status**: Proposed
- **Context**: The centerpiece lily must scale sharply across mobile and 4K displays, match a crisp high-contrast vector/ASCII aesthetic, and animate smoothly with scroll.
- **Decision**: Use a single inline React `<svg>` structured into 9 semantic `<g>` layers rather than `<canvas>` or WebGL.
- **Consequences**:
  - Infinite vector sharpness on Retina/HiDPI displays without manual `devicePixelRatio` buffer resizing.
  - Native DOM accessibility (`<title>`, `<desc>`) and direct CSS token inheritance (`var(--color-primary)`).
  - Restricts animation effects to affine group transforms (`translate`, `rotate`, `scale`) and `opacity`—sufficient for ~9 botanical layers, whereas particle effects (out of scope) would require Canvas later.

## ADR-003: Ref-Based `requestAnimationFrame` Loop over Animation Libraries
- **Status**: Proposed
- **Context**: Libraries like GSAP ScrollTrigger or Framer Motion add 35–120 KB to the bundle, while naive React `useState` scroll listeners cause 60Hz re-render bottlenecks.
- **Decision**: Implement a ~60-line `useScrollProgress` hook using `{ passive: true }` scroll listeners, exponential frame-rate-independent lerp smoothing, direct DOM `ref` style mutations, and automatic loop termination when idle.
- **Consequences**:
  - Zero third-party animation dependencies and `< 80 KB` total JS/CSS bundle.
  - Zero React re-renders during scrolling and 0% CPU consumption when stationary.
  - Requires keeping transform math cleanly isolated in `src/components/lily/lilyMath.ts`.

## ADR-004: Native Modular CSS + Custom Properties over CSS Frameworks
- **Status**: Proposed
- **Context**: The visual design strictly limits colors to 5 hex values, uses 100% monospace fonts, and forbids cards, gradients, and decorative UI components.
- **Decision**: Use plain CSS (`reset.css`, `tokens.css`, `app.css`) with CSS Custom Properties; do not install Tailwind CSS, styled-components, or UI component libraries.
- **Consequences**:
  - Minimal CSS payload (`< 5 KB` gzipped), zero build-plugin friction, and strict centralized enforcement of the 5-color palette.

## ADR-005: Hybrid Scroll Narrative + Shared-Data Interactive Terminal
- **Status**: Proposed (Pending Owner Confirmation)
- **Context**: The site must combine a scroll-blooming lily, 5 portfolio sections, and an interactive terminal (`help`, `about`, `projects`, `skills`, `contact`, `clear`). Terminal-only portfolios often alienate mobile users and quick scanners, while hiding the terminal diminishes the retro CLI identity.
- **Decision**: Place the sticky `LilyStage` at the top, followed by an inline **Interactive Terminal** and the **5 minimalist scrollable sections**, both reading from the exact same `src/data/` modules.
- **Consequences**:
  - Every visitor can read the full portfolio effortlessly by scrolling on mobile or desktop, while technical visitors can interact via CLI commands without data duplication.

## ADR-006: Placeholder-Only Data Isolation
- **Status**: Proposed
- **Context**: Personal bio, quotes, skills, projects, and contact details belong exclusively to the portfolio owner and must not be fabricated during planning or scaffolding.
- **Decision**: Isolate all user-facing copy inside `src/data/{profile,quotes,skills,projects}.ts` behind strict TypeScript interfaces, populated initially with explicit `[PLACEHOLDER]` tokens.
- **Consequences**:
  - The owner can populate or update their entire portfolio by editing 4 small data files without touching component or animation code.
