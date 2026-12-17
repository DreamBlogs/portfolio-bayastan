# Technical Architecture — Spring to Digital

## 1. Stack & Core Boundaries
- **Framework**: React 19 + TypeScript (`strict: true`, `exactOptionalPropertyTypes: true`, `noUncheckedIndexedAccess: true`) + Vite 6.
- **Runtime Dependencies**: Strictly `react` and `react-dom` (zero Three.js, WebGL, GSAP, Framer Motion, i18n frameworks, or CSS libraries).
- **Graphics Medium**: HTML/SVG editorial typography + silhouette-masked natural lily photograph + **Canvas 2D** for the procedural sakura/ASCII particle atmosphere and the precomputed interactive living ASCII lily.

## 2. Separation of Responsibilities

```text
src/
├── components/
│   ├── atmosphere/
│   │   ├── windSimulation.ts       # 1. Pure procedural wind field + irrational harmonic gusts
│   │   ├── sakuraSystem.ts         # 2. 4-tier DOF sakura petals (incl. large blurred bokeh) -> ASCII morphing
│   │   └── AtmosphereCanvas.tsx    #    Background & foreground Canvas 2D layer host + lifecycle pause
│   ├── ascii/
│   │   ├── asciiSampler.ts         # 3a. One-time luminance/color/Sobel precomputation -> AsciiLilyGrid
│   │   ├── asciiLilyRenderer.ts    # 3b. Batched Canvas 2D ASCII renderer + shimmer + pointer repulsion
│   │   └── AsciiLilyCanvas.tsx     #     Registered 16:9 Canvas 2D overlay with zero-morph rAF shutoff
│   ├── evolution/
│   │   ├── evolutionMath.ts        # 4. Pure multi-stage scroll transformation & halo kinematics
│   │   ├── LilyTransformFrame.tsx  #    Pixel-registered natural lily <img> + AsciiLilyCanvas stack
│   │   ├── Wordmark.tsx            #    Single-contour outlined BAYASTAN SVG wordmark
│   │   └── EvolutionStage.tsx      # 5. Unified sticky Scene 1-2-3 + parallax wrappers + reduced-motion view
│   ├── layout/
│   │   └── SiteNav.tsx             #    Active section indicator, EN/RU switcher, <=680px mobile drawer
│   └── sections/
│       ├── ProjectsList.tsx        #    Expandable Selected Work showcase + hover/tap optional previews
│       ├── AboutSection.tsx        #    Localized profile identity, optional professional intro, prose & facts
│       ├── SkillsSection.tsx       #    Localized categorized toolkit
│       └── ContactSection.tsx      #    Filtered active contacts + HEAD-verified optional PDF resume download
├── hooks/
│   ├── useActiveSection.ts         # IntersectionObserver active section tracker
│   ├── useLocale.ts                # EN/RU state, localStorage persistence, and dynamic Open Graph sync
│   ├── usePointerParallax.ts       # Zero-useState desktop fine-pointer parallax controller (5-15px budget)
│   ├── useReducedMotion.ts         # Reactive prefers-reduced-motion media query
│   └── useScrollProgress.ts        # Zero-useState passive scroll -> rAF lerp controller
├── i18n/
│   ├── translations.ts             # Typed EN/RU dictionary, tField resolver, and isConfiguredValue guard
│   └── contentGuards.ts            # Pure capability/filtering helpers for optional project & contact fields
├── data/
│   ├── lilyStages.ts               # Ordered extensible stage registry: ['nature', 'ascii']
│   ├── profile.ts
│   ├── projects.ts
│   └── skills.ts
└── types/
    └── portfolio.ts
```

## 3. Performance Architecture
1. **One-Time Cached ASCII Precomputation (`asciiSampler.ts`)**:
   - Decodes `lily-nature.jpeg` + `lily-mask.png` onto an offscreen sampling buffer (`248x82` desktop, `200x66` low-power desktop, `152x50` mobile) **once** per resolution tier and caches the resulting `Promise<AsciiLilyGrid>`.
   - Pre-buckets active foreground cells across 15 pink/soft-white shades; zero `getImageData` calls run during animation frames.
   - Guards asynchronous resolution-tier switches with a `loadGeneration` counter and falls back gracefully to the photographic lily if sampling fails.
2. **Zero-Morph `rAF` Shutoff & Reusable Buffers (`AsciiLilyCanvas.tsx`, `asciiLilyRenderer.ts`)**:
   - While `morphProgress <= 0.001` (Scene 1 resting state), `AsciiLilyCanvas` clears once and stops its `requestAnimationFrame` loop (`0` ticks/sec), waking immediately via `asciiWakeRef` when scrolling starts.
   - Reuses pre-allocated `Float32Array` spring buffers and highlight index arrays with a fast idle early-exit when pointer displacement settles to zero.
3. **4-Tier Pre-Baked Sakura DOF Sprites (`sakuraSystem.ts`)**:
   - Renders four `88x88` offscreen cleft sakura petal sprites (far soft DOF, mid sharp focus, near soft bokeh, and occasional large peripheral blurred bokeh) once at startup and batches digital glyph font changes.
4. **Zero-Rerender Scroll & Pointer Composition**:
   - `useScrollProgress` and `usePointerParallax` never call React `setState`; parallax applies to outer wrapper elements (`.wordmark-wrap`, `.lily-halo-parallax`, `.lily-parallax`) while scroll kinematics apply to inner elements so transforms compose cleanly and photo-to-ASCII registration remains locked.
5. **Visibility & Offscreen Pausing**:
   - All loops subscribe to `document.visibilitychange` and `IntersectionObserver`, halting `requestAnimationFrame` completely when the tab is hidden or scrolled down into editorial sections.
