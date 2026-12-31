import { ProjectCategory } from '@appcore/type/utils.type';

/** Lifecycle statuses of a project, as defined in design A. */
export const PROJECT_STATUSES = ['dev', 'migration', 'testing', 'deploying', 'production', 'finalized', 'paused'] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface Project {
  id: string;
  /** Explicit publication decision; examples and unreviewed entries are never exposed. */
  isPublished: boolean;
  title: string;
  description: string;
  image: string;
  tags: string[];
  category: ProjectCategory[];
  status?: ProjectStatus;
  liveLink?: string;
  githubLink?: string;
  details: string;
}
