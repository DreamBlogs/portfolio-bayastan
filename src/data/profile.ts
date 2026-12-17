import type { ProfileData } from '../types/portfolio.ts';

/**
 * Editable owner profile & contact data.
 * Replace [PLACEHOLDER] tokens below with your personal details.
 */
export const profileData: ProfileData = {
  heroWordmark: 'BAYASTAN',
  ownerName: '[YOUR_NAME]',
  roleTagline: '[YOUR_ROLE_OR_SPECIALTY_TAGLINE]',
  introSummary:
    '[YOUR_INTRO_SUMMARY — replace with a 1-2 sentence introduction about your craft and engineering philosophy.]',
  aboutParagraphs: [
    '[YOUR_ABOUT_PARAGRAPH_1 — replace with your background, core engineering interests, and what you enjoy building.]',
    '[YOUR_ABOUT_PARAGRAPH_2 — replace with your approach to software architecture, minimalism, or current areas of exploration.]',
  ],
  facts: [
    { label: 'Location', value: '[YOUR_LOCATION]' },
    { label: 'Focus', value: '[YOUR_PRIMARY_FOCUS]' },
    { label: 'Availability', value: '[YOUR_AVAILABILITY_STATUS]' },
  ],
  contacts: [
    {
      id: 'email',
      label: 'Email',
      value: '[YOUR_EMAIL_ADDRESS]',
      href: 'mailto:[YOUR_EMAIL_ADDRESS]',
    },
    {
      id: 'github',
      label: 'GitHub',
      value: 'github.com/[YOUR_GITHUB_USERNAME]',
      href: 'https://github.com/[YOUR_GITHUB_USERNAME]',
      external: true,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      value: 'linkedin.com/in/[YOUR_LINKEDIN_HANDLE]',
      href: 'https://linkedin.com/in/[YOUR_LINKEDIN_HANDLE]',
      external: true,
    },
  ],
};
