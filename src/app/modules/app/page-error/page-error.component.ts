import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-page-error',
  templateUrl: './page-error.component.html',
  styleUrls: ['./page-error.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    // Container: fade in and slide up (0.8s)
    trigger('fadeSlideIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('800ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),

    // Error code: scale 0.8 to 1 after 0.2s (0.5s)
    trigger('scaleIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.8)' }),
        animate('500ms 200ms ease-out', style({ opacity: 1, transform: 'scale(1)' })),
      ]),
    ]),

    // Title: 0.4s delay, 0.5s duration
    trigger('fadeInTitle', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('500ms 400ms ease-out', style({ opacity: 1 })),
      ]),
    ]),

    // Message: 0.6s delay, 0.5s duration
    trigger('fadeInMsg', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('500ms 600ms ease-out', style({ opacity: 1 })),
      ]),
    ]),

    // Actions: 0.8s delay, 0.5s duration
    trigger('fadeInActions', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('500ms 800ms ease-out', style({ opacity: 1 })),
      ]),
    ]),
  ],
})
export class PageErrorComponent {
  /** Error code displayed in large type (defaults to "404"). */
  @Input() errorCode = '404';

  /** i18n key of the error title. */
  @Input() titleKey = 'PageError.Title';

  /** i18n key of the error message. */
  @Input() messageKey = 'PageError.Message';

  /** Show the "go back" action (history.back). */
  @Input() showBackButton = true;

  constructor(
    private router: Router,
    private location: Location
  ) {}

  goHome(): void {
    this.router.navigateByUrl('/');
  }

  goBack(): void {
    this.location.back();
  }
}