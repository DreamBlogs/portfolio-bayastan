# V2 Redesign Tasks & Verification Criteria

## 1. Implementation Roadmap
1. **Assets & Documentation**:
   - Verify `public/images/lily-nature.jpeg` and `public/images/lily-tech.jpeg` (`2720x1530`).
   - Generate lossless silhouette alpha mask `public/images/lily-mask.png` without altering source JPEGs.
   - Update `AGENTS.md` and `docs/*.md` to V2 specifications.
2. **Typography, Tokens & Terminal Removal**:
   - Self-host `Inter` WOFF2 subsets (`400`, `500`, `600`, `700` Latin & Cyrillic) alongside `JetBrains Mono`.
   - Delete `src/components/terminal/`, `src/components/lily/`, `src/data/quotes.ts`, and obsolete V1 tests.
   - Update `tokens.css`, `reset.css`, and typed data schemas (`src/types/portfolio.ts`, `src/data/lilyStages.ts`).
3. **Extensible Multi-Stage Lily Evolution Engine**:
   - Implement pure `evolutionMath.ts` supporting $N \ge 2$ lily stages (`nature -> tech`, extensible for future `frost`).
   - Implement `LilyLayerStack.tsx` and `EvolutionStage.tsx` using `useScrollProgress` (`rAF` direct DOM updates, zero React state re-renders).
4. **Editorial Portfolio Sections**:
   - Implement minimal `SiteNav.tsx` (`Work`, `About`, `Skills`, `Contact`).
   - Implement Scene 3 `ProjectsList.tsx` (name, description, tech stack, GitHub link, optional live demo link).
   - Redesign `AboutSection.tsx`, `SkillsSection.tsx`, and `ContactSection.tsx` in clean, natural editorial language.
5. **Verification & Delivery**:
   - Unit test `evolutionMath.ts` (forward/reverse determinism, $N=2$ and $N=3$ stage extensibility), asset existence, and V2 structural invariants.
   - Verify live visual rendering in headless Chrome at desktop (`1440x900`, `1280x800`) and mobile (`375x667`, `390x844`) viewports, including screenshots inspected visually.
   - Run `npm run typecheck`, `npm test`, and `npm run build`, then commit and push to `origin/main` without rewriting V1 Git history.

## 2. V2 Acceptance Criteria
- [x] `public/images/lily-nature.jpeg` and `public/images/lily-tech.jpeg` render at native `2720:1530` aspect ratio with zero primitive SVG flower substitutes.
- [x] Scene 1 displays the centered natural pink lily visually **in front** of uppercase `BAYASTAN` (transparent fill, thin `#F2A0C5` pink outline), with unobtrusive navigation and a minimal scroll indicator.
- [x] Scene 2 smoothly fades out `BAYASTAN`, progressively reveals the technological lily via synchronized mask + crossfade (no threshold jump, no ghosting/misalignment), glides the flower right, reveals projects on the left, and reverses cleanly on upward scroll.
- [x] Scene 3 keeps the technological lily on the right and displays selected projects on the left using existing typed placeholder data.
- [x] Visitors can click `Work` (`#projects`) to access projects immediately without manually completing the scroll animation.
- [x] Interactive terminal, CLI navigation items, `/` keyboard shortcut, unused terminal styles, and obsolete V1 tests are completely removed.
- [x] About, Skills, and Contact use natural editorial headings and modern sans-serif typography (`Inter`) with subtle monospace accents (`JetBrains Mono`).
- [x] Multi-stage architecture cleanly supports adding a future `frost` lily variant without engine rewrites, while not implementing `frost` yet.
- [x] Responsive mobile layout, `prefers-reduced-motion: reduce`, `npm run typecheck`, `npm test`, and `npm run build` all pass with zero console or HTTP asset errors.
