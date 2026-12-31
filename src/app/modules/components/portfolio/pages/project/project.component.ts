import { Component, ChangeDetectionStrategy, Input, computed, signal, inject } from '@angular/core';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';

import { PROJECT_CATALOG, publishedProjects } from '@appcore/data/projects';
import { AppPaths } from '@appcore/routing/app-paths';
import { FilterCategory } from '@appcore/type/utils.type';
import { Project } from '../../models/project.interface';

@Component({
  selector: 'app-project',
  templateUrl: './project.component.html',
  styleUrls: ['./project.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    // Entrada del bloque (título/desc y filtros)
    trigger('fadeSlideIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('500ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),
    // Re-render del grid al cambiar filtro (similar a AnimatePresence "wait")
    trigger('gridSwap', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ opacity: 0, transform: 'translateY(-20px)' })),
      ]),
    ]),
    // Aparición escalonada de cards
    trigger('staggerList', [
      transition(':enter', [
        query(
          ':self',
          [style({ opacity: 1 })],
          { optional: true }
        ),
        query(
          '.card-item',
          [
            style({ opacity: 0, transform: 'translateY(20px)' }),
            stagger(100, animate('500ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))),
          ],
          { optional: true }
        ),
      ]),
    ]),
  ],
})
export class ProjectComponent {
  private readonly catalog = signal<readonly Project[]>(inject(PROJECT_CATALOG));

  /** Si los pasas desde fuera, reemplazan a los default; los cambios recalculan los filtros. */
  @Input() set projects(value: readonly Project[]) {
    this.catalog.set(value);
  }

  get projects(): readonly Project[] {
    return this.catalog();
  }

  readonly publishedProjects = computed(() => publishedProjects(this.catalog()));

  readonly projectDetailBase = `/${AppPaths.project}`;

  trackById = (_: number, p: Project) => p.id;

  readonly filterCategories: FilterCategory[] = ['All', 'Frontend', 'Backend', 'Fullstack', 'Mobile'];
  readonly activeFilter = signal<FilterCategory>('All');

  readonly filteredProjects = computed(() => {
    const filter = this.activeFilter();
    if (filter === 'All') return this.publishedProjects();
    return this.publishedProjects().filter(p => p.category.includes(filter));
  });

  setActiveFilter(cat: FilterCategory) {
    this.activeFilter.set(cat);
  }

  isActive(cat: FilterCategory): boolean {
    return this.activeFilter() === cat;
  }  
}
