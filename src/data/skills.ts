import type { SkillGroup } from '../types/portfolio.ts';

/**
 * Editable categorized skills placeholders.
 * Replace category labels and skill tokens with your actual technical stack.
 */
export const skillsData: readonly SkillGroup[] = [
  {
    id: 'languages',
    category: '[SKILL_CATEGORY_01_LANGUAGES]',
    items: [
      '[SKILL_01_ITEM_A]',
      '[SKILL_01_ITEM_B]',
      '[SKILL_01_ITEM_C]',
      '[SKILL_01_ITEM_D]',
    ],
  },
  {
    id: 'systems-web',
    category: '[SKILL_CATEGORY_02_SYSTEMS_AND_WEB]',
    items: [
      '[SKILL_02_ITEM_A]',
      '[SKILL_02_ITEM_B]',
      '[SKILL_02_ITEM_C]',
      '[SKILL_02_ITEM_D]',
    ],
  },
  {
    id: 'tooling',
    category: '[SKILL_CATEGORY_03_TOOLING_AND_INFRA]',
    items: [
      '[SKILL_03_ITEM_A]',
      '[SKILL_03_ITEM_B]',
      '[SKILL_03_ITEM_C]',
      '[SKILL_03_ITEM_D]',
    ],
  },
];
