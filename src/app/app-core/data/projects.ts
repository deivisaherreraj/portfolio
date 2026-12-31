import { InjectionToken } from '@angular/core';
import { Project } from '@appmodules/components/portfolio/models/project.interface';

/**
 * The former design A catalog contained demonstrative projects only.
 * Add real entries after their content has been approved for publication.
 */
export const projects: Project[] = [];

export const PROJECT_CATALOG = new InjectionToken<readonly Project[]>('PROJECT_CATALOG', {
  providedIn: 'root',
  factory: () => projects,
});

/** Preserve real project information but omit placeholder and unsafe outbound links. */
export function publishedProjects(candidates: readonly Project[]): Project[] {
  return candidates
    .filter((project) => project.isPublished === true)
    .map((project) => ({
      ...project,
      githubLink: validProjectLink(project.githubLink),
      liveLink: validProjectLink(project.liveLink),
    }));
}

function validProjectLink(value?: string): string | undefined {
  if (!value) {
    return undefined;
  }

  try {
    const link = new URL(value.trim());
    const host = link.hostname.toLowerCase().replace(/\.$/, '');
    const path = link.pathname.split('/').filter(Boolean);
    const exampleHost = /(^|\.)example\.(com|net|org)$/.test(host);
    const exampleRepository = (host === 'github.com' || host === 'www.github.com') &&
      path[0]?.toLowerCase() === 'example';

    if (!['http:', 'https:'].includes(link.protocol) || link.username || link.password ||
        exampleHost || exampleRepository) {
      return undefined;
    }
    return value.trim();
  } catch {
    return undefined;
  }
}
