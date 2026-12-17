import type { LilyStageDefinition } from '../types/portfolio.ts';

/**
 * Ordered transformation stages for "Spring to Digital".
 *
 * Extensibility note:
 * Appending a third stage (e.g. id: 'frost', kind: 'frost') automatically
 * extends `computeEvolutionFrame` across N stages when the skiing & instructor
 * certification scene is introduced in a future iteration.
 */
export const lilyStagesData: readonly LilyStageDefinition[] = [
  {
    id: 'nature',
    title: 'Spring Nature',
    kind: 'photo',
    imageSrc: '/images/lily-nature.jpeg',
    maskSrc: '/images/lily-mask.png',
    imageAlt: 'Natural soft-pink lily in full bloom against a pure black void',
    width: 2720,
    height: 1530,
    desktopAlignment: 'center',
  },
  {
    id: 'ascii',
    title: 'Living Digital ASCII',
    kind: 'ascii',
    imageSrc: '/images/lily-nature.jpeg',
    maskSrc: '/images/lily-mask.png',
    imageAlt:
      'Living generative ASCII representation of the pink lily sculpted in monospace pink and soft-white characters',
    width: 2720,
    height: 1530,
    desktopAlignment: 'right',
  },
];
