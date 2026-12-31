import { Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject } from 'rxjs';

import { PROJECT_CATALOG } from '@appcore/data/projects';
import { publishedFixtures, unpublishedFixture } from '@appcore/data/projects.fixture';
import { AppPaths } from '@appcore/routing/app-paths';

import { ProjectDetailComponent } from './project-detail.component';

@Pipe({ name: 'translate' })
class TranslatePipeStub implements PipeTransform {
  transform(value: string): string {
    return value;
  }
}

describe('ProjectDetailComponent', () => {
  let component: ProjectDetailComponent;
  let fixture: ComponentFixture<ProjectDetailComponent>;
  let router: Router;
  let paramMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;

  beforeEach(async () => {
    paramMap$ = new BehaviorSubject(convertToParamMap({ id: String(publishedFixtures[0].id) }));

    await TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, RouterTestingModule],
      declarations: [ProjectDetailComponent, TranslatePipeStub],
      providers: [
        { provide: PROJECT_CATALOG, useValue: [...publishedFixtures, unpublishedFixture] },
        {
          provide: ActivatedRoute,
          useValue: { paramMap: paramMap$.asObservable() }
        }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(ProjectDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load the matching project from the route id', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(component).toBeTruthy();
    expect(component.project?.id).toBe(publishedFixtures[0].id);
    expect(compiled.textContent).toContain(publishedFixtures[0].title);
  });

  it('should show the 404 page without changing the URL when the project does not exist', () => {
    const navigateSpy = jest.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    paramMap$.next(convertToParamMap({ id: '999999' }));
    fixture.detectChanges();

    expect(component.project).toBeUndefined();
    expect(navigateSpy).toHaveBeenCalledWith(`/${AppPaths.notFound}`, { skipLocationChange: true });
  });

  it('should reject a direct route to an unpublished sample', () => {
    const navigateSpy = jest.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    paramMap$.next(convertToParamMap({ id: unpublishedFixture.id }));
    fixture.detectChanges();

    expect(component.project).toBeUndefined();
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain(unpublishedFixture.title);
    expect(navigateSpy).toHaveBeenCalledWith(`/${AppPaths.notFound}`, { skipLocationChange: true });
  });

  it('should link back to the projects section of the home page like design A', () => {
    const backLink = (fixture.nativeElement as HTMLElement).querySelector('[data-testid="back-to-projects"]');

    expect(backLink?.getAttribute('href')).toBe('/#projects');
  });
});
