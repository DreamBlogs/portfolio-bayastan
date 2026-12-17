# Animation, Parallax & Living ASCII Specification — Spring to Digital

## 1. Procedural Wind Simulation (`windSimulation.ts`)
- **Non-Repeating Harmonics**: Superimposes three incommensurate temporal oscillations ($1$, $\varphi \approx 1.618$, $\sqrt{2} \approx 1.414$) so horizontal breeze and vertical updrafts never exhibit a noticeable loop.
- **Occasional Gusts**: $\text{gust}(t) = \max(0,\ \sin(0.24 t + 0.7)\sin(0.24 \varphi t + 1.9))^3$ produces calm intervals punctuated every ~12–18 seconds by smooth, natural wind swells.
- **Scroll Coupling**: As scroll transformation progress $p$ increases from `0 -> 1`, wind intensity scales smoothly (`1.0x -> 1.85x`).

## 2. 4-Tier Sakura Petal -> Digital ASCII Particle System (`sakuraSystem.ts`)
- **Botanical Geometry & 4 DOF Tiers**: Pre-baked `88x88` cleft V-notched cherry blossom sprites cover far soft background bokeh (Tier 0), crisp midplane focus (Tier 1), near foreground bokeh (Tier 2), and 2–3 occasional larger (`28–36px`, `4.6px` blur) peripheral foreground bokeh petals (Tier 3) that drift unobtrusively near viewport edges and fade during digital conversion.
- **3D Aerodynamic Tumble**: Independent `depth` ($0.24..1.0$), spin `yaw`, 3D `pitch` foreshortening, and lateral pendulum sway.
- **Scroll-Driven Petal-to-ASCII Morph**: Persisting particles (~44%) crossfade smoothly from sakura petals into wind-borne monospace glyphs (`0 1 / \ | * + : . #`), attenuating over the left-hand Selected Work text column in Scene 3.

## 3. Desktop Pointer Parallax (`usePointerParallax.ts`)
- **Layer Displacement Budget (`5–15px`)**:
  - `.wordmark-wrap`: `-6px` (recedes gently behind the flower).
  - `.lily-halo-parallax`: `+5px` (mid-background drift).
  - `.lily-parallax`: `+9.5px` (focal centerpiece response, wrapping `.lily-frame` so photo & ASCII layers stay 100% registered).
  - `AtmosphereController`: `+14px` scaled per particle depth (`~3.5px` far bg to `~14px` near fg).
- **Lifecycle**: Frame-rate-independent exponential smoothing (`stepPointerSmoothing`), settling cleanly back to `(0, 0)` on `pointerleave` and halting its `rAF` loop once settled. Disabled automatically on touch devices (`pointerType === 'touch'` or `!(hover: hover) and (pointer: fine)`) and when `prefers-reduced-motion: reduce` is active.

## 4. Precomputed Interactive Living ASCII Lily (`asciiSampler.ts` & `asciiLilyRenderer.ts`)
- **Sampling & Contour Alignment**: Samples luminance, warm stamen chroma, and $3\times 3$ Sobel edge tangents once per resolution tier (`248x82` desktop, `200x66` low-power, `152x50` mobile) onto `ASCII_DENSITY_RAMP` (`` .:-=+*#%@``) plus directional contour strokes (`/ \ | - =`) and subtle digital vein glyphs (`0 1 &`).
- **Continuous Photo -> ASCII Wavefront**: Inverse radial retreat mask on `.lily-photo` paired with per-cell radial+6-petal-harmonic `revealAt` wavefront crystallization. While `morphProgress <= 0.001`, the ASCII `rAF` loop stops completely (`0` ticks/sec).
- **Interactive Pointer Repulsion**: On fine-pointer desktops, visible characters within a localized radius (`~13.5%` of minor frame dimension, `~80–90px`) gently push away from the cursor (`<= 7.5px`, smooth $C^1$ falloff) with ~25% temporarily stepping to their adjacent `altChar` while preserving palette shading, springing smoothly back to rest when the cursor leaves.

## 5. Reduced-Motion & Keyboard Focus Safety
- `prefers-reduced-motion: reduce` disables particle, parallax, repulsion, and scroll-translation loops, rendering a clean static natural-lily hero followed by a static two-column Selected Work + static ASCII lily showcase.
- When `.work__column` is transparent in Scene 1 (`opacity <= 0.02`), `visibility: hidden` prevents invisible project links from trapping keyboard `Tab` focus.
