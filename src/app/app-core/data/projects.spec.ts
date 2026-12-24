import { projects } from './projects';
import { PROJECT_STATUSES, ProjectStatus } from '@appmodules/components/portfolio/models/project.interface';
import { ProjectCategory } from '@appcore/type/utils.type';

const CATEGORIES: ProjectCategory[] = ['Frontend', 'Backend', 'Fullstack', 'Mobile'];

describe('projects data (design A model)', () => {
  it('should use unique string ids like design A', () => {
    const ids = projects.map((p) => p.id);

    ids.forEach((id) => expect(typeof id).toBe('string'));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('should always list categories as a non-empty array of known categories', () => {
    projects.forEach((project) => {
      expect(Array.isArray(project.category)).toBe(true);
      expect(project.category.length).toBeGreaterThan(0);
      project.category.forEach((category) => expect(CATEGORIES).toContain(category));
    });
  });

  it('should carry the design A status of every project', () => {
    const statusById = Object.fromEntries(projects.map((p) => [p.id, p.status]));

    expect(statusById).toEqual<Record<string, ProjectStatus>>({
      '1': 'paused',
      '2': 'dev',
      '3': 'testing',
      '4': 'finalized',
      '5': 'deploying',
      '6': 'production'
    });
  });

  it('should expose the seven design A statuses', () => {
    expect(PROJECT_STATUSES).toEqual(['dev', 'migration', 'testing', 'deploying', 'production', 'finalized', 'paused']);
  });
});
