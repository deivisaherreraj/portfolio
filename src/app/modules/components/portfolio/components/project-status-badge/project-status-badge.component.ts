import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { ProjectStatus } from '../../models/project.interface';
import { PROJECT_STATUS_STYLES, ProjectStatusStyle } from './project-status-badge.config';

/** Status badge shown on project cards, with design A colors, icons and effects. */
@Component({
  selector: 'app-project-status-badge',
  templateUrl: './project-status-badge.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectStatusBadgeComponent {
  @Input({ required: true }) status!: ProjectStatus;

  get style(): ProjectStatusStyle {
    return PROJECT_STATUS_STYLES[this.status];
  }
}
