# Development Milestones, Acceptance Criteria & Verification

## Verification Taxonomy (Task 9)
Every task below specifies how it can be verified **without AI**:
- **[CLI-AUTO]**: Fully deterministic command-line check (`tsc`, `vite build`, unit tests, `grep` lint scripts). Zero AI and zero human judgment required.
- **[DEVTOOLS-DET]**: Deterministic browser inspection using objective numeric metrics (FPS counter, render count, WCAG contrast value, DOM bounding-box overlap check). Zero AI required.
- **[HUMAN-VISUAL]**: Requires human owner aesthetic sign-off (e.g., botanical beauty of the SVG lily). Zero AI required.

---

## Milestone Overview & Complexity Estimates (Tasks 7 & 10)

| ID | Milestone | Complexity | Est. Effort | Dependencies |
| :--- | :--- | :--- | :--- | :--- |
| **M1** | Project Scaffold, Design Tokens & Typed Placeholders | **Low** | Small | None |
| **M2** | Layered Botanical Lily SVG Artwork | **Medium-High** | Medium-Large | M1 |
| **M3** | Scroll-Driven Bloom Engine & Quote Choreography | **Medium** | Medium | M1, M2 |
| **M4** | Minimalist Portfolio Sections (01–05) | **Low** | Small | M1 |
| **M5** | Interactive Terminal Engine & Accessible CLI UI | **Medium** | Medium | M1 |
| **M6** | Responsive Integration, A11y Audit & Build Verification | **Low-Medium** | Small-Medium | M3, M4, M5 |

*(Note: M2, M4, and M5 are independent of one another once M1 is complete and can be developed in any order or in parallel.)*

---

## M1: Project Scaffold, Design Tokens & Typed Placeholders
**Scope**:
- Initialize Vite + React + TypeScript (`strict: true`) with zero extra UI/animation runtime libraries.
- Create `src/styles/reset.css` and `src/styles/tokens.css` with exact hex tokens (`#000000`, `#F2A0C5`, `#FF69B4`, `#777777`, `#FFFFFF`) and monospace font stacks (`JetBrains Mono`, `IBM Plex Mono`).
- Define TypeScript interfaces in `src/types/portfolio.ts` and placeholder data modules in `src/data/` (`profile.ts`, `quotes.ts`, `skills.ts`, `projects.ts`) containing no invented personal data.

**Acceptance Criteria**:
1. `package.json` runtime `dependencies` contains only `react` and `react-dom`.
2. Global background renders `#000000` and `computedStyle.fontFamily` resolves to monospace on `body`, `input`, and `button`.
3. All data files compile under TypeScript `strict` mode using clearly labeled placeholder strings.

**Non-AI Verification**:
- **[CLI-AUTO]** `npm run typecheck` (`tsc --noEmit`) exits `0`.
- **[CLI-AUTO]** `npm run build` exits `0`.
- **[CLI-AUTO]** Inspect `package.json` `dependencies` count (`=== 2`) and grep `src/styles/` to confirm zero `gradient` or `box-shadow` declarations.

---

## M2: Layered Botanical Lily SVG Artwork
**Scope**:
- Implement `src/components/lily/LilySvg.tsx` (`viewBox="0 0 400 480"`) with semantic `<title>`/`<desc>` accessibility tags.
- Author 9 distinct `<g>` groups (`g-reticle`, `g-back-tepal`, `g-outer-left`, `g-outer-right`, `g-mid-left`, `g-mid-right`, `g-stamens`, `g-front-petal`, `g-stem-calyx`) with pivot origin `(200, 330)`, `#000000` occluding fills, `#F2A0C5` strokes, and `#FF69B4` anther accents.
- Implement pure transform calculator `src/components/lily/lilyMath.ts` mapping `p` (`0..1`) to per-layer transform values.

**Acceptance Criteria**:
1. At `p = 0.0`, the SVG silhouette forms a cohesive closed lily bud.
2. At `p = 0.5`, outer sepals are open while inner petals and stamens are mid-unfurl without detached gaps from the calyx `(200, 330)`.
3. At `p = 1.0`, all petals and `#FF69B4` stamens form a balanced, recognizable open lily.
4. `lilyMath.ts` has zero DOM/React imports and returns deterministic numbers for any `p` in `[0, 1]`.

**Non-AI Verification**:
- **[CLI-AUTO]** Automated unit tests (or Node assertion script) on `lilyMath.ts` verifying boundary continuity at `p = 0`, `0.5`, `1`, and clamping for `< 0` / `> 1`.
- **[HUMAN-VISUAL]** Human visual inspection of static renders at `p = 0.0`, `0.25`, `0.5`, `0.75`, and `1.0`.

---

## M3: Scroll-Driven Bloom Engine & Quote Choreography
**Scope**:
- Implement `useScrollProgress.ts` (`passive: true` listeners + `requestAnimationFrame` lerp + idle loop termination) and `useReducedMotion.ts`.
- Build `LilyStage.tsx` (`360vh` desktop / `280vh` mobile sticky track) and `QuoteOverlay.tsx` (left/right trapezoidal fade envelopes).
- Connect `useScrollProgress` directly to SVG `<g>` refs and quote refs without React state updates.

**Acceptance Criteria**:
1. Scrolling down smoothly transitions the lily from `0.0` to `1.0`; scrolling up reverses every petal and quote identically.
2. Zero React component re-renders occur inside `LilyStage` or `LilySvg` during continuous scrolling.
3. When scrolling stops, the `requestAnimationFrame` loop halts within `< 500ms` (0% idle CPU).
4. Enabling `prefers-reduced-motion: reduce` disables continuous motion sweeps and displays the flower and quotes cleanly.

**Non-AI Verification**:
- **[DEVTOOLS-DET]** React DevTools Profiler: record a full scroll from top to bottom and back; verify `LilySvg` commit count equals `0` during scroll.
- **[DEVTOOLS-DET]** Chrome DevTools Performance panel: verify ~60fps frame timing (`< 16.7ms`/frame), zero SVG layout recalculations per frame, and zero `Animation Frame Fired` events once scroll is idle.
- **[DEVTOOLS-DET]** Chrome Rendering panel -> Emulate `prefers-reduced-motion: reduce` and confirm immediate static bloom state.

---

## M4: Minimalist Portfolio Sections (01–05)
**Scope**:
- Build semantic HTML components for `Introduction`, `About Me`, `Skills`, `Projects`, and `Contact` consuming `src/data/*`.
- Apply strict monospace layout, generous vertical whitespace, ASCII section prefixes (`01 //` .. `05 //`), and keyboard-accessible focus styles.

**Acceptance Criteria**:
1. All 5 sections render in logical heading hierarchy (`h1` for site owner/intro, `h2` for sections `02`–`05`).
2. Visual styling uses strictly the 5 approved hex colors, monospace fonts, and zero cards/gradients/decorative borders.
3. External/contact links have visible `:focus-visible` `1px solid #FF69B4` outlines.

**Non-AI Verification**:
- **[DEVTOOLS-DET]** Browser Accessibility tree check confirming `h1` -> `h2` hierarchy and WCAG contrast `>= 4.5:1` on all text elements.
- **[CLI-AUTO]** Static search across `src/` confirming zero hardcoded personal details outside `src/data/`.

---

## M5: Interactive Terminal Engine & Accessible CLI UI
**Scope**:
- Implement pure command processor `src/components/terminal/commands.ts` supporting `help`, `about`, `projects`, `skills`, `contact`, `clear`, empty input, and unknown-command error handling.
- Implement `Terminal.tsx` with `ArrowUp`/`ArrowDown` session command history, `/` focus shortcut, `Escape` blur, `aria-live="polite"` log region, and solid/stepped `#FF69B4` block cursor.

**Acceptance Criteria**:
1. Every specified command (`help`, `about`, `projects`, `skills`, `contact`, `clear`) outputs accurate data matching `src/data/*` (case-insensitive, trimmed).
2. `clear` empties rendered output log while preserving `ArrowUp` command history.
3. Page load does **not** steal focus or pop open mobile virtual keyboards; pressing `Escape` inside input releases focus so `Space`/`ArrowDown` scroll the page again.

**Non-AI Verification**:
- **[CLI-AUTO]** Unit tests on pure `executeCommand()` covering all 6 commands, leading/trailing whitespace, uppercase input, and unknown commands.
- **[DEVTOOLS-DET]** Manual keyboard walkthrough (`Tab`, `/`, type commands, `ArrowUp`, `Escape`, `Space` to scroll) without using a mouse.

---

## M6: Responsive Integration, A11y Audit & Build Verification
**Scope**:
- Assemble full application in `App.tsx`.
- Verify mobile (`320px–767px`) stacked bloom stage layout ensuring quotes never collide with lily petals.
- Optimize font preloading and verify production static build output size.

**Acceptance Criteria**:
1. Zero horizontal scrollbar (`scrollWidth === clientWidth`) across `320px`, `375px`, `768px`, `1280px`, and `1920px` widths.
2. Zero bounding-box overlap between visible quote text and the central lily SVG at any scroll position on mobile (`375x667`) and desktop (`1280x800`).
3. Production JS + CSS gzipped bundle is `< 80 KB` (excluding font files) and Lighthouse Accessibility & Performance scores reach `>= 95`.

**Non-AI Verification**:
- **[DEVTOOLS-DET]** Run a 10-line DevTools console snippet across scroll steps checking `quoteRect` vs `lilyRect` intersection (`overlap === false`) and `document.documentElement.scrollWidth <= window.innerWidth`.
- **[CLI-AUTO]** Run `npm run build` and check gzipped asset sizes reported by Vite.
- **[DEVTOOLS-DET]** Run Chrome Lighthouse (Desktop & Mobile presets) and verify Performance `>= 95`, Accessibility `>= 95`.
