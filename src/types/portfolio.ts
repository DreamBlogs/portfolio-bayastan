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
  readonly ownerName: string;
  readonly terminalHandle: string;
  readonly roleTagline: string;
  readonly introSummary: string;
  readonly aboutParagraphs: readonly string[];
  readonly facts: readonly ProfileFact[];
  readonly contacts: readonly ContactEndpoint[];
}

export interface ScrollQuote {
  readonly id: string;
  readonly side: 'left' | 'right';
  readonly start: number;
  readonly end: number;
  readonly text: string;
  readonly caption?: string;
  readonly holdAtEnd?: boolean;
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

export interface PortfolioData {
  readonly profile: ProfileData;
  readonly quotes: readonly ScrollQuote[];
  readonly skills: readonly SkillGroup[];
  readonly projects: readonly ProjectEntry[];
}
