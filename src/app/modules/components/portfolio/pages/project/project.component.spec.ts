import { Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';

import { PROJECT_CATALOG } from '@appcore/data/projects';
import { publishedFixtures, unpublishedFixture } from '@appcore/data/projects.fixture';
import { ProjectComponent } from './project.component';
import { ProjectStatusBadgeComponent } from '../../components/project-status-badge/project-status-badge.component';

@Pipe({ name: 'translate' })
class TranslatePipeStub implements PipeTransform {
  transform(value: string): string {
    return value;
  }
}

describe('ProjectComponent', () => {
  let component: ProjectComponent;
  let fixture: ComponentFixture<ProjectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, RouterTestingModule],
      declarations: [ProjectComponent, ProjectStatusBadgeComponent, TranslatePipeStub],
      providers: [{ provide: PROJECT_CATALOG, useValue: [...publishedFixtures, unpublishedFixture] }]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and render translated project list copy', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(component).toBeTruthy();
    expect(compiled.textContent).toContain('FeaturedProjects.AllProjects');
    expect(compiled.textContent).toContain('FeaturedProjects.ViewDetails');
  });

  it('should filter the rendered projects when a category is selected', () => {
    component.setActiveFilter('Frontend');
    fixture.detectChanges();

    expect(component.filteredProjects().map((project) => project.id)).toEqual(['1', '2', '3', '6']);
    expect(component.filteredProjects().length).toBeLessThanOrEqual(component.projects.length);
  });

  it('should not render unpublished projects or placeholder links', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).not.toContain(unpublishedFixture.title);
    expect(compiled.querySelector('a[href*="github.com/example"]')).toBeNull();
    expect(compiled.querySelector('a[href*="example.com"]')).toBeNull();
  });

  it('should present an empty state and recalculate when the input catalog changes', () => {
    component.setActiveFilter('Mobile');
    fixture.detectChanges();
    expect(component.filteredProjects().map((project) => project.id)).toEqual(['4']);

    component.projects = [publishedFixtures[0], unpublishedFixture];
    fixture.detectChanges();
    expect(component.filteredProjects()).toEqual([]);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('FeaturedProjects.NoMatch');

    component.projects = [unpublishedFixture];
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('FeaturedProjects.NoPublished');
    expect(component.filteredProjects()).toEqual([]);
  });
});
