/**
 * High-performance batched Canvas 2D renderer for the precomputed living ASCII lily.
 *
 * Groups draw calls across the 15 quantized pink/soft-white palette buckets,
 * renders active conversion wavefront highlights during scroll, calm travelling
 * character shimmer when settled, and localized spring-damped pointer repulsion.
 */

import {
  ASCII_PALETTE,
  type AsciiLilyGrid,
} from './asciiSampler.ts';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
};

export interface AsciiInteractionBuffers {
  readonly offsetX: Float32Array;
  readonly offsetY: Float32Array;
  readonly excitation: Float32Array;
  hasActiveDisplacement: boolean;
}

export function createAsciiInteractionBuffers(
  cellCount: number
): AsciiInteractionBuffers {
  return {
    offsetX: new Float32Array(cellCount),
    offsetY: new Float32Array(cellCount),
    excitation: new Float32Array(cellCount),
    hasActiveDisplacement: false,
  };
}

/**
 * Pure localized pointer repulsion target for a cell at `(cellX, cellY)` given
 * local pointer `(pointerX, pointerY)` and `radiusPx`. Exported for unit tests.
 */
export function computePointerRepulsionTarget(
  cellX: number,
  cellY: number,
  pointerX: number,
  pointerY: number,
  radiusPx: number,
  maxDisplacementPx = 7.5
): { readonly dx: number; readonly dy: number; readonly excite: number } {
  if (radiusPx <= 0) {
    return { dx: 0, dy: 0, excite: 0 };
  }
  const rx = cellX - pointerX;
  const ry = cellY - pointerY;
  const distSq = rx * rx + ry * ry;
  const rSq = radiusPx * radiusPx;
  if (distSq >= rSq) {
    return { dx: 0, dy: 0, excite: 0 };
  }

  const dist = Math.sqrt(distSq);
  const u = dist / radiusPx; // [0, 1)
  // Smooth C1 falloff: 1 at center -> 0 with zero derivative at u = 1
  const oneMinusU = 1 - u;
  const falloff = oneMinusU * oneMinusU * (1 + 0.5 * u);
  const mag = falloff * maxDisplacementPx;

  if (dist < 0.001) {
    return { dx: 0, dy: -mag, excite: falloff };
  }
  return {
    dx: (rx / dist) * mag,
    dy: (ry / dist) * mag,
    excite: falloff,
  };
}

/**
 * Advances spring-damped pointer displacement buffers across all cells.
 * Returns `true` if any cell still has non-negligible residual displacement.
 */
export function stepAsciiPointerInteraction(params: {
  readonly grid: AsciiLilyGrid;
  readonly buffers: AsciiInteractionBuffers;
  readonly width: number;
  readonly height: number;
  readonly pointerLocalX: number;
  readonly pointerLocalY: number;
  readonly pointerActive: boolean;
  readonly dtSec: number;
}): boolean {
  const {
    grid,
    buffers,
    width,
    height,
    pointerLocalX,
    pointerLocalY,
    pointerActive,
    dtSec,
  } = params;

  const count = grid.cells.length;
  if (count === 0 || width <= 0 || height <= 0) return false;
  if (!pointerActive && !buffers.hasActiveDisplacement) {
    return false;
  }

  const dt = Math.min(0.05, Math.max(0.001, dtSec));
  const spring = 1 - Math.pow(1 - 0.17, dt * 60);
  const cellW = width / grid.cols;
  const cellH = height / grid.rows;
  // Localized influence radius (~13% of minor frame dimension, ~80-90px on desktop)
  const radiusPx = Math.min(width, height) * 0.135;

  let anyActive = false;

  for (let i = 0; i < count; i += 1) {
    const cell = grid.cells[i];
    if (!cell) continue;

    let targetDx = 0;
    let targetDy = 0;
    let targetEx = 0;

    if (pointerActive) {
      const cx = (cell.col + 0.5) * cellW;
      const cy = (cell.row + 0.5) * cellH;
      // Fast axis-aligned bounding box reject before sqrt
      if (
        Math.abs(cx - pointerLocalX) < radiusPx &&
        Math.abs(cy - pointerLocalY) < radiusPx
      ) {
        const rep = computePointerRepulsionTarget(
          cx,
          cy,
          pointerLocalX,
          pointerLocalY,
          radiusPx
        );
        targetDx = rep.dx;
        targetDy = rep.dy;
        targetEx = rep.excite;
      }
    }

    const curX = buffers.offsetX[i] ?? 0;
    const curY = buffers.offsetY[i] ?? 0;
    const curE = buffers.excitation[i] ?? 0;

    const nextX = curX + (targetDx - curX) * spring;
    const nextY = curY + (targetDy - curY) * spring;
    const nextE = curE + (targetEx - curE) * spring;

    if (
      Math.abs(nextX) > 0.04 ||
      Math.abs(nextY) > 0.04 ||
      nextE > 0.01
    ) {
      buffers.offsetX[i] = nextX;
      buffers.offsetY[i] = nextY;
      buffers.excitation[i] = nextE;
      anyActive = true;
    } else if (curX !== 0 || curY !== 0 || curE !== 0) {
      buffers.offsetX[i] = 0;
      buffers.offsetY[i] = 0;
      buffers.excitation[i] = 0;
    }
  }

  buffers.hasActiveDisplacement = anyActive;
  return anyActive;
}

export interface RenderAsciiLilyParams {
  readonly ctx: CanvasRenderingContext2D;
  readonly grid: AsciiLilyGrid;
  readonly width: number;
  readonly height: number;
  /** Normalized photo->ASCII conversion progress in [0, 1]. */
  readonly morphProgress: number;
  /** Elapsed animation time (sec); pass 0 when `animateShimmer` is false. */
  readonly timeSec: number;
  readonly animateShimmer: boolean;
  readonly interaction?: AsciiInteractionBuffers | null;
}

export function computeCellWavefrontState(
  revealAt: number,
  morphProgress: number
): { readonly alpha: number; readonly isWavefrontCrest: boolean } {
  const m = clamp01(morphProgress);
  if (m <= 0.001) {
    return { alpha: 0, isWavefrontCrest: false };
  }
  if (m >= 0.999) {
    return { alpha: 1, isWavefrontCrest: false };
  }

  const front = -0.1 + m * 1.24;
  const alpha = smoothstep(revealAt - 0.14, revealAt + 0.1, front);
  const distToFront = Math.abs(front - revealAt);
  const isWavefrontCrest = alpha > 0.18 && distToFront < 0.075;

  return { alpha, isWavefrontCrest };
}

const reusableCrestIndices: number[] = [];
const reusableShimmerIndices: number[] = [];

export function renderAsciiLily({
  ctx,
  grid,
  width,
  height,
  morphProgress,
  timeSec,
  animateShimmer,
  interaction,
}: RenderAsciiLilyParams): void {
  if (width <= 0 || height <= 0) return;
  ctx.clearRect(0, 0, width, height);

  const m = clamp01(morphProgress);
  if (m <= 0.001 || grid.cells.length === 0) {
    return;
  }

  const cellW = width / grid.cols;
  const cellH = height / grid.rows;
  const fontPx = Math.max(5.5, Math.min(cellH * 0.98, cellW * 1.66));

  ctx.save();
  ctx.font = `500 ${fontPx.toFixed(2)}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const isFullyRevealed = m >= 0.999;
  const crestIndices = reusableCrestIndices;
  const shimmerHighlightIndices = reusableShimmerIndices;
  crestIndices.length = 0;
  shimmerHighlightIndices.length = 0;

  for (let b = 0; b < grid.buckets.length; b += 1) {
    const indices = grid.buckets[b];
    if (!indices || indices.length === 0) continue;

    ctx.fillStyle = ASCII_PALETTE[b] ?? '#F2A0C5';

    for (let k = 0; k < indices.length; k += 1) {
      const cellIdx = indices[k];
      if (cellIdx === undefined) continue;
      const cell = grid.cells[cellIdx];
      if (!cell) continue;

      let waveAlpha = 1;
      if (!isFullyRevealed) {
        const wf = computeCellWavefrontState(cell.revealAt, m);
        if (wf.alpha <= 0.015) continue;
        waveAlpha = wf.alpha;
        if (wf.isWavefrontCrest) {
          crestIndices.push(cellIdx);
          continue;
        }
      }

      const dx = interaction ? (interaction.offsetX[cellIdx] ?? 0) : 0;
      const dy = interaction ? (interaction.offsetY[cellIdx] ?? 0) : 0;
      const ex = interaction ? (interaction.excitation[cellIdx] ?? 0) : 0;

      let glyph = cell.char;
      // Subtle temporary adjacent-density character shift on ~25% of pointer-excited cells
      if (ex > 0.34 && ((cell.col * 7 + cell.row * 13) & 3) === 0) {
        glyph = cell.altChar;
      } else if (animateShimmer && cell.canShimmer) {
        const wave = Math.sin(
          cell.nx * 5.2 - cell.ny * 3.8 - timeSec * 1.55 + cell.shimmerPhase
        );
        if (wave > 0.76) {
          glyph = cell.altChar;
          if (wave > 0.91 && cell.colorIndex >= 7) {
            shimmerHighlightIndices.push(cellIdx);
            continue;
          }
        }
      }

      ctx.globalAlpha = cell.alpha * waveAlpha;
      ctx.fillText(
        glyph,
        (cell.col + 0.5) * cellW + dx,
        (cell.row + 0.5) * cellH + dy
      );
    }
  }

  if (crestIndices.length > 0) {
    ctx.fillStyle = '#FFF2F8';
    ctx.globalAlpha = 0.95;
    for (let i = 0; i < crestIndices.length; i += 1) {
      const cellIdx = crestIndices[i];
      if (cellIdx === undefined) continue;
      const cell = grid.cells[cellIdx];
      if (!cell) continue;
      const dx = interaction ? (interaction.offsetX[cellIdx] ?? 0) : 0;
      const dy = interaction ? (interaction.offsetY[cellIdx] ?? 0) : 0;
      ctx.fillText(
        cell.altChar,
        (cell.col + 0.5) * cellW + dx,
        (cell.row + 0.5) * cellH + dy
      );
    }
  }

  if (shimmerHighlightIndices.length > 0) {
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.92;
    for (let i = 0; i < shimmerHighlightIndices.length; i += 1) {
      const cellIdx = shimmerHighlightIndices[i];
      if (cellIdx === undefined) continue;
      const cell = grid.cells[cellIdx];
      if (!cell) continue;
      const dx = interaction ? (interaction.offsetX[cellIdx] ?? 0) : 0;
      const dy = interaction ? (interaction.offsetY[cellIdx] ?? 0) : 0;
      ctx.fillText(
        cell.altChar,
        (cell.col + 0.5) * cellW + dx,
        (cell.row + 0.5) * cellH + dy
      );
    }
  }

  ctx.restore();
}
