export type Locale = 'en' | 'ru';

export interface LocalizedText {
  readonly en: string;
  readonly ru: string;
}

export type Localizable = string | LocalizedText;

export function tField(value: Localizable, locale: Locale): string {
  if (typeof value === 'string') return value;
  return value[locale] || value.en;
}

/**
 * Returns true only when an optional string/URL/text field is genuinely
 * populated and does not contain an unreplaced `[PLACEHOLDER ...]` token.
 */
export function isConfiguredValue(
  value: Localizable | undefined | null,
  locale: Locale = 'en'
): boolean {
  if (!value) return false;
  const resolved = tField(value, locale).trim();
  if (!resolved) return false;
  return !/\[[A-Z0-9_]{3,}[^\]]*\]/i.test(resolved);
}

export interface UiStrings {
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly skipToWork: string;
  readonly primaryNavAria: string;
  readonly menuOpen: string;
  readonly menuClose: string;
  readonly languageSwitchAria: string;
  readonly nav: {
    readonly work: string;
    readonly about: string;
    readonly skills: string;
    readonly contact: string;
  };
  readonly scrollCue: string;
  readonly introSectionAria: string;
  readonly workEyebrow: string;
  readonly workTitle: string;
  readonly stackAria: string;
  readonly githubLink: string;
  readonly liveDemoLink: string;
  readonly expandDetails: string;
  readonly collapseDetails: string;
  readonly showPreview: string;
  readonly hidePreview: string;
  readonly contributionLabel: string;
  readonly statusLabel: string;
  readonly aboutEyebrow: string;
  readonly aboutTitle: string;
  readonly skillsEyebrow: string;
  readonly skillsTitle: string;
  readonly contactEyebrow: string;
  readonly contactTitle: string;
  readonly downloadResume: string;
  readonly backToTop: string;
}

export const UI_STRINGS: Readonly<Record<Locale, UiStrings>> = {
  en: {
    metaTitle: 'BAYASTAN — Software & Digital Craft',
    metaDescription:
      'Personal portfolio of Bayastan Taalaibekov — minimalist software engineering, interactive systems, and selected work.',
    skipToWork: 'Skip to selected work',
    primaryNavAria: 'Primary navigation',
    menuOpen: 'Menu',
    menuClose: 'Close',
    languageSwitchAria: 'Switch site language',
    nav: {
      work: 'Work',
      about: 'About',
      skills: 'Skills',
      contact: 'Contact',
    },
    scrollCue: 'Scroll',
    introSectionAria: 'Introduction',
    workEyebrow: 'Development',
    workTitle: 'Selected work',
    stackAria: 'Technology stack',
    githubLink: 'GitHub',
    liveDemoLink: 'Live demo',
    expandDetails: 'Details',
    collapseDetails: 'Less',
    showPreview: 'Preview',
    hidePreview: 'Hide preview',
    contributionLabel: 'Contribution',
    statusLabel: 'Status',
    aboutEyebrow: 'Profile',
    aboutTitle: 'About',
    skillsEyebrow: 'Toolkit',
    skillsTitle: 'Skills',
    contactEyebrow: 'Get in touch',
    contactTitle: 'Contact',
    downloadResume: 'Download resume (PDF)',
    backToTop: 'Back to top',
  },
  ru: {
    metaTitle: 'BAYASTAN — Разработка и цифровое ремесло',
    metaDescription:
      'Персональное портфолио Баястана Таалайбекова — разработка программного обеспечения, интерактивные системы и избранные проекты.',
    skipToWork: 'Перейти к проектам',
    primaryNavAria: 'Основная навигация',
    menuOpen: 'Меню',
    menuClose: 'Закрыть',
    languageSwitchAria: 'Переключить язык сайта',
    nav: {
      work: 'Работы',
      about: 'Обо мне',
      skills: 'Навыки',
      contact: 'Контакты',
    },
    scrollCue: 'Листайте',
    introSectionAria: 'Вступление',
    workEyebrow: 'Разработка',
    workTitle: 'Избранные проекты',
    stackAria: 'Технологический стек',
    githubLink: 'GitHub',
    liveDemoLink: 'Демо',
    expandDetails: 'Подробнее',
    collapseDetails: 'Свернуть',
    showPreview: 'Превью',
    hidePreview: 'Скрыть превью',
    contributionLabel: 'Личный вклад',
    statusLabel: 'Статус',
    aboutEyebrow: 'Профиль',
    aboutTitle: 'Обо мне',
    skillsEyebrow: 'Инструменты',
    skillsTitle: 'Навыки',
    contactEyebrow: 'Связь',
    contactTitle: 'Контакты',
    downloadResume: 'Скачать резюме (PDF)',
    backToTop: 'Наверх',
  },
};
