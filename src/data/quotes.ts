import type { ScrollQuote } from '../types/portfolio.ts';

/**
 * Editable quotes synchronized with the lily bloom scroll progress (0.0 -> 1.0).
 * Replace [QUOTE_01_TEXT]..[QUOTE_04_TEXT] and optional captions with your chosen quotes.
 * Keep left-side and right-side intervals non-overlapping per side.
 */
export const scrollQuotes: readonly ScrollQuote[] = [
  {
    id: 'quote-01',
    side: 'left',
    start: 0.06,
    end: 0.42,
    text: '[QUOTE_01_TEXT — appears on the left as the outer sepals first part.]',
    caption: '[QUOTE_01_SOURCE_OPTIONAL]',
  },
  {
    id: 'quote-02',
    side: 'right',
    start: 0.24,
    end: 0.60,
    text: '[QUOTE_02_TEXT — appears on the right as the inner petals begin to unfurl.]',
    caption: '[QUOTE_02_SOURCE_OPTIONAL]',
  },
  {
    id: 'quote-03',
    side: 'left',
    start: 0.48,
    end: 0.84,
    text: '[QUOTE_03_TEXT — appears on the left as the stamens and core emerge.]',
    caption: '[QUOTE_03_SOURCE_OPTIONAL]',
  },
  {
    id: 'quote-04',
    side: 'right',
    start: 0.68,
    end: 1.0,
    text: '[QUOTE_04_TEXT — appears on the right as the lily reaches full bloom.]',
    caption: '[QUOTE_04_SOURCE_OPTIONAL]',
    holdAtEnd: true,
  },
];
