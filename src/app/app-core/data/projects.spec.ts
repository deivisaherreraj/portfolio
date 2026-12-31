import { projects, publishedProjects } from './projects';
import { projectFixture, publishedFixtures, unpublishedFixture } from './projects.fixture';
import { PROJECT_STATUSES, ProjectStatus } from '@appmodules/components/portfolio/models/project.interface';
import { ProjectCategory } from '@appcore/type/utils.type';

const CATEGORIES: ProjectCategory[] = ['Frontend', 'Backend', 'Fullstack', 'Mobile'];

describe('projects data (design A model)', () => {
  it('should use unique string ids like design A', () => {
    const ids = publishedFixtures.map((p) => p.id);

    ids.forEach((id) => expect(typeof id).toBe('string'));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('should always list categories as a non-empty array of known categories', () => {
    publishedFixtures.forEach((project) => {
      expect(Array.isArray(project.category)).toBe(true);
      expect(project.category.length).toBeGreaterThan(0);
      project.category.forEach((category) => expect(CATEGORIES).toContain(category));
    });
  });

  it('should carry the design A status of every project', () => {
    const statusById = Object.fromEntries(publishedFixtures.map((p) => [p.id, p.status]));

    expect(statusById).toEqual<Record<string, ProjectStatus>>({
      '1': 'paused',
      '2': 'dev',
      '3': 'testing',
      '4': 'finalized',
      '5': 'deploying',
      '6': 'production'
    });
  });

  it('should keep the real catalog empty until real entries have been approved', () => {
    expect(publishedProjects(projects)).toEqual([]);
  });

  it('should exclude unpublished examples while preserving explicitly published projects', () => {
    expect(publishedProjects([...publishedFixtures, unpublishedFixture])).toEqual(publishedFixtures);
  });

  it.each(['#', 'javascript:alert(1)', 'https://example.com/foo', 'https://sub.example.net/foo',
    'https://github.com/example/sample', 'https://github.com/Example/sample', 'https://user:secret@project.test/'])(
    'should omit an invalid or placeholder link (%s) without removing the published project',
    (link) => {
      const candidate = { ...projectFixture('valid', ['Frontend'], 'production'), githubLink: link, liveLink: link };
      const [published] = publishedProjects([candidate]);

      expect(published.id).toBe(candidate.id);
      expect(published.githubLink).toBeUndefined();
      expect(published.liveLink).toBeUndefined();
    }
  );

  it('should expose the seven design A statuses', () => {
    expect(PROJECT_STATUSES).toEqual(['dev', 'migration', 'testing', 'deploying', 'production', 'finalized', 'paused']);
  });
});
