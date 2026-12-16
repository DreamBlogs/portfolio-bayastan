# Technical Architecture

## 1. Stack Evaluation & Selection

| Technology | Decision | Rationale |
| :--- | :--- | :--- |
| **Vite** | **Adopt** | Fast dev server, native TypeScript/CSS bundling, clean static `dist/` output requiring no server runtime. |
| **React** | **Adopt** | Declarative state management for the interactive terminal history and clean component boundaries for sections, while allowing ref-based DOM bypass for scroll animation. |
| **TypeScript** | **Adopt (`strict`)** | Enforces schemas for placeholder content, scroll keyframe intervals, and terminal commands at compile time with zero runtime cost. |
| **Native CSS** | **Adopt** | Plain modular CSS + Custom Properties covers a minimalist black/monospace UI completely without Tailwind or CSS-in-JS runtime overhead. |
| **Inline SVG** | **Adopt** | Resolution-independent vector artwork, tiny file size, accessible DOM nodes, and hardware-accelerated `<g>` group transforms. |
| **HTML5 Canvas** | **Omit** | Unnecessary for `< 25` vector botanical layers; Canvas adds HiDPI scaling boilerplate, continuous redraw management, and worse accessibility. |
| **GSAP / Framer Motion** | **Omit** | A custom ~60-line `requestAnimationFrame` hook eliminates 35–120 KB of dependency weight and gives full deterministic control over scroll mapping. |

## 2. High-Level System Diagram

```text
                        +----------------------------+
                        |   Static Typed Data Layer  |
                        | src/data/{profile,quotes,  |
                        |     skills,projects}.ts    |
                        +-------------+--------------+
                                      |
                 +--------------------+--------------------+
                 |                                         |
                 v                                         v
   +---------------------------+             +---------------------------+
   |    Scroll Bloom Stage     |             |  Content & CLI Interface  |
   |                           |             |                           |
   | useScrollProgress (rAF)   |             |  Terminal.tsx             |
   |   -> mutates DOM refs     |             |   -> commands.ts (pure)   |
   |      directly (0 renders) |             |                           |
   |   -> LilySvg.tsx (<g>s)   |             |  Sections (01..05)        |
   |   -> QuoteOverlay.tsx     |             |   -> semantic HTML        |
   +---------------------------+             +---------------------------+
```

## 3. Proposed Directory Structure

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
│   └── fonts/                      # Self-hosted WOFF2 JetBrains Mono & IBM Plex Mono
└── src/
    ├── main.tsx                    # React root mount
    ├── App.tsx                     # Page composition (LilyStage + Terminal + Sections)
    ├── types/
    │   └── portfolio.ts            # Content, QuoteRange, Command, and LayerTransform types
    ├── data/                       # Single source of truth (placeholder tokens until populated)
    │   ├── profile.ts              # Intro, About, Contact data
    │   ├── quotes.ts               # Scroll-timed quotes (left/right, [start, end] ranges)
    │   ├── skills.ts               # Categorized skills
    │   └── projects.ts             # Project entries
    ├── styles/
    │   ├── reset.css               # Box-sizing, margin reset, pure #000000 html/body
    │   ├── tokens.css              # Palette, font stacks, spacing scale
    │   └── app.css                 # Layout grids, section rhythm, terminal & reduced-motion rules
    ├── hooks/
    │   ├── useScrollProgress.ts    # Passive scroll/resize -> rAF -> callback(progress)
    │   └── useReducedMotion.ts     # Reactive prefers-reduced-motion media query
    └── components/
        ├── lily/
        │   ├── LilyStage.tsx       # Tall scroll track (e.g. 350vh) + 100dvh sticky frame
        │   ├── LilySvg.tsx         # Layered inline SVG forwarding group refs
        │   ├── lilyMath.ts         # Pure math functions: clamp, remap, ease, layer transforms
        │   └── QuoteOverlay.tsx    # Ref-driven quote opacity/translate elements
        ├── terminal/
        │   ├── Terminal.tsx        # Stateful shell UI (history, input, aria-live log)
        │   └── commands.ts         # Pure command dispatcher: (rawInput, data) => CommandResult
        └── sections/
            ├── IntroHeader.tsx     # Minimal top status bar / intro line
            ├── AboutSection.tsx    # 02 // ABOUT
            ├── SkillsSection.tsx   # 03 // SKILLS
            ├── ProjectsSection.tsx # 04 // PROJECTS
            └── ContactSection.tsx  # 05 // CONTACT
```

## 4. Key Architectural Boundaries

### 4.1 Zero-Rerender Scroll Pipeline
`App.tsx` and `LilySvg.tsx` **must not** store continuous scroll progress in React `useState`.
- `useScrollProgress` attaches `{ passive: true }` listeners to `window` `scroll` and `resize`.
- On scroll, it schedules a single `requestAnimationFrame` loop that reads scroll offset, interpolates toward target progress $p \in [0, 1]$, and invokes an imperative subscriber callback.
- The subscriber applies transforms directly to SVG `<g>` DOM refs and quote container refs (`el.style.transform`, `el.style.opacity`).
- When $|p_{\text{target}} - p_{\text{current}}| < 0.0005$, the loop snaps to $p_{\text{target}}$ and cancels itself—consuming **0% CPU** while idle.

### 4.2 Pure Functional Core for Testability
Two critical modules remain 100% pure TypeScript functions with zero DOM or React imports:
1. `src/components/lily/lilyMath.ts`: Given $p \in [0, 1]$, returns exact rotation, scale, translation, and opacity numbers for each petal group and quote slot.
2. `src/components/terminal/commands.ts`: Given an input string (e.g., `"projects"`) and the `PortfolioData` object, returns structured output lines or a `CLEAR` action signal.

Because both modules are pure functions, they can be verified deterministically via automated scripts or unit tests without spinning up a browser or AI evaluator.

### 4.3 Hybrid Narrative + Terminal Flow
To balance poetic storytelling with immediate utility:
1. **Top of page (`LilyStage`)**: Displays the minimal `01 // INTRODUCTION` terminal header, closed lily bud, and scroll cue. Scrolling through the track blooms the lily and reveals quotes.
2. **Below the bloom stage**: The **Interactive Terminal** sits prominently before (or alongside) the remaining minimalist scrollable sections (`02 // ABOUT`, `03 // SKILLS`, `04 // PROJECTS`, `05 // CONTACT`).
   - Visitors who prefer scrolling read all sections naturally with zero CLI friction.
   - Visitors who type `about`, `skills`, `projects`, or `contact` receive formatted CLI output immediately (plus optional `--jump` or anchor links to the full section).

## 5. Technical & Accessibility Risk Register

| Risk | Severity | Root Cause | Architectural Mitigation |
| :--- | :--- | :--- | :--- |
| **Mobile SVG jank** | High | Animating SVG path `d`, `filter` blurs, or `stroke-dashoffset` forces CPU rasterization per frame. | Animate **only** `<g>` `transform` (`translate3d`, `rotate`, `scale`) and `opacity`; use crisp strokes and opaque `#000000` fills for occlusion. |
| **Mobile URL bar jump** | Medium | Dynamic address bar hide/show changes `window.innerHeight` mid-scroll, causing $p$ spikes. | Measure track height against stable `svh` / cached container dimensions updated via width-gated `ResizeObserver`. |
| **React scroll thrashing** | High | Updating React state at 60–120Hz causes frame drops on lower-end devices. | Strict ref-based DOM mutation inside `rAF`; zero React re-renders during scroll. |
| **Terminal keyboard trap** | Medium | Auto-focused `<input>` captures `Space`/arrows and opens mobile virtual keyboard unexpectedly. | Require explicit click or `/` shortcut to focus; `Escape` blurs; `font-size: 1rem` prevents iOS Safari zoom. |
| **Font reflow (CLS)** | Low-Med | Fallback system monospace width differs from `JetBrains Mono`, shifting ASCII alignment. | Self-host `.woff2` files and `<link rel="preload">` primary weight in `index.html`. |
| **Motion sensitivity** | Medium | Continuous multi-axis petal motion may trigger vestibular discomfort. | Respect `prefers-reduced-motion: reduce` by rendering the open bloom immediately (or discrete non-animated state) and keeping quotes statically legible. |
