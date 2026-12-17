# Architectural Decision Records (ADR)

## ADR-001: Pure Static Frontend with Vite + React + TypeScript
- **Status**: Accepted
- **Decision**: Static SPA built with Vite, React 19, and TypeScript (`strict: true`), restricted to `react` and `react-dom` at runtime with no backend or database.

## ADR-002 (Superseded by ADR-007): Layered Inline SVG Lily (V1)
- **Status**: Superseded by ADR-007 in Portfolio V2.

## ADR-003: Ref-Based `requestAnimationFrame` Scroll Pipeline
- **Status**: Accepted (Retained in V2)
- **Decision**: Use `{ passive: true }` scroll listeners + frame-rate-independent exponential lerp inside `requestAnimationFrame` writing directly to DOM element refs, halting at 0% CPU when settled.

## ADR-004: Native Modular CSS + Custom Properties
- **Status**: Accepted (Updated in V2 for editorial typography & mask variables)
- **Decision**: Use plain CSS with Custom Properties and self-hosted WOFF2 fonts (`Inter` + `JetBrains Mono`) without CSS frameworks.

## ADR-005 (Superseded by ADR-008): Hybrid Terminal Interface (V1)
- **Status**: Superseded by ADR-008 in Portfolio V2.

## ADR-006: Placeholder-Only Data Isolation
- **Status**: Accepted (Retained in V2)
- **Decision**: Keep all biography, skills, projects, and contact links isolated in typed `src/data/` modules without inventing personal details.

## ADR-007: Pixel-Registered Photographic Lily Stack with Silhouette & Wavefront Masks (V2)
- **Status**: Accepted
- **Context**: V2 centers on transforming the natural pink lily photograph (`lily-nature.jpeg`) into the futuristic technological lily photograph (`lily-tech.jpeg`), with the natural lily positioned visually in front of the outlined `BAYASTAN` wordmark on pure `#000000`.
- **Decision**:
  1. Render untouched `lily-nature.jpeg` and `lily-tech.jpeg` (`2720x1530`) inside a single shared `16:9` `.lily-frame` container masked by a lossless 16 KB silhouette alpha mask (`public/images/lily-mask.png`) so `BAYASTAN` sits behind the petals with zero black-box occlusion and zero outline bleed-through.
  2. Drive the nature-to-technology metamorphosis using a synchronized radial alpha mask wavefront (`--reveal-inner`, `--reveal-mid`, `--reveal-outer`) + eased opacity on the registered tech layer, applying spatial `translate3d`/`scale` only to the shared parent frame to guarantee zero misalignment.

## ADR-008: Editorial Visual Direction & Removal of Interactive Terminal (V2)
- **Status**: Accepted
- **Context**: V2 transitions from a retro ASCII terminal concept to a cinematic, premium editorial experience with natural human-readable labels.
- **Decision**: Remove the terminal component, command parser, keyboard shortcuts, and CLI prefixes completely. Adopt `Inter` for expressive headings and body text, retain `JetBrains Mono` strictly as a subtle metadata accent, and display Selected Work as an editorial project list beside the technological lily in Scene 3.

## ADR-009: Data-Driven Multi-Stage Registry for Future `Frost` Scene Extensibility (V2)
- **Status**: Accepted
- **Context**: Future versions will introduce additional lily variants, starting with a **Frost** scene representing skiing and ski instructor certification.
- **Decision**: Model lily variants as an ordered `LilyStageDefinition[]` registry (`['nature', 'tech']` today) and parameterize `evolutionMath.ts` over $N \ge 2$ stages so appending `'frost'` later requires no changes to the scroll/mask rendering engine.
