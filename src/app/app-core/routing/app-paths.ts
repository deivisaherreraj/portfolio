/**
 * Route path segments used across the app.
 * Use these constants instead of hardcoded strings in routes, links and navigation.
 */
export const AppPaths = {
  home: '',
  projects: 'projects',
  project: 'project',
  notFound: 'not-found',
} as const;

/** Fragment of the home page that renders the featured projects section. */
export const PROJECTS_SECTION_FRAGMENT = 'projects';
