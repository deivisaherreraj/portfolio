import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AppPaths } from '@appcore/routing/app-paths';
import { HomeComponent } from '@appmodules/app/home/home.component';
import { PageErrorComponent } from '@appmodules/app/page-error/page-error.component';
import { ProjectComponent } from '@appmodules/components/portfolio/pages/project/project.component';
import { ProjectDetailComponent } from '@appmodules/components/portfolio/pages/project-detail/project-detail.component';

export const appRoutes: Routes = [
  { path: AppPaths.home, component: HomeComponent, pathMatch: 'full' },
  { path: AppPaths.projects, component: ProjectComponent },
  { path: `${AppPaths.project}/:id`, component: ProjectDetailComponent },
  // Legacy URL of the projects list, kept so existing links keep working.
  { path: AppPaths.project, redirectTo: AppPaths.projects, pathMatch: 'full' },
  { path: AppPaths.notFound, component: PageErrorComponent },
  { path: '**', component: PageErrorComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(appRoutes, { anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
