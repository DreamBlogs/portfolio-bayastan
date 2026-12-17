import type { Localizable } from '../i18n/translations.ts';

export interface ProfileFact {
  readonly id: string;
  readonly label: Localizable;
  readonly value: Localizable;
}

export interface ContactEndpoint {
  readonly id: string;
  readonly label: Localizable;
  readonly value: string;
  readonly href: string;
  readonly external?: boolean | undefined;
}

export interface SeoConfig {
  /** Optional canonical production URL (leave undefined until domain is live). */
  readonly siteUrl?: string | undefined;
  /** Optional social sharing preview image path/URL (leave undefined until asset exists). */
  readonly ogImage?: string | undefined;
}

export interface ProfileData {
  readonly heroWordmark: string;
  readonly ownerName: Localizable;
  readonly roleTagline: Localizable;
  /** Concise professional introduction shown when configured. */
  readonly professionalIntro?: Localizable | undefined;
  readonly introSummary: Localizable;
  readonly aboutParagraphs: readonly Localizable[];
  readonly facts: readonly ProfileFact[];
  /**
   * Optional path to a downloadable PDF resume (e.g. '/resume.pdf').
   * Displayed in the public UI only when configured and verified available.
   */
  readonly resumePdfUrl?: string | undefined;
  readonly contacts: readonly ContactEndpoint[];
  readonly seo?: SeoConfig | undefined;
}

export interface SkillGroup {
  readonly id: string;
  readonly category: Localizable;
  readonly items: readonly Localizable[];
}

export interface ProjectPreviewAsset {
  readonly src: string;
  readonly alt: Localizable;
}

export interface ProjectEntry {
  readonly slug: string;
  readonly title: Localizable;
  readonly year: string;
  readonly summary: Localizable;
  readonly detailedDescription?: Localizable | undefined;
  readonly stack: readonly string[];
  readonly contribution?: Localizable | undefined;
  readonly status?: Localizable | undefined;
  readonly previewImage?: ProjectPreviewAsset | undefined;
  readonly repoUrl?: string | undefined;
  readonly liveUrl?: string | undefined;
}

export type LilyVariantId = 'nature' | 'ascii' | (string & {});
export type LilyRenderKind = 'photo' | 'ascii' | (string & {});

export interface LilyStageDefinition {
  readonly id: LilyVariantId;
  readonly title: Localizable;
  readonly kind: LilyRenderKind;
  readonly imageSrc: string;
  readonly maskSrc: string;
  readonly imageAlt: Localizable;
  readonly width: number;
  readonly height: number;
  readonly desktopAlignment: 'center' | 'right' | 'left';
}

export interface PortfolioData {
  readonly profile: ProfileData;
  readonly lilyStages: readonly LilyStageDefinition[];
  readonly skills: readonly SkillGroup[];
  readonly projects: readonly ProjectEntry[];
}
