import { Project, ProjectStatus } from '@appmodules/components/portfolio/models/project.interface';
import { ProjectCategory } from '@appcore/type/utils.type';

/** Test-only records exercise catalog behavior; they are not real portfolio content. */
export function projectFixture(id: string, category: ProjectCategory[], status: ProjectStatus): Project {
  return {
    id,
    isPublished: true,
    title: `Project fixture ${id}`,
    description: 'Test fixture description',
    image: '/assets/test-fixture.png',
    tags: ['TypeScript'],
    category,
    status,
    githubLink: 'https://github.com/test-owner/test-project',
    liveLink: 'https://project.test/',
    details: 'Test fixture details',
  };
}

export const publishedFixtures: Project[] = [
  projectFixture('1', ['Fullstack', 'Frontend', 'Backend'], 'paused'),
  projectFixture('2', ['Frontend', 'Fullstack'], 'dev'),
  projectFixture('3', ['Frontend', 'Backend', 'Fullstack'], 'testing'),
  projectFixture('4', ['Mobile', 'Fullstack'], 'finalized'),
  projectFixture('5', ['Backend'], 'deploying'),
  projectFixture('6', ['Frontend'], 'production'),
];

export const unpublishedFixture: Project = {
  ...projectFixture('sample', ['Frontend'], 'dev'),
  isPublished: false,
  title: 'Unpublished sample fixture',
  githubLink: 'https://github.com/example/sample',
  liveLink: 'https://example.com/sample',
};
