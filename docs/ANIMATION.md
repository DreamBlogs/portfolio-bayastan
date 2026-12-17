# Animation, Wind & Living ASCII Specification — Spring to Digital

## 1. Procedural Wind Simulation (`windSimulation.ts`)
- **Non-Repeating Harmonics**: Superimposes three incommensurate temporal oscillations ($1$, $\varphi \approx 1.618$, $\sqrt{2} \approx 1.414$) so horizontal breeze and vertical updrafts never exhibit a noticeable loop.
- **Occasional Gusts**: $\text{gust}(t) = \max(0,\ \sin(0.24 t + 0.7)\sin(0.24 \varphi t + 1.9))^3$ produces calm intervals punctuated every ~12–18 seconds by smooth, natural wind swells.
- **Scroll Coupling**: As scroll transformation progress $p$ increases from `0 -> 1`, wind intensity scales smoothly (`1.0x -> 1.85x`), carrying morphing petals and digital characters rightward with heightened energy.

## 2. Sakura Petal -> Digital ASCII Particle System (`sakuraSystem.ts`)
- **Botanical Geometry**: Each petal is an obovate cherry blossom blade with a tapered base and characteristic V-notched bilobed apex, shaded with a delicate blush gradient.
- **3D Aerodynamic Tumble**: Each particle maintains independent `depth` ($0.25..1.0$), spin `yaw`, 3D `pitch` foreshortening (`scaleY = 0.24 + 0.76 * |cos(pitch)|`), and lateral pendulum sway coupled to `pitch`.
- **Foreground & Background Layering**: Particles with `depth < 0.76` render on the background canvas (behind `BAYASTAN` and the lily); particles with `depth >= 0.76` render sparsely on the foreground canvas (drifting gently in front of the lily).
- **Scroll-Driven Petal-to-ASCII Morph**:
  - Each particle has a deterministic `morphAt` threshold $\in [0.14, 0.80]$ and `persistsAsDigital` flag (~44% true).
  - As digital progress crosses `morphAt ± 0.14`, the sakura petal crossfades out while a monospace digital glyph (`0 1 / \ | * + : . #`) fades in along the exact same wind trajectory (or dissolves away if `!persistsAsDigital`, leaving Scene 3 clean and sparse).
  - In Scene 3 (`p > 0.65`), glyph opacity gently attenuates inside the left-hand Selected Work column so project text remains crystal clear.

## 3. Precomputed Living ASCII Lily (`asciiSampler.ts` & `asciiLilyRenderer.ts`)
- **Sampling & Contour Alignment**:
  - Samples luminance, warm stamen chroma, and $3\times 3$ Sobel edge gradients $(G_x, G_y)$ from `lily-nature.jpeg` within the `lily-mask.png` silhouette.
  - Interior shading maps onto the density ramp `` .:-=+*#%@`` with subtle deterministic digital vein accents (`0`, `1`, `&`), while crisp outer petal rims and stems align directional glyphs (`/`, `\`, `|`, `-`) with the local botanical tangent angle.
- **Continuous Photo -> ASCII Wavefront**:
  - Both the natural `<img>` and `<canvas class="ascii-lily-canvas">` share the single `.lily-frame` (`2720:1530`) wrapper, receiving identical parent `translate3d` and `scale` transforms (0px misalignment).
  - During `p: 0.10 -> 0.86`, an inverse radial mask feathers out the natural photograph from the flower's heart `(50%, 47%)` outward while each `AsciiCell` activates across its `revealAt` radial+petal-wave threshold with a brief soft-white/pink wavefront crest highlight.
- **Living Digital Shimmer**:
  - ~12% of cells (stamen tips, petal veins, bright ridges) respond to a slow travelling light wave (`~0.4 Hz`), stepping calmly by at most $\pm 1$ adjacent density character (`* <-> #`, `+ <-> =`, `0 <-> 1`) without noisy random flickering.

## 4. Reduced-Motion Fallback (`prefers-reduced-motion: reduce`)
- Disables continuous `rAF` particle motion, wind loops, and scroll translation.
- Renders a calm static Scene 1 opening hero (`BAYASTAN` behind natural lily) followed by a static two-column Scene 3 displaying Selected Work beside a cleanly rendered static ASCII lily (`shimmer = false`).
