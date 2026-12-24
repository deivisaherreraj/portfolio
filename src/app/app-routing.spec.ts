import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Location } from '@angular/common';

import { appRoutes } from './app-routing.module';
import { AppPaths } from '@appcore/routing/app-paths';
import { HomeComponent } from '@appmodules/app/home/home.component';
import { PageErrorComponent } from '@appmodules/app/page-error/page-error.component';
import { ProjectComponent } from '@appmodules/components/portfolio/pages/project/project.component';
import { ProjectDetailComponent } from '@appmodules/components/portfolio/pages/project-detail/project-detail.component';

@Component({ template: '<router-outlet></router-outlet>' })
class HostComponent {}

describe('App routes', () => {
  let router: Router;
  let location: Location;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes(appRoutes)],
      declarations: [HostComponent]
    });
    router = TestBed.inject(Router);
    location = TestBed.inject(Location);
  });

  function componentFor(url: string): unknown {
    const tree = router.parseUrl(url);
    const segments = tree.root.children['primary']?.segments.map((s) => s.path) ?? [];
    const route = appRoutes.find((r) => {
      if (r.path === '**') return false;
      const parts = (r.path ?? '').split('/').filter(Boolean);
      return parts.length === segments.length && parts.every((p, i) => p.startsWith(':') || p === segments[i]);
    });
    return route?.component ?? appRoutes.find((r) => r.path === '**')?.component;
  }

  it('should map the home, projects list, project detail and error pages', () => {
    expect(componentFor('/')).toBe(HomeComponent);
    expect(componentFor(`/${AppPaths.projects}`)).toBe(ProjectComponent);
    expect(componentFor(`/${AppPaths.project}/1`)).toBe(ProjectDetailComponent);
    expect(componentFor(`/${AppPaths.notFound}`)).toBe(PageErrorComponent);
    expect(componentFor('/does-not-exist')).toBe(PageErrorComponent);
  });

  it('should expose the projects list at /projects like design A', () => {
    expect(AppPaths.projects).toBe('projects');
  });

  it('should keep the legacy /project list URL working by redirecting to /projects', async () => {
    TestBed.createComponent(HostComponent);

    await router.navigateByUrl('/project');

    expect(location.path()).toBe('/projects');
  });

  it('should define the error page as an explicit route', () => {
    const errorRoute = appRoutes.find((r) => r.path === AppPaths.notFound);

    expect(errorRoute?.component).toBe(PageErrorComponent);
  });
});
