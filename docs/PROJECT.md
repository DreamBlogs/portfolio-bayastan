# Project Specification — BAYASTAN Evolution (Portfolio V2)

## 1. Concept & Vision
**BAYASTAN — Evolution** is a cinematic, minimalist, scroll-driven personal website built around the visual transformation of a **natural pink lily** into a **futuristic technological lily** on a pure `#000000` canvas.

The experience balances gallery-grade digital storytelling with effortless editorial clarity:
- **Scene 1 — Nature**: Fullscreen opening composition featuring the centered natural pink lily (`public/images/lily-nature.jpeg`) poised visually **in front** of the monumental uppercase wordmark **BAYASTAN** (transparent fill, thin `#F2A0C5` pink hairline outline), accompanied by unobtrusive top navigation and a minimal scroll indicator.
- **Scene 2 — Transformation**: As the visitor scrolls, **BAYASTAN** gracefully fades away while the natural lily transforms progressively into the technological lily (`public/images/lily-tech.jpeg`) via synchronized 1:1 registered image layers, an organic outward-rippling alpha mask wavefront, and smooth crossfading—simultaneously gliding from center stage toward the right while revealing the selected work column on the left. Scrolling upward reverses every phase seamlessly.
- **Scene 3 — Technology (Selected Work)**: The technological lily remains poised on the right side while an editorial list of selected projects renders on the left with project title, short description, technology stack, GitHub repository link, and live demo link (when available).
- **Editorial Sections**: Clean, spacious **About**, **Skills**, and **Contact** sections follow below in natural, accessible language.

## 2. Key Changes from V1 -> V2
- **Photographic Lily Focus**: Replaces the V1 vector SVG lily and flanking scroll quotes with the two pixel-registered high-resolution photographs (`lily-nature.jpeg` and `lily-tech.jpeg`, `2720x1530`) masked cleanly against `#000000` via `public/images/lily-mask.png`.
- **Complete Removal of Terminal UI**: Removes the interactive CLI terminal, command parser, `/` keyboard hijack, terminal nav item, and terminal-style labels (`01 //`, `EOF //`, `->`), replacing them with natural editorial navigation (`Work`, `About`, `Skills`, `Contact`) and human-readable headings.
- **Editorial Typography**: Shifts headings and body copy to a modern sans-serif typeface (`Inter`), retaining `JetBrains Mono` solely for subtle technical metadata (years, stack tags, subtle indices).

## 3. Content & Data Rules
- Reuse the existing typed portfolio data modules in `src/data/` (`profile.ts`, `projects.ts`, `skills.ts`), removing unused V1 `terminalHandle` / `quotes.ts` artifacts while preserving all editable placeholders without inventing personal biography or projects.
- Ensure visitors can jump directly to **Work (`#projects`)**, **About (`#about`)**, **Skills (`#skills`)**, or **Contact (`#contact`)** from the top navigation without having to manually scrub through the entire scroll runway.

## 4. Future Extensibility (Frost Scene Readiness)
- Transformation stages are modeled as an ordered array of `LilyStageConfig` descriptors (`['nature', 'tech']` in V2).
- The multi-stage scroll math (`computeEvolutionFrame`) supports $N \ge 2$ lily variants so a future **Frost** scene (representing skiing and ski instructor certification) can be appended as Stage 3 without re-architecting the transformation stage. *(The Frost scene is intentionally not implemented in V2.)*
