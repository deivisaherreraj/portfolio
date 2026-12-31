import { Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';

import { PROJECT_CATALOG } from '@appcore/data/projects';
import { publishedFixtures, unpublishedFixture } from '@appcore/data/projects.fixture';
import { PortfolioComponent } from './portfolio.component';
import { ProjectStatusBadgeComponent } from './components/project-status-badge/project-status-badge.component';

@Pipe({ name: 'translate' })
class TranslatePipeStub implements PipeTransform {
  transform(value: string): string {
    return value;
  }
}

describe('PortfolioComponent', () => {
  let component: PortfolioComponent;
  let fixture: ComponentFixture<PortfolioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, RouterTestingModule],
      declarations: [PortfolioComponent, ProjectStatusBadgeComponent, TranslatePipeStub],
      providers: [{ provide: PROJECT_CATALOG, useValue: [...publishedFixtures, unpublishedFixture] }]
    }).compileComponents();

    fixture = TestBed.createComponent(PortfolioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and render translated portfolio copy', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(component).toBeTruthy();
    expect(compiled.textContent).toContain('FeaturedProjects.Title');
    expect(compiled.textContent).toContain('FeaturedProjects.ViewMore');
  });

  it('should give every icon-only external project link an accessible name', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const externalLinks = Array.from(compiled.querySelectorAll('a[target="_blank"]'));

    expect(externalLinks.length).toBeGreaterThan(0);
    externalLinks.forEach((link) => {
      expect(link.getAttribute('aria-label')).toBeTruthy();
    });
  });

  it('should show a status badge on every featured project card', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('app-project-status-badge')).toHaveLength(3);
  });

  it('should apply the filter before taking the first three projects like design A', () => {
    component.setFilter('Mobile');

    expect(component.filteredProjects().map((p) => p.id)).toEqual(['4']);
  });

  it('should hide unpublished samples and show a neutral empty state when no projects are published', () => {
    component.projects.set([unpublishedFixture]);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(component.filteredProjects()).toEqual([]);
    expect(compiled.textContent).toContain('FeaturedProjects.NoPublished');
    expect(compiled.textContent).not.toContain(unpublishedFixture.title);
    expect(compiled.querySelectorAll('a[target="_blank"]')).toHaveLength(0);
  });

  it('should show the no-match state when a category has no published projects', () => {
    component.projects.set([publishedFixtures[0]]);
    component.setFilter('Mobile');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('FeaturedProjects.NoMatch');
  });

  it('should render only the first three projects for the featured grid', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('img')).toHaveLength(3);
    expect(component.filteredProjects()).toHaveLength(3);
  });
});
