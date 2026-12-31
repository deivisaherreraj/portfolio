import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { trigger, transition, style, animate } from '@angular/animations';

import { PROJECT_CATALOG, publishedProjects } from '@appcore/data/projects';
import { AppPaths, PROJECTS_SECTION_FRAGMENT } from '@appcore/routing/app-paths';
import { Project } from '../../models/project.interface';

@Component({
  selector: 'app-project-detail',
  templateUrl: './project-detail.component.html',
  styleUrls: ['./project-detail.component.css'],
  animations: [
    trigger('fadeInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('0.5s ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),
  ],
})
export class ProjectDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly catalog = inject(PROJECT_CATALOG);

  /** Home page section the back link returns to, like design A. */
  readonly projectsFragment = PROJECTS_SECTION_FRAGMENT;

  project: Project | undefined;

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
        const id = params.get('id');
        this.project = publishedProjects(this.catalog).find(p => p.id === id);

        if (!this.project) {
          // Render the 404 page while keeping the requested URL visible.
          this.router.navigateByUrl(`/${AppPaths.notFound}`, { skipLocationChange: true });
        }
      });
  }
}
