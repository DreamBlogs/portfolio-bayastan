import { isConfiguredValue, type Locale } from './translations.ts';
import type { ContactEndpoint, ProjectEntry } from '../types/portfolio.ts';

export interface ProjectCapabilities {
  readonly hasStatus: boolean;
  readonly hasDetailedDescription: boolean;
  readonly hasContribution: boolean;
  readonly hasPreviewImage: boolean;
  readonly hasRepoUrl: boolean;
  readonly hasLiveUrl: boolean;
  readonly hasExpandableDetails: boolean;
}

export function evaluateProjectCapabilities(
  project: ProjectEntry,
  locale: Locale,
  previewBroken = false
): ProjectCapabilities {
  const hasStatus = isConfiguredValue(project.status, locale);
  const hasDetailedDescription = isConfiguredValue(
    project.detailedDescription,
    locale
  );
  const hasContribution = isConfiguredValue(project.contribution, locale);
  const hasPreviewImage =
    !previewBroken &&
    Boolean(project.previewImage) &&
    isConfiguredValue(project.previewImage?.src, locale);
  const hasRepoUrl = isConfiguredValue(project.repoUrl, locale);
  const hasLiveUrl = isConfiguredValue(project.liveUrl, locale);
  const hasExpandableDetails =
    hasDetailedDescription || hasContribution || hasPreviewImage;

  return {
    hasStatus,
    hasDetailedDescription,
    hasContribution,
    hasPreviewImage,
    hasRepoUrl,
    hasLiveUrl,
    hasExpandableDetails,
  };
}

export function filterConfiguredContacts(
  contacts: readonly ContactEndpoint[]
): readonly ContactEndpoint[] {
  return contacts.filter(
    (c) => isConfiguredValue(c.value) && isConfiguredValue(c.href)
  );
}
