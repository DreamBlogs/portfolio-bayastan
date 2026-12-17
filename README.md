# BAYASTAN — Spring to Digital

Cinematic, minimalist, scroll-driven personal portfolio combining a procedural spring sakura petal atmosphere with the scroll-synchronized metamorphosis of a natural pink lily into an interactive living generative ASCII lily on a pure `#000000` canvas, with bilingual **EN / RU** localization.

## Narrative & Visual Architecture

1. **Spring Atmosphere**: Pre-baked 4-tier DOF cleft cherry blossom (*sakura*) petals—including occasional larger, softly blurred foreground bokeh petals—drift across background and foreground depth planes under an incommensurate multi-harmonic procedural wind simulation with smooth occasional gusts.
2. **Opening Scene (Nature)**: The natural pink lily (`public/images/lily-nature.jpeg`) stands centered in front of the outlined uppercase **BAYASTAN** wordmark (transparent fill, thin `#F2A0C5` pink hairline contour) and a localized blush atmospheric halo, silhouette-masked cleanly via `public/images/lily-mask.png` with an imperceptible vertical bottom stem dissolve. On fine-pointer desktops, subtle layer parallax (`5–15px`) adds spatial depth.
3. **Scroll-Driven Digital Transformation**: Scrolling smoothly fades out **BAYASTAN**, tightens the atmospheric halo, intensifies wind energy, dissolves falling sakura petals into wind-borne monospace ASCII glyphs, and progressively crystallizes the natural lily from its core out to its petal tips into real Canvas 2D ASCII characters while gliding rightward to reveal **Selected work** on the left. Scrolling upward reverses every phase continuously.
4. **Technology Scene (Interactive Living ASCII & Selected Work)**: The living ASCII lily rests on the right—sculpted from precomputed luminance, contour tangents, and a 15-shade pink/soft-white/muted-rose palette with calm travelling light shimmer and localized spring-damped pointer repulsion—accompanied by sparse floating digital glyphs and an expandable editorial project showcase on the left.
5. **Editorial Sections & Bilingual UI**: Clean, readable **About**, **Skills**, and **Contact** sections styled with self-hosted Latin & Cyrillic `Inter` and `JetBrains Mono` subsets, active section navigation, accessible mobile menu (`<= 680px`), and persistent **EN / RU** switching (`localStorage`).

## Tech Stack

- **Framework**: React 19 + TypeScript (`strict: true`, `exactOptionalPropertyTypes: true`) + Vite 6
- **Runtime Dependencies**: Strictly `react` and `react-dom`
- **Rendering**: Native CSS + Canvas 2D (`requestAnimationFrame`) with one-time ASCII precomputation, zero-morph `rAF` shutoff (`0` ticks while `morphProgress === 0`), adaptive mobile/low-power budgets, automatic offscreen/`visibilitychange` pausing, and `prefers-reduced-motion: reduce` static fallback
- **Extensibility**: Declarative `LilyStageDefinition[]` registry (`src/data/lilyStages.ts`) and $N$-stage kinematics (`src/components/evolution/evolutionMath.ts`) ready for a future **Frost Lily** skiing scene

## Local Development

Requires **Node.js >= 20** (tested on Node.js v22 LTS).

```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build
npm run preview
```

## Content Configuration (`src/data/`)

Optional fields containing `[PLACEHOLDER ...]` tokens or left `undefined` are automatically hidden from the public interface so broken links, empty screenshots, or fictional resumes never appear:

- `src/data/profile.ts`
  - **Already configured**: `ownerName` (`Bayastan Taalaibekov` / `Баястан Таалайбеков`), `roleTagline`, `Location` (`Kyrgyzstan, Karakol`), `email` (`taalaibekovbaiastan@gmail.com`), and `github` (`github.com/DreamBlogs`).
  - **Editable placeholders**: `professionalIntro`, `introSummary`, `aboutParagraphs`, `facts` (`focus`, `availability`), and optional `telegram` / `linkedin` contacts.
  - **Optional PDF Resume**: Place a real PDF in `public/resume.pdf` and set `resumePdfUrl: '/resume.pdf'` in `src/data/profile.ts`. The UI verifies file availability (`HEAD` check) before displaying the download button.
  - **Optional SEO / Open Graph**: Set `seo.siteUrl` (e.g. `'https://yourdomain.com'`) and `seo.ogImage` (e.g. `'/images/og-share.jpg'`) once your production domain and social card image exist.
- `src/data/projects.ts` — Localized `title`, `year`, `summary`, `stack`, plus optional `detailedDescription`, `contribution`, `status`, `previewImage` (`{ src, alt }`), `repoUrl`, and `liveUrl`.
- `src/data/skills.ts` — Localized `category` and `items`.

## Production Deployment

`npm run build` outputs a self-contained static bundle in `dist/` (no server runtime, database, or environment variables required).

- **Vercel / Netlify / Cloudflare Pages**:
  - **Build command**: `npm run build`
  - **Output directory**: `dist`
  - **Node.js version**: `20` or `22`
- **GitHub Pages / Static Nginx / S3**:
  - Upload the contents of `dist/` to the site root. If deploying under a subpath (e.g. `https://username.github.io/portfolio-bayastan/`), build with `npx vite build --base=/portfolio-bayastan/`.
