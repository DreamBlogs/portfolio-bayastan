# Interactive Monospace & Lily Portfolio

Minimalist developer portfolio combining a retro interactive CLI terminal, high-contrast ASCII-inspired structure, and a scroll-synchronized 9-layer botanical SVG lily bloom on a pure `#000000` canvas.

## Tech Stack

- **Build**: Vite
- **UI**: React 19 + TypeScript (`strict: true`)
- **Styling**: Native modular CSS + Custom Properties (`#000000`, `#F2A0C5`, `#FF69B4`, `#777777`, `#FFFFFF`) + self-hosted `JetBrains Mono` & `IBM Plex Mono` WOFF2 subsets
- **Animation**: Inline 9-layer SVG driven by a zero-rerender `requestAnimationFrame` DOM ref controller (`useScrollProgress`) with `prefers-reduced-motion` support
- **Runtime Dependencies**: Strictly `react` and `react-dom` (zero third-party UI or animation libraries, zero backend, zero database)

## Local Development

Requires **Node.js >= 20** (tested on Node.js v22 LTS).

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server
npm run dev

# 3. Run strict TypeScript check
npm run typecheck

# 4. Run deterministic unit & integration tests
npm test

# 5. Build static production bundle into dist/
npm run build

# 6. Preview production bundle locally
npm run preview
```

## Replacing Portfolio Placeholders

All personal copy is isolated in `src/data/` and `index.html` using `[PLACEHOLDER]` tokens:

1. **`index.html`** — Replace `[YOUR_NAME]` in `<title>`.
2. **`src/data/profile.ts`** — Replace `ownerName`, `terminalHandle`, `roleTagline`, `introSummary`, `aboutParagraphs`, `facts`, and `contacts` (`email`, `github`, `linkedin`).
3. **`src/data/quotes.ts`** — Replace `[QUOTE_01_TEXT]`–`[QUOTE_04_TEXT]` and optional `[QUOTE_0X_SOURCE_OPTIONAL]` captions shown as the lily opens.
4. **`src/data/skills.ts`** — Replace `[SKILL_CATEGORY_01_LANGUAGES]`..`03` and `[SKILL_0X_ITEM_X]` entries.
5. **`src/data/projects.ts`** — Replace `[project-0X-slug]`, `[PROJECT_0X_TITLE]`, `[PROJECT_0X_YEAR]`, `[PROJECT_0X_SUMMARY]`, `stack` items, `repoUrl`, and `liveUrl`.

## Documentation

- [`AGENTS.md`](AGENTS.md) — Architectural and visual invariants
- [`docs/PROJECT.md`](docs/PROJECT.md) — Scope, sections, and terminal command spec
- [`docs/DESIGN.md`](docs/DESIGN.md) — Palette, WCAG contrast ratios, and responsive grid
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Zero-rerender scroll boundary and file map
- [`docs/ANIMATION.md`](docs/ANIMATION.md) — 9-layer SVG kinematics and quote envelopes
- [`docs/TASKS.md`](docs/TASKS.md) — Milestones (`M1`–`M6`) and verification criteria
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — Architectural Decision Records
