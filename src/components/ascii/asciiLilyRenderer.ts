/**
 * High-performance batched Canvas 2D renderer for the precomputed living ASCII lily.
 *
 * Groups draw calls across the 15 quantized pink/soft-white palette buckets and
 * renders active conversion wavefront highlights during scroll plus calm,
 * non-random living character shimmer when settled.
 */

import {
  ASCII_PALETTE,
  type AsciiCell,
  type AsciiLilyGrid,
} from './asciiSampler.ts';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
};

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
}

/**
 * Computes an individual cell's visibility and wavefront crest glow for a given
 * `morphProgress` in [0, 1]. Exported as a pure helper for unit testing.
 */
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

  // Scale morphProgress across [-0.14, 1.14] so revealAt=0 starts cleanly at m=0 and revealAt=1 finishes cleanly at m=1
  const front = -0.1 + m * 1.24;
  const alpha = smoothstep(revealAt - 0.14, revealAt + 0.1, front);
  const distToFront = Math.abs(front - revealAt);
  const isWavefrontCrest = alpha > 0.18 && distToFront < 0.075;

  return { alpha, isWavefrontCrest };
}

export function renderAsciiLily({
  ctx,
  grid,
  width,
  height,
  morphProgress,
  timeSec,
  animateShimmer,
}: RenderAsciiLilyParams): void {
  if (width <= 0 || height <= 0) return;
  ctx.clearRect(0, 0, width, height);

  const m = clamp01(morphProgress);
  if (m <= 0.001 || grid.cells.length === 0) {
    return;
  }

  const cellW = width / grid.cols;
  const cellH = height / grid.rows;
  // Crisp monospace sizing calibrated to fill the grid harmoniously without colliding
  const fontPx = Math.max(5.5, Math.min(cellH * 0.98, cellW * 1.66));

  ctx.save();
  ctx.font = `500 ${fontPx.toFixed(2)}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const isFullyRevealed = m >= 0.999;
  const crestCells: AsciiCell[] = [];
  const shimmerHighlightCells: AsciiCell[] = [];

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
          crestCells.push(cell);
          continue;
        }
      }

      let glyph = cell.char;
      if (animateShimmer && cell.canShimmer) {
        // Slow diagonal silk-light wave travelling gently across the petals (~0.38 Hz)
        const wave = Math.sin(
          cell.nx * 5.2 - cell.ny * 3.8 - timeSec * 1.55 + cell.shimmerPhase
        );
        if (wave > 0.76) {
          glyph = cell.altChar;
          if (wave > 0.91 && cell.colorIndex >= 7) {
            shimmerHighlightCells.push(cell);
            continue;
          }
        }
      }

      ctx.globalAlpha = cell.alpha * waveAlpha;
      ctx.fillText(
        glyph,
        (cell.col + 0.5) * cellW,
        (cell.row + 0.5) * cellH
      );
    }
  }

  // Draw active scroll conversion wavefront crest in luminous soft ice-blush
  if (crestCells.length > 0) {
    ctx.fillStyle = '#FFF2F8';
    ctx.globalAlpha = 0.95;
    for (let i = 0; i < crestCells.length; i += 1) {
      const cell = crestCells[i];
      if (!cell) continue;
      ctx.fillText(
        cell.altChar,
        (cell.col + 0.5) * cellW,
        (cell.row + 0.5) * cellH
      );
    }
  }

  // Draw subtle living digital shimmer highlights
  if (shimmerHighlightCells.length > 0) {
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.92;
    for (let i = 0; i < shimmerHighlightCells.length; i += 1) {
      const cell = shimmerHighlightCells[i];
      if (!cell) continue;
      ctx.fillText(
        cell.altChar,
        (cell.col + 0.5) * cellW,
        (cell.row + 0.5) * cellH
      );
    }
  }

  ctx.restore();
}
