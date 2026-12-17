import type { ProjectEntry } from '../types/portfolio.ts';

/**
 * Editable project entries (EN / RU).
 *
 * Optional fields (`detailedDescription`, `contribution`, `status`,
 * `previewImage`, `repoUrl`, `liveUrl`) are automatically hidden in the public
 * UI when omitted or left as `[PLACEHOLDER]` tokens so broken links or missing
 * screenshots never appear.
 */
export const projectsData: readonly ProjectEntry[] = [
  {
    slug: 'project-01',
    title: {
      en: '[PROJECT_01_TITLE]',
      ru: '[PROJECT_01_TITLE_RU]',
    },
    year: '[PROJECT_01_YEAR]',
    summary: {
      en: '[PROJECT_01_SUMMARY — replace with a concise 1-2 sentence description of the problem solved and technical approach.]',
      ru: '[PROJECT_01_SUMMARY_RU — замените на краткое описание задачи и технического решения в 1-2 предложениях.]',
    },
    detailedDescription: {
      en: '[PROJECT_01_DETAILED_DESCRIPTION]',
      ru: '[PROJECT_01_DETAILED_DESCRIPTION_RU]',
    },
    stack: ['[PROJECT_01_TECH_A]', '[PROJECT_01_TECH_B]', '[PROJECT_01_TECH_C]'],
    contribution: {
      en: '[PROJECT_01_PERSONAL_CONTRIBUTION]',
      ru: '[PROJECT_01_PERSONAL_CONTRIBUTION_RU]',
    },
    status: {
      en: '[PROJECT_01_STATUS]',
      ru: '[PROJECT_01_STATUS_RU]',
    },
    previewImage: undefined,
    repoUrl: 'https://github.com/[YOUR_GITHUB_USERNAME]/[PROJECT_01_REPO]',
    liveUrl: 'https://[PROJECT_01_LIVE_DOMAIN]',
  },
  {
    slug: 'project-02',
    title: {
      en: '[PROJECT_02_TITLE]',
      ru: '[PROJECT_02_TITLE_RU]',
    },
    year: '[PROJECT_02_YEAR]',
    summary: {
      en: '[PROJECT_02_SUMMARY — replace with a concise 1-2 sentence description of the problem solved and technical approach.]',
      ru: '[PROJECT_02_SUMMARY_RU — замените на краткое описание задачи и технического решения в 1-2 предложениях.]',
    },
    detailedDescription: undefined,
    stack: ['[PROJECT_02_TECH_A]', '[PROJECT_02_TECH_B]', '[PROJECT_02_TECH_C]'],
    contribution: undefined,
    status: undefined,
    previewImage: undefined,
    repoUrl: 'https://github.com/[YOUR_GITHUB_USERNAME]/[PROJECT_02_REPO]',
  },
  {
    slug: 'project-03',
    title: {
      en: '[PROJECT_03_TITLE]',
      ru: '[PROJECT_03_TITLE_RU]',
    },
    year: '[PROJECT_03_YEAR]',
    summary: {
      en: '[PROJECT_03_SUMMARY — replace with a concise 1-2 sentence description of the problem solved and technical approach.]',
      ru: '[PROJECT_03_SUMMARY_RU — замените на краткое описание задачи и технического решения в 1-2 предложениях.]',
    },
    detailedDescription: undefined,
    stack: ['[PROJECT_03_TECH_A]', '[PROJECT_03_TECH_B]', '[PROJECT_03_TECH_C]'],
    contribution: undefined,
    status: undefined,
    previewImage: undefined,
    repoUrl: 'https://github.com/[YOUR_GITHUB_USERNAME]/[PROJECT_03_REPO]',
  },
];
