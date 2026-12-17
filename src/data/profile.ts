import type { ProfileData } from '../types/portfolio.ts';

/**
 * Editable owner profile, resume, SEO, and contact data (EN / RU).
 *
 * Unavailable or placeholder contact links and optional `resumePdfUrl` are
 * automatically hidden from the public interface until replaced with real values.
 */
export const profileData: ProfileData = {
  heroWordmark: 'BAYASTAN',
  ownerName: {
    en: 'Bayastan Taalaibekov',
    ru: 'Баястан Таалайбеков',
  },
  roleTagline: {
    en: 'Vibe-Coder, Ski-Instructor, MT-Guide',
    ru: 'Vibe-Coder, горнолыжный инструктор, горный гид',
  },
  // Set `professionalIntro` to a real 1-2 sentence introduction to display it under your name/role.
  professionalIntro: {
    en: '[YOUR_PROFESSIONAL_INTRO — concise 1-2 sentence professional introduction.]',
    ru: '[YOUR_PROFESSIONAL_INTRO_RU — краткое профессиональное представление в 1-2 предложениях.]',
  },
  introSummary: {
    en: '[YOUR_INTRO_SUMMARY — replace with a 1-2 sentence introduction about your craft and engineering philosophy.]',
    ru: '[YOUR_INTRO_SUMMARY_RU — замените на 1-2 предложения о вашем подходе к разработке и инженерной философии.]',
  },
  aboutParagraphs: [
    {
      en: '[YOUR_ABOUT_PARAGRAPH_1 — replace with your background, core engineering interests, and what you enjoy building.]',
      ru: '[YOUR_ABOUT_PARAGRAPH_1_RU — замените на рассказ о вашем опыте, ключевых интересах в разработке и проектах.]',
    },
    {
      en: '[YOUR_ABOUT_PARAGRAPH_2 — replace with your approach to software architecture, minimalism, or current areas of exploration.]',
      ru: '[YOUR_ABOUT_PARAGRAPH_2_RU — замените на описание вашего подхода к архитектуре, минимализму и текущим направлениям развития.]',
    },
  ],
  facts: [
    {
      id: 'location',
      label: { en: 'Location', ru: 'Локация' },
      value: { en: 'Kyrgyzstan, Karakol', ru: 'Кыргызстан, Каракол' },
    },
    {
      id: 'focus',
      label: { en: 'Focus', ru: 'Фокус' },
      value: { en: '[YOUR_PRIMARY_FOCUS]', ru: '[YOUR_PRIMARY_FOCUS_RU]' },
    },
    {
      id: 'availability',
      label: { en: 'Availability', ru: 'Статус' },
      value: {
        en: '[YOUR_AVAILABILITY_STATUS]',
        ru: '[YOUR_AVAILABILITY_STATUS_RU]',
      },
    },
  ],
  // Place a real PDF in `public/resume.pdf` and set `resumePdfUrl: '/resume.pdf'` to enable the download link.
  resumePdfUrl: undefined,
  contacts: [
    {
      id: 'email',
      label: { en: 'Email', ru: 'Почта' },
      value: 'taalaibekovbaiastan@gmail.com',
      href: 'mailto:taalaibekovbaiastan@gmail.com',
    },
    {
      id: 'github',
      label: { en: 'GitHub', ru: 'GitHub' },
      value: 'github.com/DreamBlogs',
      href: 'https://github.com/DreamBlogs',
      external: true,
    },
    {
      id: 'telegram',
      label: { en: 'Telegram', ru: 'Telegram' },
      value: 't.me/[YOUR_TELEGRAM_USERNAME]',
      href: 'https://t.me/[YOUR_TELEGRAM_USERNAME]',
      external: true,
    },
    {
      id: 'linkedin',
      label: { en: 'LinkedIn', ru: 'LinkedIn' },
      value: 'linkedin.com/in/[YOUR_LINKEDIN_HANDLE]',
      href: 'https://linkedin.com/in/[YOUR_LINKEDIN_HANDLE]',
      external: true,
    },
  ],
  seo: {
    siteUrl: undefined,
    ogImage: undefined,
  },
};
