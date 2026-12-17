import type { LilyStageDefinition } from '../types/portfolio.ts';

/**
 * Ordered transformation stages for "Spring to Digital" (EN / RU).
 * Extensible for future variants such as 'frost'.
 */
export const lilyStagesData: readonly LilyStageDefinition[] = [
  {
    id: 'nature',
    title: {
      en: 'Spring Nature',
      ru: 'Весенняя лилия',
    },
    kind: 'photo',
    imageSrc: '/images/lily-nature.jpeg',
    maskSrc: '/images/lily-mask.png',
    imageAlt: {
      en: 'Natural soft-pink lily in full bloom against a pure black void',
      ru: 'Живая нежно-розовая лилия в полном цветении на глубоком чёрном фоне',
    },
    width: 2720,
    height: 1530,
    desktopAlignment: 'center',
  },
  {
    id: 'ascii',
    title: {
      en: 'Living Digital ASCII',
      ru: 'Живая цифровая ASCII-лилия',
    },
    kind: 'ascii',
    imageSrc: '/images/lily-nature.jpeg',
    maskSrc: '/images/lily-mask.png',
    imageAlt: {
      en: 'Living generative ASCII representation of the pink lily sculpted in monospace pink and soft-white characters',
      ru: 'Живая генеративная ASCII-лилия из розовых и мягких белых моноширинных символов',
    },
    width: 2720,
    height: 1530,
    desktopAlignment: 'right',
  },
];
