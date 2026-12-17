# Architectural Decision Records (ADR)

## ADR-001: Pure Static Frontend with Vite + React + TypeScript
- **Status**: Accepted
- **Decision**: Static SPA built with Vite 6, React 19, and TypeScript (`strict: true`, `exactOptionalPropertyTypes: true`), restricted strictly to `react` and `react-dom` runtime dependencies.

## ADR-003: Zero-Rerender `requestAnimationFrame` Scroll & Pointer Pipeline
- **Status**: Accepted
- **Decision**: Drive scroll progress (`useScrollProgress`) and desktop pointer parallax (`usePointerParallax`) via passive listeners + frame-rate-independent exponential smoothing inside `requestAnimationFrame`, mutating separated DOM wrapper refs and Canvas refs imperatively without React `useState` re-renders.

## ADR-006: Placeholder-Safe Content & Asset Gating
- **Status**: Accepted
- **Decision**: Preserve owner data in typed `src/data/` modules without inventing personal details, screenshots, resumes, or domains. Gate optional UI elements (`professionalIntro`, `detailedDescription`, `contribution`, `status`, `previewImage`, `repoUrl`, `liveUrl`, `resumePdfUrl`, `seo.siteUrl`, `seo.ogImage`, and optional contacts) behind `isConfiguredValue` (plus a `HEAD` content-type check for `resumePdfUrl` and `onError` fallback for `previewImage`) so unreplaced `[PLACEHOLDER]` values never leak as broken public controls.

## ADR-008: Editorial Visual Direction & Bilingual Typography
- **Status**: Accepted
- **Decision**: Use self-hosted Latin + Cyrillic `Inter` for expressive headings and editorial prose, self-hosted Latin + Cyrillic `JetBrains Mono` for the ASCII lily grid, floating digital glyphs, language switcher, and metadata accents, and natural human-readable navigation (`Work / Работы`, `About / Обо мне`, `Skills / Навыки`, `Contact / Контакты`).

## ADR-009: Extensible Stage Registry for Future `Frost` Scene
- **Status**: Accepted
- **Decision**: Parameterize stage definitions (`src/data/lilyStages.ts`) and `computeEvolutionFrame` across $N \ge 2$ stages (`['nature', 'ascii']` today) so a future `Frost` skiing stage can be appended cleanly without rewriting the engine.

## ADR-010: Canvas 2D Procedural Sakura & Interactive Precomputed Living ASCII Lily
- **Status**: Accepted
- **Decision**:
  1. Drive `AtmosphereController` (background + foreground Canvas 2D planes) with an incommensurate multi-harmonic wind simulation and 4 pre-baked DOF cleft sakura sprites (including occasional larger blurred foreground bokeh petals) that morph into sparse digital glyphs on scroll.
  2. Precompute `AsciiLilyGrid` once per resolution tier (`asciiSampler.ts`), halt `AsciiLilyCanvas` completely (`0` `rAF` ticks) while `morphProgress === 0`, wake imperatively on scroll, and apply localized spring-damped pointer repulsion (`<= 7.5px`) on fine-pointer desktops.
  3. Pause all animation loops via `IntersectionObserver` and `visibilitychange` when offscreen or hidden.

## ADR-011: Zero-Dependency Typed EN/RU Localization
- **Status**: Accepted
- **Context**: Bilingual English and Russian support is required across navigation, headings, metadata, and portfolio data without bloating the runtime bundle.
- **Decision**: Implement a lightweight typed `Localizable` (`string | { en: string; ru: string }`) + `UI_STRINGS` dictionary (`src/i18n/translations.ts`) paired with `useLocale` (`localStorage` key `bayastan-portfolio-locale`, defaulting to `'en'`), synchronously updating `document.documentElement.lang`, `<title>`, `<meta name="description">`, and Open Graph tags without introducing `i18next` or `react-intl`.
