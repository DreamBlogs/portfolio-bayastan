# Spring to Digital — Tasks & Acceptance Criteria

## 1. Visual & Performance Polish Checklist
- [x] **Phase A — Visual Fixes & Atmosphere**:
  - Smooth vertical bottom-edge alpha dissolve on `.lily-frame` affecting both photo and ASCII layers without blurring upper petals.
  - Localized soft-pink atmospheric halo (`.lily-halo`) behind the lily adapting subtly during digital conversion.
  - Refined 4-tier DOF sakura atmosphere with occasional larger blurred peripheral foreground petals.
- [x] **Phase B — Pointer Parallax & Interactive Living ASCII**:
  - Zero-`useState` desktop fine-pointer parallax (`5–15px` across wordmark, halo, lily wrapper, and atmosphere) composed cleanly with scroll transforms; disabled on touch and reduced-motion.
  - Localized spring-damped ASCII character repulsion (`<= 7.5px`) and temporary adjacent-density glyph shift on pointer proximity.
  - Complete `rAF` shutoff on `AsciiLilyCanvas` while `morphProgress === 0`, waking cleanly via `asciiWakeRef`.
- [x] **Phase C — Portfolio Showcase, Navigation & EN/RU Localization**:
  - Expandable project showcase supporting optional detailed description, personal contribution, status, hover/focus desktop preview, tap mobile preview, and placeholder URL/asset hiding.
  - Active section indicator, accessible `<= 680px` mobile navigation drawer, visible keyboard focus, and `visibility: hidden` guard on transparent animated columns.
  - Centralized typed EN/RU localization persisted in `localStorage` with dynamic `document.documentElement.lang` and Cyrillic typography verification.
  - Filtered active contacts (Email, GitHub, optional Telegram/LinkedIn) and `HEAD`-verified optional PDF resume download link.
- [x] **Phase D — Performance Profiling, 7-Viewport Responsive/A11y Audit, SEO & Docs**:
  - Reusable render buffers, idle pointer interaction early-exit, low-power resolution adaptation, and measured frame timings.
  - Dynamic SEO & Open Graph metadata with optional `siteUrl` / `ogImage` gating and semantic `h1 -> h2 -> h3` hierarchy.
  - Browser verification across `320px`, `375px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px` in both `EN` and `RU`.
  - Updated `README.md` deployment/configuration guide and `docs/*.md`.

## 2. Acceptance Criteria
1. **Imperceptible Stem Edge & Halo**: Cropped lower stem dissolves cleanly into `#000000` at desktop and mobile sizes; subtle localized pink blush improves depth while keeping `#000000` pure.
2. **Composed Parallax & Interactive ASCII**: Fine-pointer movement shifts layers smoothly (`5–15px`) without breaking photo-to-ASCII registration, and gently repels nearby ASCII characters without chaotic glitching; both disable on touch and `prefers-reduced-motion`.
3. **Bilingual Showcase & Clean Placeholders**: EN/RU switch updates UI, metadata, and `html[lang]`, persists in `localStorage`, and never displays broken placeholder links, missing screenshots, or unconfigured resumes.
4. **7-Viewport Zero Overflow & A11y**: Zero horizontal overflow across `320px..1920px` in EN and RU, clean keyboard `Tab` order (no invisible focus targets), direct `#projects` access, and paused Canvas loops when hidden or offscreen.
