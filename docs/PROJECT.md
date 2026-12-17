# Project Specification — BAYASTAN: Spring to Digital

## 1. Concept & Narrative
**BAYASTAN — Spring to Digital** evolves the minimalist cinematic portfolio into an artistic metamorphosis from **organic spring** into **living digital craft** on a pure `#000000` canvas:

1. **Spring Atmosphere**: Delicate soft-pink cherry blossom (*sakura*) petals drift across background and foreground depth planes with procedural wind currents, occasional gentle gusts, 3D flutter/rotation, and subtle depth-of-field softness.
2. **Scene 1 — Opening (Nature)**: The realistic pink lily (`public/images/lily-nature.jpeg`) stands centered in front of the large uppercase **BAYASTAN** wordmark (transparent fill, thin `#F2A0C5` pink hairline outline), framed by falling sakura petals, minimal top navigation, and a restrained scroll cue.
3. **Scene 2 — Scroll-Driven Digital Transformation**: As the visitor scrolls:
   - **BAYASTAN** and the scroll indicator fade smoothly away.
   - Wind intensity gradually builds.
   - Falling sakura petals progressively dissolve into floating monospace ASCII characters carried along the exact same wind trajectories.
   - An organic radial wavefront converts the photographic natural lily into a high-detail **living ASCII lily** while preserving its exact silhouette, petal shading, and proportions, gliding smoothly from center stage toward the right as Selected Work emerges on the left.
   - Scrolling upward reverses every transformation continuously.
4. **Scene 3 — Technology (Living ASCII & Selected Work)**:
   - The living ASCII lily rests on the right, subtly shimmering across selected vein and highlight characters without chaotic glitching.
   - Sparse digital characters drift gently on the wind without competing with project text readability.
   - Selected projects display on the left (`title`, `summary`, `stack`, `GitHub`, and optional `Live demo`) using existing typed data.
5. **Editorial Sections**: Clean, readable **About**, **Skills**, and **Contact** sections follow below.

## 2. Content & Asset Rules
- `public/images/lily-nature.jpeg` drives both the opening photographic layer and the precomputed ASCII luminance/color sampler.
- `public/images/lily-mask.png` provides the clean botanical alpha cutout so `BAYASTAN` behind the flower is never hidden by the JPEG's dark background outside the petals.
- `public/images/lily-tech.jpeg` remains in `public/images/` as an unused reference asset.
- Existing placeholder data in `src/data/{profile,projects,skills}.ts` is preserved without inventing personal information.

## 3. Future Extensibility (Frost Lily Readiness)
- Stages remain declaratively registered in `src/data/lilyStages.ts` (`['nature', 'ascii']` today, with `kind: 'photo' | 'ascii'` extensible to `'frost'`), and `computeEvolutionFrame` continues to parameterize cleanly over $N \ge 2$ stages so a future **Frost Lily** scene (skiing & ski instructor certification) can be added without re-architecting the scroll or atmosphere controllers. *(Frost scene is not implemented yet.)*
