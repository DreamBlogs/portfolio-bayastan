import type { ProjectEntry } from '../types/portfolio.ts';

/**
 * Editable project entries.
 * Replace each placeholder entry with your real projects, stack tags, and links.
 */
export const projectsData: readonly ProjectEntry[] = [
  {
    slug: '[project-01-slug]',
    title: '[PROJECT_01_TITLE]',
    year: '[PROJECT_01_YEAR]',
    summary:
      '[PROJECT_01_SUMMARY — replace with a concise 1-2 sentence description of the problem solved and technical approach.]',
    stack: ['[PROJECT_01_TECH_A]', '[PROJECT_01_TECH_B]', '[PROJECT_01_TECH_C]'],
    repoUrl: 'https://github.com/[YOUR_GITHUB_USERNAME]/[PROJECT_01_REPO]',
    liveUrl: 'https://[PROJECT_01_LIVE_DOMAIN]',
  },
  {
    slug: '[project-02-slug]',
    title: '[PROJECT_02_TITLE]',
    year: '[PROJECT_02_YEAR]',
    summary:
      '[PROJECT_02_SUMMARY — replace with a concise 1-2 sentence description of the problem solved and technical approach.]',
    stack: ['[PROJECT_02_TECH_A]', '[PROJECT_02_TECH_B]', '[PROJECT_02_TECH_C]'],
    repoUrl: 'https://github.com/[YOUR_GITHUB_USERNAME]/[PROJECT_02_REPO]',
  },
  {
    slug: '[project-03-slug]',
    title: '[PROJECT_03_TITLE]',
    year: '[PROJECT_03_YEAR]',
    summary:
      '[PROJECT_03_SUMMARY — replace with a concise 1-2 sentence description of the problem solved and technical approach.]',
    stack: ['[PROJECT_03_TECH_A]', '[PROJECT_03_TECH_B]', '[PROJECT_03_TECH_C]'],
    repoUrl: 'https://github.com/[YOUR_GITHUB_USERNAME]/[PROJECT_03_REPO]',
  },
];
