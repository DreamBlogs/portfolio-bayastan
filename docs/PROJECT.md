# Project Specification

## 1. Vision
An interactive developer portfolio that merges retro terminal minimalism, high-contrast ASCII-inspired structure, and poetic scroll-driven storytelling centered around an animated layered SVG lily flower.

Core qualities:
- **Pure black canvas (`#000000`)** with soft/hot pink botanical accents and 100% monospace typography.
- **Tactile scroll narrative**: A closed lily bud sits at center stage; scrolling down smoothly unfurls the flower while revealing flanking quotes; scrolling up reverses the bloom deterministically.
- **Dual exploration**: Visitors can read through five minimalist portfolio sections sequentially or query content interactively via an embedded terminal CLI.
- **Zero backend**: Static client-side site with typed content files—no server, database, or CMS.

## 2. Portfolio Sections & Content Rules
All content must come from typed static data modules (`src/data/`). **Do not invent personal biographies, social links, or fictional projects**; use explicit placeholder tokens until real content is supplied by the owner.

1. **Introduction**: Minimalist terminal banner/prompt, owner name placeholder (`[OWNER_NAME]`), role/tagline placeholder (`[ROLE_TAGLINE]`), and scroll cue into/out of the lily bloom stage.
2. **About Me**: Short monospace prose block (`[ABOUT_BIO]`) and optional key facts (`location`, `focus`, `status` placeholders).
3. **Skills**: Categorized plain-text / ASCII-aligned lists (e.g., Languages, Systems/Web, Tooling placeholders).
4. **Projects**: Minimalist entries (`[PROJECT_SLUG]`, title, one-line summary, tech tags, repository/live URL placeholders) separated by whitespace and ASCII markers—no cards or thumbnails.
5. **Contact**: Direct text links (`email`, `github`, `linkedin`, or custom links placeholders) formatted as terminal endpoints.

## 3. Interactive Terminal Requirements
The terminal shares the same `src/data/` source of truth as the visual sections.

| Command | Behavior |
| :--- | :--- |
| `help` | Lists available commands with one-line descriptions. |
| `about` | Prints the About Me summary to the terminal log (with optional jump link to section). |
| `skills` | Prints categorized skills in aligned monospace columns. |
| `projects` | Lists projects with slugs, stack tags, and clickable URLs. |
| `contact` | Prints contact channels as clickable links. |
| `clear` | Clears terminal output history back to an empty prompt. |

Additional UX requirements:
- Unknown commands return a concise message (`command not found: <input>. type 'help'`).
- `ArrowUp` / `ArrowDown` cycle command history within the current session.
- Clicking the terminal container or pressing `/` (when outside an input) focuses the prompt; `Escape` blurs it so keyboard page scrolling works without trapping focus.
- Never auto-focus the `<input>` on initial load or mobile viewports (prevents unexpected virtual keyboard popups and scroll hijacking).

## 4. Technical Requirements
- **Frontend only**: Static HTML/CSS/TS bundle built with Vite + React + TypeScript.
- **Frame rate**: 60fps scroll animation on modern desktop and mobile devices; zero idle CPU usage when not scrolling.
- **Bundle budget**: Zero heavy UI/animation libraries; initial JS + CSS payload target `< 80 KB` gzipped (excluding WOFF2 fonts).
- **Responsiveness**: Functional and collision-free from `320px` mobile width through ultrawide desktop (`2560px+`).
- **Accessibility**: Keyboard navigable, screen-reader legible (`aria-live` terminal output, semantic headings), WCAG AA/AAA text contrast, and `prefers-reduced-motion: reduce` compliance.

## 5. MVP Scope vs. Out-of-Scope

### In Scope (MVP)
- Pure black monospace design system (`JetBrains Mono` / `IBM Plex Mono`).
- Sticky scroll-linked SVG lily bloom animation (`0.0` closed bud to `1.0` open bloom, reversible).
- Left and right scroll-synchronized quote reveals.
- Five portfolio sections populated via typed placeholder data modules.
- Interactive terminal supporting `help`, `about`, `projects`, `skills`, `contact`, `clear`, and session command history.
- Mobile layout adaptation and reduced-motion fallback.

### Out of Scope (Non-Goals)
- Backend servers, APIs, databases, or contact form endpoints (use `mailto:` / external links).
- WebGL / HTML5 `<canvas>` particle systems or shaders.
- Sound effects or background audio.
- Light theme or multi-theme switcher.
- Complex POSIX emulation (pipes, flags, virtual directory trees) beyond the defined portfolio commands.

## 6. Complexity Summary
Overall project complexity: **Medium**.
- **Low complexity**: Static data layer, CSS token system, minimalist portfolio sections, build tooling.
- **Medium complexity**: Accessible terminal emulator UX, deterministic 60fps scroll controller, mobile viewport stability.
- **Medium-High complexity**: Crafting multi-layered botanical SVG lily geometry whose 2D petal transforms read convincingly as a 3D blooming flower.
