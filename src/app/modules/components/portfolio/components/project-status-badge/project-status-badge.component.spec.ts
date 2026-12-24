import { Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PROJECT_STATUSES } from '../../models/project.interface';
import { ProjectStatusBadgeComponent } from './project-status-badge.component';

@Pipe({ name: 'translate' })
class TranslatePipeStub implements PipeTransform {
  transform(value: string): string {
    return value;
  }
}

describe('ProjectStatusBadgeComponent', () => {
  let fixture: ComponentFixture<ProjectStatusBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProjectStatusBadgeComponent, TranslatePipeStub]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectStatusBadgeComponent);
  });

  function render(status: (typeof PROJECT_STATUSES)[number]): HTMLElement {
    fixture.componentRef.setInput('status', status);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('[data-testid="status-badge"]') as HTMLElement;
  }

  it.each(PROJECT_STATUSES)('should render the translated label and an icon for "%s"', (status) => {
    const badge = render(status);

    expect(badge.textContent?.trim()).toBe(`FeaturedProjects.Status.${status}`);
    expect(badge.querySelector('svg')).not.toBeNull();
  });

  it('should use design A colors for each status', () => {
    expect(render('dev').className).toContain('text-amber-400');
    expect(render('migration').className).toContain('text-orange-400');
    expect(render('testing').className).toContain('text-secondary-400');
    expect(render('deploying').className).toContain('text-primary-400');
    expect(render('production').className).toContain('text-green-400');
    expect(render('finalized').className).toContain('text-teal-400');
    expect(render('paused').className).toContain('text-red-400');
  });

  it('should pulse only the in-progress statuses like design A', () => {
    expect(render('dev').className).toContain('animate-pulse');
    expect(render('deploying').className).toContain('animate-pulse');
    expect(render('production').className).not.toContain('animate-pulse');
  });
});
