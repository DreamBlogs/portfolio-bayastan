# Technical Architecture — Spring to Digital

## 1. Stack & Core Boundaries
- **Framework**: React 19 + TypeScript (`strict: true`) + Vite 6.
- **Runtime Dependencies**: Strictly `react` and `react-dom` (zero Three.js, WebGL, GSAP, Framer Motion, or CSS frameworks).
- **Graphics Medium**: HTML/SVG editorial typography + masked natural lily photograph + **Canvas 2D** for the procedural sakura/ASCII particle atmosphere and the precomputed living ASCII lily.

## 2. Separation of Responsibilities

```text
src/
├── components/
│   ├── atmosphere/
│   │   ├── windSimulation.ts       # 1. Pure procedural wind field + irrational harmonic gusts
│   │   ├── sakuraSystem.ts         # 2. Sakura petal physics, 3-DOF sprites, petal->ASCII morphing
│   │   └── AtmosphereCanvas.tsx    #    Background & foreground Canvas 2D layer host + lifecycle pause
│   ├── ascii/
│   │   ├── asciiSampler.ts         # 3a. One-time luminance/color/Sobel precomputation -> AsciiLilyGrid
│   │   ├── asciiLilyRenderer.ts    # 3b. Batched Canvas 2D ASCII glyph renderer + living shimmer wave
│   │   └── AsciiLilyCanvas.tsx     #     Registered 16:9 Canvas 2D overlay inside the lily frame
│   ├── evolution/
│   │   ├── evolutionMath.ts        # 4. Pure multi-stage scroll transformation controller math
│   │   ├── LilyTransformFrame.tsx  #    Pixel-registered natural lily <img> + AsciiLilyCanvas stack
│   │   ├── Wordmark.tsx            #    Single-contour outlined BAYASTAN SVG wordmark
│   │   └── EvolutionStage.tsx      # 5. Unified sticky Scene 1-2-3 layout + reduced-motion layout
│   ├── layout/
│   │   └── SiteNav.tsx             #    Minimal top navigation (Work, About, Skills, Contact)
│   └── sections/
│       ├── ProjectsList.tsx        #    Selected Work column (Scene 3 left)
│       ├── AboutSection.tsx        #    Editorial About section
│       ├── SkillsSection.tsx       #    Editorial Skills section
│       └── ContactSection.tsx      #    Editorial Contact section
├── hooks/
│   ├── useReducedMotion.ts         # Reactive prefers-reduced-motion media query
│   └── useScrollProgress.ts        # Zero-rerender passive scroll -> rAF lerp controller
├── data/
│   ├── lilyStages.ts               # Ordered extensible stage registry: ['nature', 'ascii']
│   ├── profile.ts
│   ├── projects.ts
│   └── skills.ts
└── types/
    └── portfolio.ts
```

## 3. Performance Architecture
1. **One-Time ASCII Precomputation (`asciiSampler.ts`)**:
   - Decodes `lily-nature.jpeg` + `lily-mask.png` onto a tiny offscreen sampling buffer (`164` columns on desktop, `112` columns on mobile) **once** at load (and on desktop/mobile tier switch).
   - Stores only active foreground cells inside the lily silhouette (~2,500 cells desktop, ~1,200 cells mobile) pre-bucketed across 16 pink/white color shades.
   - Zero `getImageData` or pixel loops run during animation frames.
2. **Pre-Baked Sakura DOF Sprites (`sakuraSystem.ts`)**:
   - Renders three `64x64` offscreen botanical cleft sakura petal sprites (far soft DOF, mid sharp focus, near soft bokeh) once at startup so per-frame particle drawing uses fast hardware-blitted `ctx.drawImage` without per-frame CSS/Canvas blur filters.
3. **Adaptive Budgets & Visibility Pausing**:
   - Desktop runs ~42 sakura petals (thinning to ~18 sparse digital glyphs in Scene 3); mobile runs ~24 petals (thinning to ~11 glyphs).
   - Both `AtmosphereCanvas` and `AsciiLilyCanvas` subscribe to `document.visibilitychange` and `IntersectionObserver` on the evolution container, halting their `requestAnimationFrame` loops completely (`0%` CPU/GPU) whenever the tab is hidden or the user scrolls down into About/Skills/Contact.
4. **Extensible Stage Registry**:
   - `LilyStageDefinition` supports `kind: 'photo' | 'ascii'` (extensible to `'frost'`) and `atmosphere: 'sakura' | 'digital'` (extensible to `'frost'`), keeping `computeEvolutionFrame` ready for a 3rd **Frost Lily** stage later.
