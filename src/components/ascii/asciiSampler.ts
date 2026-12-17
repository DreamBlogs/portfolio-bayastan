/**
 * Precomputed luminance, chroma, and Sobel-contour ASCII sampler for the lily.
 *
 * `buildAsciiGridFromPixels` is a 100% pure function operating on raw RGBA buffers
 * so it can be deterministically unit-tested in Node without a browser DOM, while
 * `sampleImageToAsciiGrid` performs the one-time offscreen Canvas 2D decode in
 * the browser when `lily-nature.jpeg` and `lily-mask.png` finish loading.
 */

export const ASCII_DENSITY_RAMP = ' .:-=+*#%@' as const;

export const ASCII_PALETTE = [
  '#5A3144', // 0: deepest muted mauve shadow
  '#744058', // 1: deep muted rose-plum (shaded foliage / deep folds)
  '#8F516E', // 2: muted dusky pink (foliage midtones)
  '#AC6586', // 3: warm muted rose (foliage highlights / shaded petals)
  '#C67B9E', // 4: soft dusty pink
  '#DC8FB3', // 5: medium sakura pink
  '#EC9EC3', // 6: classic lily pink
  '#F2A0C5', // 7: signature soft pink
  '#F6B4D2', // 8: luminous blush pink
  '#F9C7DF', // 9: light petal blush
  '#FCD9EA', // 10: pale sakura highlight
  '#FEEBF4', // 11: soft ice blush
  '#FFFFFF', // 12: pure soft-white specular ridge
  '#FF78B7', // 13: vibrant rose stamen / anther accent
  '#FF9ACE', // 14: bright stamen highlight
] as const;

export interface AsciiCell {
  readonly col: number;
  readonly row: number;
  /** Normalized cell center in [0, 1] across the 16:9 frame. */
  readonly nx: number;
  readonly ny: number;
  /** Primary resting ASCII character. */
  readonly char: string;
  /** Subtle adjacent shimmer character used gently on eligible living cells. */
  readonly altChar: string;
  /** Index into `ASCII_PALETTE` (0..14) for batched Canvas fillStyle rendering. */
  readonly colorIndex: number;
  /** Cell alpha weight in (0, 1] preserving anti-aliased silhouette softness. */
  readonly alpha: number;
  /** Radial + organic petal-wave reveal threshold in [0, 1] for scroll conversion. */
  readonly revealAt: number;
  /** True (~13% of cells) if cell participates in subtle living digital shimmer. */
  readonly canShimmer: boolean;
  readonly shimmerPhase: number;
}

export interface AsciiLilyGrid {
  readonly cols: number;
  readonly rows: number;
  readonly cells: readonly AsciiCell[];
  /** Cell indices pre-grouped by `colorIndex` for 15-batch fast Canvas drawing. */
  readonly buckets: readonly (readonly number[])[];
}

const clamp = (v: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, v));

export function getAdaptiveAsciiDimensions(isMobile: boolean): {
  readonly cols: number;
  readonly rows: number;
} {
  // 16:9 frame with ~0.58 monospace cell aspect ratio -> rows ≈ cols * 0.33
  return isMobile ? { cols: 152, rows: 50 } : { cols: 248, rows: 82 };
}

function contourCharFromTangent(tangentRad: number, highDensity: boolean): string {
  // Normalize angle to [0, pi)
  let a = tangentRad % Math.PI;
  if (a < 0) a += Math.PI;
  const deg = (a * 180) / Math.PI;

  if (deg < 22.5 || deg >= 157.5) {
    return highDensity ? '=' : '-';
  }
  if (deg < 67.5) {
    // Note: screen Y points downward, so positive dy/dx is '\' and negative is '/'
    return '\\';
  }
  if (deg < 112.5) {
    return '|';
  }
  return '/';
}

/**
 * Pure precomputation converting raw `cols x rows` RGBA pixel data (plus optional
 * silhouette alpha mask RGBA buffer) into a compact, palette-bucketed `AsciiLilyGrid`.
 */
export function buildAsciiGridFromPixels(params: {
  readonly cols: number;
  readonly rows: number;
  readonly imageRgba: Uint8ClampedArray | Uint8Array;
  readonly maskRgba?: Uint8ClampedArray | Uint8Array;
}): AsciiLilyGrid {
  const { cols, rows, imageRgba, maskRgba } = params;
  const total = cols * rows;

  const lum = new Float32Array(total);
  const alphaBuf = new Float32Array(total);
  const isFoliage = new Uint8Array(total);
  const isAnther = new Uint8Array(total);

  for (let i = 0; i < total; i += 1) {
    const p = i * 4;
    const r = (imageRgba[p] ?? 0) / 255;
    const g = (imageRgba[p + 1] ?? 0) / 255;
    const b = (imageRgba[p + 2] ?? 0) / 255;
    const imgA = (imageRgba[p + 3] ?? 255) / 255;

    // Mask PNG stores silhouette alpha in channel p + 3
    const maskA = maskRgba ? (maskRgba[p + 3] ?? 0) / 255 : imgA;

    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const chroma = maxC - minC;

    // Detect botanical green foliage vs warm golden anthers vs pink/white petals
    const foliage = g > r * 1.04 && g > b * 1.12;
    const anther = r > 0.26 && r > b * 1.9 && g < r * 0.78 && chroma > 0.16;

    isFoliage[i] = foliage ? 1 : 0;
    isAnther[i] = anther ? 1 : 0;

    // Perceptual luminance stretched across petal dynamic range for 3D chiaroscuro depth
    let l = 0.299 * r + 0.587 * g + 0.114 * b;
    if (foliage) {
      l = clamp((l - 0.04) * 1.55);
    } else if (anther) {
      l = clamp(l * 1.45 + 0.18);
    } else {
      // Stretch [0.16..0.88] -> [0..1] with gamma 1.42 so petal valleys, midtones, and ridges separate richly
      const stretched = clamp((l - 0.16) / 0.72);
      l = Math.pow(stretched, 1.42);
    }

    // Fallback foreground check if no external mask provided
    const inferredAlpha = maskRgba
      ? maskA
      : clamp((maxC + chroma * 1.8 - 0.06) * 8);

    lum[i] = l;
    alphaBuf[i] = inferredAlpha;
  }

  // Local 3x3 unsharp contrast enhancement + Sobel gradient (Gx, Gy)
  const enhanced = new Float32Array(total);
  const edgeMag = new Float32Array(total);
  const edgeTan = new Float32Array(total);

  const at = (c: number, r: number): number => {
    const cc = Math.min(cols - 1, Math.max(0, c));
    const rr = Math.min(rows - 1, Math.max(0, r));
    const idx = rr * cols + cc;
    return (lum[idx] ?? 0) * (alphaBuf[idx] ?? 0);
  };

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const idx = row * cols + col;
      if ((alphaBuf[idx] ?? 0) < 0.12) continue;

      const tl = at(col - 1, row - 1);
      const tc = at(col, row - 1);
      const tr = at(col + 1, row - 1);
      const ml = at(col - 1, row);
      const mc = lum[idx] ?? 0;
      const mr = at(col + 1, row);
      const bl = at(col - 1, row + 1);
      const bc = at(col, row + 1);
      const br = at(col + 1, row + 1);

      const localMean = (tl + tc + tr + ml + mc + mr + bl + bc + br) / 9;
      // Unsharp boost accentuates petal ribs, dewdrops, and leaf veins without washing out shadows
      enhanced[idx] = clamp(mc + (mc - localMean) * 1.45);

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      edgeMag[idx] = Math.hypot(gx, gy);
      // Tangent is perpendicular to gradient vector (gx, gy)
      edgeTan[idx] = Math.atan2(gy, gx) + Math.PI * 0.5;
    }
  }

  // First pass: measure max radial distance from flower core (0.50, 0.47) to normalize revealAt in [0, 1]
  const coreX = 0.5;
  const coreY = 0.47;
  let maxRadialScore = 0.01;

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const idx = row * cols + col;
      if ((alphaBuf[idx] ?? 0) < 0.14) continue;
      const nx = (col + 0.5) / cols;
      const ny = (row + 0.5) / rows;
      // Aspect-corrected radial distance + subtle 6-petal angular harmonic
      const dx = (nx - coreX) * 1.75;
      const dy = ny - coreY;
      const angle = Math.atan2(dy, dx);
      const score = Math.hypot(dx, dy) * (1 - 0.08 * Math.cos(angle * 6));
      if (score > maxRadialScore) maxRadialScore = score;
    }
  }

  const cells: AsciiCell[] = [];
  const bucketArrays: number[][] = Array.from(
    { length: ASCII_PALETTE.length },
    () => []
  );

  const rampMax = ASCII_DENSITY_RAMP.length - 1; // 9

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const idx = row * cols + col;
      const a = alphaBuf[idx] ?? 0;
      if (a < 0.24) continue;

      const tone = enhanced[idx] ?? 0;
      if (tone < 0.035 && a < 0.55) continue;

      const nx = (col + 0.5) / cols;
      const ny = (row + 0.5) / rows;
      const mag = edgeMag[idx] ?? 0;
      const foliage = isFoliage[idx] === 1;
      const anther = isAnther[idx] === 1;

      // Map tone -> character density ramp (1..9; skip ' ' for active foreground cells)
      const rampIdx = Math.max(1, Math.min(rampMax, Math.round(tone * rampMax)));
      let primaryChar = ASCII_DENSITY_RAMP[rampIdx] ?? '*';
      let altChar =
        ASCII_DENSITY_RAMP[Math.min(rampMax, Math.max(1, rampIdx + (rampIdx >= 8 ? -1 : 1)))] ??
        '+';

      //Deterministic hash for subtle digital vein characters ('0', '1', '&') without random flicker
      const cellHash = ((col * 73856093) ^ (row * 19349663)) >>> 0;

      // Along crisp silhouette rims or sharp filament/petal ridges, align calligraphic contour strokes
      if ((a < 0.78 && mag > 0.24) || (mag > 0.58 && tone < 0.76)) {
        primaryChar = contourCharFromTangent(edgeTan[idx] ?? 0, tone > 0.52);
        altChar = primaryChar;
      } else if (anther) {
        primaryChar = tone > 0.65 ? '#' : '%';
        altChar = (cellHash & 1) === 0 ? '0' : '1';
      } else if (rampIdx >= 4 && rampIdx <= 7 && cellHash % 13 === 0) {
        // Subtle digital character weave ('0', '1', '&') matched to optical density
        if (rampIdx >= 6) {
          primaryChar = cellHash % 26 === 0 ? '&' : '0';
          altChar = '#';
        } else {
          primaryChar = '1';
          altChar = '+';
        }
      }

      // Map into curated 15-shade pink / soft-white / muted-pink palette
      let colorIndex: number;
      if (anther) {
        colorIndex = tone > 0.62 ? 14 : 13;
      } else if (foliage) {
        // Muted dusky rose / mauve shades (indices 0..4) preserving leaf depth
        colorIndex = Math.min(4, Math.max(0, Math.round(tone * 5.2)));
      } else {
        // Main pink & soft-white petal ramp (indices 2..12)
        colorIndex = Math.min(12, Math.max(2, Math.round(2 + tone * 10.4)));
      }

      const dx = (nx - coreX) * 1.75;
      const dy = ny - coreY;
      const angle = Math.atan2(dy, dx);
      const radialScore = Math.hypot(dx, dy) * (1 - 0.08 * Math.cos(angle * 6));
      const revealAt = clamp(radialScore / maxRadialScore);

      // ~13% of cells gently shimmer along veins, stamens, and highlights
      const canShimmer =
        anther || (tone > 0.34 && (cellHash % 8 === 0 || mag > 0.44));
      const shimmerPhase = (cellHash % 628) / 100;

      const cellIndex = cells.length;
      cells.push({
        col,
        row,
        nx,
        ny,
        char: primaryChar,
        altChar,
        colorIndex,
        alpha: clamp(a * (0.72 + 0.28 * tone)),
        revealAt,
        canShimmer,
        shimmerPhase,
      });
      bucketArrays[colorIndex]?.push(cellIndex);
    }
  }

  return {
    cols,
    rows,
    cells,
    buckets: bucketArrays,
  };
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to decode image: ${src}`));
    img.src = src;
  });
}

/**
 * Browser helper: loads `imageSrc` and `maskSrc` once and precomputes `AsciiLilyGrid`
 * for the requested resolution tier. Cached by key so resizing back never re-decodes.
 */
const gridCache = new Map<string, Promise<AsciiLilyGrid>>();

export function preloadAsciiLilyGrid(
  imageSrc: string,
  maskSrc: string,
  isMobile: boolean
): Promise<AsciiLilyGrid> {
    const { cols, rows } = getAdaptiveAsciiDimensions(isMobile);
  // Low-power devices use slightly lighter desktop resolution while preserving aspect
  const effectiveCols = !isMobile &&
    typeof navigator !== 'undefined' &&
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 4
    ? 200
    : cols;
  const effectiveRows = effectiveCols === 200 ? 66 : rows;
  const cacheKey = `${imageSrc}|${maskSrc}|${effectiveCols}x${effectiveRows}`;
  const existing = gridCache.get(cacheKey);
  if (existing) return existing;

  const job = Promise.all([loadHtmlImage(imageSrc), loadHtmlImage(maskSrc)]).then(
    ([img, mask]) => {
      const sampleCanvas = document.createElement('canvas');
      sampleCanvas.width = effectiveCols;
      sampleCanvas.height = effectiveRows;
      const ctx = sampleCanvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        return { cols: effectiveCols, rows: effectiveRows, cells: [], buckets: [] };
      }

      ctx.clearRect(0, 0, effectiveCols, effectiveRows);
      ctx.drawImage(img, 0, 0, effectiveCols, effectiveRows);
      const imageRgba = ctx.getImageData(0, 0, effectiveCols, effectiveRows).data;

      ctx.clearRect(0, 0, effectiveCols, effectiveRows);
      ctx.drawImage(mask, 0, 0, effectiveCols, effectiveRows);
      const maskRgba = ctx.getImageData(0, 0, effectiveCols, effectiveRows).data;

      return buildAsciiGridFromPixels({
        cols: effectiveCols,
        rows: effectiveRows,
        imageRgba,
        maskRgba,
      });
    }
  );

  gridCache.set(cacheKey, job);
  return job;
}
