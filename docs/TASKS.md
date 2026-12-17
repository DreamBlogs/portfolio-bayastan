# Spring to Digital — Tasks & Acceptance Criteria

## 1. Implementation Checklist
- [x] Update `AGENTS.md` and `docs/*.md` to "Spring to Digital" architecture.
- [x] Regenerate clean natural-lily-only `public/images/lily-mask.png` while preserving `public/images/lily-nature.jpeg` and keeping `public/images/lily-tech.jpeg` as reference.
- [x] Implement pure procedural wind simulation (`src/components/atmosphere/windSimulation.ts`).
- [x] Implement 3-DOF botanical sakura petal particle system with smooth scroll-driven petal-to-ASCII glyph morphing (`src/components/atmosphere/sakuraSystem.ts`, `AtmosphereCanvas.tsx`).
- [x] Implement one-time luminance/color/contour ASCII lily precomputation and living Canvas 2D renderer (`src/components/ascii/asciiSampler.ts`, `asciiLilyRenderer.ts`, `AsciiLilyCanvas.tsx`).
- [x] Integrate progressive photo-to-ASCII scroll controller, center-to-right glide, foreground/background sakura layers, visibility pausing, and reduced-motion static fallback (`EvolutionStage.tsx`, `LilyTransformFrame.tsx`, `evolutionMath.ts`).
- [x] Verify desktop and mobile visual rendering, forward/reverse scroll, reduced-motion mode, unit tests, strict typecheck, and production build; commit and push to `origin/main`.

## 2. Acceptance Criteria
1. **Spring Atmosphere**: Delicate notched sakura petals (not circles or confetti) fall across background and foreground layers with organic wind drift, occasional gusts, 3D tumble, depth-of-field tiers, and `pointer-events: none`.
2. **Opening Scene**: Centered natural pink lily (`lily-nature.jpeg`) sits visually in front of the thin pink-outlined `BAYASTAN` wordmark on `#000000` with zero black-rectangle occlusion outside the flower silhouette.
3. **Scroll Transformation**: Scrolling smoothly fades `BAYASTAN`, intensifies wind, converts sakura petals into sparse floating ASCII glyphs, progressively transforms the natural lily into a recognizable living ASCII lily from core to petal tips, glides the flower rightward, and reveals Selected Work on the left—all 100% reversible on upward scroll.
4. **Living ASCII Quality**: Uses real Canvas 2D monospace characters (`` .:-=+*#%@`` + `0 1 / \ | &`) in pink, soft white, and muted pink shades, precomputed once per resolution tier with subtle living shimmer and no chaotic glitching.
5. **Performance & Accessibility**: Adaptive mobile particle/grid density, automatic pause when tab is hidden or stage is offscreen, full `prefers-reduced-motion` support, and direct `#projects` navigation access.
