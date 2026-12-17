import type { SkillGroup } from '../types/portfolio.ts';

/**
 * Editable categorized skills placeholders (EN / RU).
 */
export const skillsData: readonly SkillGroup[] = [
  {
    id: 'languages',
    category: {
      en: '[SKILL_CATEGORY_01_LANGUAGES]',
      ru: '[SKILL_CATEGORY_01_LANGUAGES_RU]',
    },
    items: [
      '[SKILL_01_ITEM_A]',
      '[SKILL_01_ITEM_B]',
      '[SKILL_01_ITEM_C]',
      '[SKILL_01_ITEM_D]',
    ],
  },
  {
    id: 'systems-web',
    category: {
      en: '[SKILL_CATEGORY_02_SYSTEMS_AND_WEB]',
      ru: '[SKILL_CATEGORY_02_SYSTEMS_AND_WEB_RU]',
    },
    items: [
      '[SKILL_02_ITEM_A]',
      '[SKILL_02_ITEM_B]',
      '[SKILL_02_ITEM_C]',
      '[SKILL_02_ITEM_D]',
    ],
  },
  {
    id: 'tooling',
    category: {
      en: '[SKILL_CATEGORY_03_TOOLING_AND_INFRA]',
      ru: '[SKILL_CATEGORY_03_TOOLING_AND_INFRA_RU]',
    },
    items: [
      '[SKILL_03_ITEM_A]',
      '[SKILL_03_ITEM_B]',
      '[SKILL_03_ITEM_C]',
      '[SKILL_03_ITEM_D]',
    ],
  },
];
