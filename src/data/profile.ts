import type { ProfileData } from '../types/portfolio.ts';

/**
 * Editable owner profile & contact placeholders.
 * Replace every [PLACEHOLDER] value below with your actual information.
 */
export const profileData: ProfileData = {
  ownerName: '[YOUR_NAME]',
  terminalHandle: '[YOUR_TERMINAL_HANDLE]',
  roleTagline: '[YOUR_ROLE_OR_SPECIALTY_TAGLINE]',
  introSummary:
    '[YOUR_INTRO_SUMMARY — replace with a 1-2 sentence introduction about your craft and engineering philosophy.]',
  aboutParagraphs: [
    '[YOUR_ABOUT_PARAGRAPH_1 — replace with your background, core engineering interests, and what you enjoy building.]',
    '[YOUR_ABOUT_PARAGRAPH_2 — replace with your approach to software architecture, minimalism, or current areas of exploration.]',
  ],
  facts: [
    { label: 'location', value: '[YOUR_LOCATION]' },
    { label: 'focus', value: '[YOUR_PRIMARY_FOCUS]' },
    { label: 'status', value: '[YOUR_AVAILABILITY_STATUS]' },
  ],
  contacts: [
    {
      id: 'email',
      label: 'email',
      value: '[YOUR_EMAIL_ADDRESS]',
      href: 'mailto:[YOUR_EMAIL_ADDRESS]',
    },
    {
      id: 'github',
      label: 'github',
      value: 'github.com/[YOUR_GITHUB_USERNAME]',
      href: 'https://github.com/[YOUR_GITHUB_USERNAME]',
      external: true,
    },
    {
      id: 'linkedin',
      label: 'linkedin',
      value: 'linkedin.com/in/[YOUR_LINKEDIN_HANDLE]',
      href: 'https://linkedin.com/in/[YOUR_LINKEDIN_HANDLE]',
      external: true,
    },
  ],
};
