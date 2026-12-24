import { ProjectStatus } from '../../models/project.interface';

/** Lucide icon used by a status badge. */
export type ProjectStatusIcon = 'code' | 'switch-camera' | 'box' | 'rocket' | 'globe' | 'check-circle' | 'pause-circle';

export interface ProjectStatusStyle {
  /** Explicit Tailwind classes, so the JIT compiler can detect them. */
  classes: string;
  icon: ProjectStatusIcon;
}

/** Visual configuration of each status, taken from design A. */
export const PROJECT_STATUS_STYLES: Record<ProjectStatus, ProjectStatusStyle> = {
  dev: {
    classes: 'bg-amber-900/50 text-amber-400 border-amber-500/30 shadow-lg shadow-amber-500/25 animate-pulse',
    icon: 'code',
  },
  migration: {
    classes: 'bg-orange-900/50 text-orange-400 border-orange-600/30 opacity-90',
    icon: 'switch-camera',
  },
  testing: {
    classes: 'bg-secondary-900/50 text-secondary-400 border-secondary-500/30 shadow-lg shadow-secondary-500/25',
    icon: 'box',
  },
  deploying: {
    classes: 'bg-primary-900/50 text-primary-400 border-primary-500/30 shadow-lg shadow-primary-500/30 animate-pulse',
    icon: 'rocket',
  },
  production: {
    classes: 'bg-green-900/50 text-green-400 border-green-500/30',
    icon: 'globe',
  },
  finalized: {
    classes: 'bg-teal-900/50 text-teal-400 border-teal-500/30',
    icon: 'check-circle',
  },
  paused: {
    classes: 'bg-red-900/50 text-red-400 border-red-500/30 opacity-90',
    icon: 'pause-circle',
  },
};
