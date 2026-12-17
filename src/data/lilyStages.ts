import type { LilyStageDefinition } from '../types/portfolio.ts';

/**
 * Ordered transformation stages for the centerpiece lily.
 *
 * Extensibility note:
 * Appending a third stage (e.g. id: 'frost', imageSrc: '/images/lily-frost.jpeg')
 * automatically extends computeEvolutionFrame() across N stages.
 * Do not add 'frost' until its photographic asset and skiing section are ready.
 */
export const lilyStagesData: readonly LilyStageDefinition[] = [
  {
    id: 'nature',
    title: 'Nature',
    imageSrc: '/images/lily-nature.jpeg',
    imageAlt: 'Natural soft-pink lily in full bloom against a pure black void',
    width: 2720,
    height: 1530,
    desktopAlignment: 'center',
  },
  {
    id: 'tech',
    title: 'Technology',
    imageSrc: '/images/lily-tech.jpeg',
    imageAlt:
      'Futuristic technological pink lily illuminated with fine circuit traces',
    width: 2720,
    height: 1530,
    desktopAlignment: 'right',
  },
];
