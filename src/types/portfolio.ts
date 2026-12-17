export interface ProfileFact {
  readonly label: string;
  readonly value: string;
}

export interface ContactEndpoint {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly href: string;
  readonly external?: boolean;
}

export interface ProfileData {
  readonly heroWordmark: string;
  readonly ownerName: string;
  readonly roleTagline: string;
  readonly introSummary: string;
  readonly aboutParagraphs: readonly string[];
  readonly facts: readonly ProfileFact[];
  readonly contacts: readonly ContactEndpoint[];
}

export interface SkillGroup {
  readonly id: string;
  readonly category: string;
  readonly items: readonly string[];
}

export interface ProjectEntry {
  readonly slug: string;
  readonly title: string;
  readonly year: string;
  readonly summary: string;
  readonly stack: readonly string[];
  readonly repoUrl?: string;
  readonly liveUrl?: string;
}

/**
 * Extensible lily transformation variant identifier & render mode.
 * Currently includes 'nature' (photographic) and 'ascii' (living Canvas 2D ASCII).
 * Structured so future variants (e.g. 'frost' for skiing & ski instructor certification)
 * can be registered in LILY_STAGES without rewriting the transformation controller.
 */
export type LilyVariantId = 'nature' | 'ascii' | (string & {});
export type LilyRenderKind = 'photo' | 'ascii' | (string & {});

export interface LilyStageDefinition {
  readonly id: LilyVariantId;
  readonly title: string;
  readonly kind: LilyRenderKind;
  readonly imageSrc: string;
  readonly maskSrc: string;
  readonly imageAlt: string;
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
