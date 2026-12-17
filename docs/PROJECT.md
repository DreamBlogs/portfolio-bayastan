# Project Specification — BAYASTAN: Spring to Digital

## 1. Concept & Narrative
**BAYASTAN — Spring to Digital** presents a minimalist cinematic portfolio centered on the artistic metamorphosis from **organic spring** into **living digital craft** on a pure `#000000` canvas, with bilingual **EN / RU** editorial content:

1. **Spring Atmosphere**: Delicate soft-pink cherry blossom (*sakura*) petals drift across 4 depth-of-field tiers—including occasional larger, softly blurred peripheral foreground petals—under non-repeating procedural wind currents and gentle gusts.
2. **Scene 1 — Opening (Nature)**: The realistic pink lily (`public/images/lily-nature.jpeg`) stands centered in front of the large uppercase **BAYASTAN** wordmark (transparent fill, thin `#F2A0C5` pink hairline outline) and a soft localized blush halo, with a smooth bottom stem alpha dissolve and desktop fine-pointer parallax (`5–15px`).
3. **Scene 2 — Scroll-Driven Digital Transformation**: As the visitor scrolls:
   - **BAYASTAN** and the scroll indicator fade smoothly away while the halo gently tightens.
   - Wind intensity gradually builds (`1.0x -> 1.85x`).
   - Falling sakura petals progressively dissolve into floating monospace ASCII characters carried along the exact same wind trajectories.
   - An organic radial wavefront converts the photographic natural lily into a high-detail **living ASCII lily** while gliding smoothly from center stage toward the right as Selected Work emerges on the left.
   - Scrolling upward reverses every transformation continuously.
4. **Scene 3 — Technology (Interactive Living ASCII & Selected Work)**:
   - The living ASCII lily rests on the right, subtly shimmering across selected vein and highlight characters and gently responding to fine-pointer proximity with localized spring-damped character repulsion.
   - Sparse digital characters drift gently on the wind without competing with project readability.
   - Selected projects display on the left with expandable details, optional status/contribution, optional hover/tap preview images, and GitHub / Live demo links (automatically hiding unconfigured placeholder fields).
5. **Editorial Sections & Localization**: Clean, readable **About**, **Skills**, and **Contact** sections (including optional `HEAD`-verified PDF resume download and active Email/GitHub/Telegram endpoints) with persistent **EN / RU** language switching.

## 2. Content & Asset Rules
- `public/images/lily-nature.jpeg` drives both the opening photographic layer and the precomputed ASCII luminance/color sampler.
- `public/images/lily-mask.png` provides the clean botanical alpha cutout so `BAYASTAN` behind the flower is never hidden by the JPEG's dark background outside the petals.
- `public/images/lily-tech.jpeg` remains in `public/images/` solely as a historical reference asset.
- Existing owner data in `src/data/{profile,projects,skills}.ts` is preserved without inventing personal information, URLs, screenshots, or resume files.

## 3. Future Extensibility (Frost Lily Readiness)
- Stages remain declaratively registered in `src/data/lilyStages.ts` (`['nature', 'ascii']` today, extensible to `'frost'`), and `computeEvolutionFrame` parameterizes cleanly over $N \ge 2$ stages so a future **Frost Lily** scene (skiing & ski instructor certification) can be added without re-architecting the scroll or atmosphere controllers. *(Frost scene is not implemented yet.)*
