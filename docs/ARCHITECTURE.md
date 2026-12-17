# Technical Architecture — Portfolio V2

## 1. Stack & Principles
- **Framework**: React 19 + TypeScript (`strict: true`) + Vite 6.
- **Runtime Dependencies**: Strictly `react` and `react-dom` (zero WebGL/Three.js, zero GSAP/Framer Motion, zero CSS frameworks).
- **Rendering Strategy**: Hardware-accelerated HTML/CSS (`translate3d`, `scale`, `opacity`, CSS `mask-image`) driven imperatively via `requestAnimationFrame` DOM refs (`0` React re-renders during scrolling, `0%` CPU when idle).

## 2. Directory Structure

```text
portfolio/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── AGENTS.md
├── docs/
│   ├── PROJECT.md
│   ├── DESIGN.md
│   ├── ARCHITECTURE.md
│   ├── ANIMATION.md
│   ├── TASKS.md
│   └── DECISIONS.md
├── public/
│   ├── favicon.svg
│   ├── fonts/                      # Self-hosted Inter & JetBrains Mono WOFF2 subsets
│   └── images/
│       ├── lily-nature.jpeg        # Original 2720x1530 natural lily photograph
│       ├── lily-tech.jpeg          # Original 2720x1530 technological lily photograph
│       └── lily-mask.png           # Anti-aliased 16:9 silhouette alpha mask (16 KB)
└── src/
    ├── main.tsx
    ├── App.tsx                     # SiteNav + EvolutionExperience (Scenes 1-3) + About/Skills/Contact
    ├── types/
    │   └── portfolio.ts            # PortfolioData & extensible LilyVariantStage types
    ├── data/
    │   ├── index.ts
    │   ├── lilyStages.ts           # Ordered stage registry: ['nature', 'tech'] (extensible for 'frost')
    │   ├── profile.ts              # Owner bio, facts, and contact placeholders
    │   ├── projects.ts             # Selected projects data
    │   └── skills.ts               # Categorized skills data
    ├── styles/
    │   ├── fonts.css               # @font-face declarations for Inter & JetBrains Mono
    │   ├── tokens.css              # Palette, editorial type scale, and spacing tokens
    │   ├── reset.css               # Pure #000000 base reset
    │   └── app.css                 # Sticky evolution stage, masks, editorial sections, responsive rules
    ├── hooks/
    │   ├── useReducedMotion.ts     # Reactive prefers-reduced-motion media query
    │   └── useScrollProgress.ts    # Passive scroll/resize -> rAF lerp -> direct DOM callback
    └── components/
        ├── layout/
        │   └── SiteNav.tsx         # Minimal unobtrusive editorial navigation
        ├── evolution/
        │   ├── evolutionMath.ts    # Pure multi-stage kinematics, mask radii, and scene envelopes
        │   ├── LilyLayerStack.tsx  # Synchronized pixel-registered lily image stack + mask layers
        │   └── EvolutionStage.tsx  # Unified sticky Scene 1-2-3 container + Scene 3 Projects column
        └── sections/
            ├── ProjectsList.tsx    # Editorial Selected Work list (rendered in Scene 3 left column)
            ├── AboutSection.tsx    # Editorial About section
            ├── SkillsSection.tsx   # Editorial Skills section
            └── ContactSection.tsx  # Editorial Contact section & minimal footer
```

## 3. Extensible Multi-Stage Architecture (`lilyStages.ts` & `evolutionMath.ts`)
To prepare cleanly for a future **Frost** scene (skiing & ski instructor certification) without premature implementation:
1. `LILY_STAGES` in `src/data/lilyStages.ts` defines an ordered array of `LilyStageDefinition` objects (`nature` at index `0`, `tech` at index `1`).
2. `computeEvolutionFrame(progress, stageCount, isMobile)` in `src/components/evolution/evolutionMath.ts` is parameterized over `stageCount >= 2`:
   - Computes continuous per-stage blend weights and radial/wavefront reveal mask radii (`maskInnerPct`, `maskOuterPct`, `crossfadeOpacity`) between consecutive stages $i \to i+1$.
   - Computes hero wordmark fade, scroll cue fade, lily spatial translation (`translateX`, `translateY`, `scale`), and portfolio column entrance.
3. Adding `frost` later requires only appending the `frost` stage descriptor to `LILY_STAGES` and adding its corresponding content block—no rewrite of `LilyLayerStack` or `useScrollProgress`.

## 4. Image Loading & CLS Prevention
- Both `lily-nature.jpeg` and `lily-tech.jpeg` declare explicit `width={2720}` and `height={1530}` attributes inside an `aspect-ratio: 2720 / 1530` container so layout dimensions are locked before bytes arrive (`CLS = 0`).
- `lily-nature.jpeg` loads with `fetchPriority="high"` and `decoding="async"` for instant Scene 1 LCP; `lily-tech.jpeg` pre-decodes eagerly in the same container (`loading="eager"`, `decoding="async"`) so the very first scroll frame of Scene 2 already has GPU-resident texture data with zero pop-in.
