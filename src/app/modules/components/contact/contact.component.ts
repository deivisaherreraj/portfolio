import { Component, OnInit, ElementRef, ViewChild, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { trigger, transition, style, animate, state } from '@angular/animations';
import { NgForm } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { catchError, finalize, of } from 'rxjs';

import { PortfolioContentService, SocialLink } from '@appcore/services/portfolio-content.service';
import { Contact } from './models/contact.interface';
import { ContactService } from './services/contact.service';

type SubmitStatus = 'success' | 'error';

/** How long the success or error message stays visible. */
const FEEDBACK_DURATION_MS = 5000;

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss'],
  animations: [
    // Animación para el encabezado
    trigger('fadeInUp', [
      state('in', style({ opacity: 1, transform: 'translateY(0)' })),
      transition('void => *', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('0.5s ease-out')
      ]),
    ]),
    // Animación para el panel de la izquierda (información de contacto)
    trigger('slideInLeft', [
      state('in', style({ opacity: 1, transform: 'translateX(0)' })),
      transition('void => *', [
        style({ opacity: 0, transform: 'translateX(-20px)' }),
        animate('0.5s 0.1s ease-out')
      ]),
    ]),
    // Animación para el panel de la derecha (formulario)
    trigger('slideInRight', [
      state('in', style({ opacity: 1, transform: 'translateX(0)' })),
      transition('void => *', [
        style({ opacity: 0, transform: 'translateX(20px)' }),
        animate('0.5s 0.2s ease-out')
      ]),
    ]),
  ],
})
export class ContactComponent implements OnInit {
  // Referencia al elemento HTML que se va a observar
  @ViewChild('contactSection', { static: true }) contactSection!: ElementRef;

  // Estado para controlar la visibilidad del contenido
  inView = false;

  // Propiedad de la clase para manejar el estado del formulario
  formData: Contact = {
    name: '',
    email: '',
    subject: '',
    message: ''
  };

  // Estado de envío
  isSubmitting = false;
  submitStatus: SubmitStatus | null = null;
  submitMessage = '';

  // Social links from the shared Supabase profile; the block is hidden while empty.
  socialLinks: SocialLink[] = [];

  private readonly contactService = inject(ContactService);
  private readonly content = inject(PortfolioContentService);
  private readonly destroyRef = inject(DestroyRef);
  private feedbackTimer?: ReturnType<typeof setTimeout>;

  constructor(
    readonly translate: TranslateService
  ) {
    this.destroyRef.onDestroy(() => clearTimeout(this.feedbackTimer));

    this.content
      .socialLinks()
      .pipe(
        catchError(() => of([] as SocialLink[])),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((links) => (this.socialLinks = links));
  }

  ngOnInit(): void {
    // Implementa IntersectionObserver para la animación de entrada
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          this.inView = true;
          observer.unobserve(this.contactSection.nativeElement);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(this.contactSection.nativeElement);
  }

  // Sends the message through EmailJS and reports success or failure.
  handleSubmit(form: NgForm): void {
    if (form.invalid || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    this.clearFeedback();

    this.contactService
      .send({ ...this.formData })
      .pipe(
        finalize(() => (this.isSubmitting = false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          form.resetForm();
          this.formData = this.emptyForm();
          this.showFeedback('success', 'Contact.SuccessMessage');
        },
        // Keep what the visitor typed so they can retry.
        error: () => this.showFeedback('error', 'Contact.ErrorMessage'),
      });
  }

  private showFeedback(status: SubmitStatus, messageKey: string): void {
    this.submitStatus = status;
    this.submitMessage = this.translate.instant(messageKey);
    this.feedbackTimer = setTimeout(() => this.clearFeedback(), FEEDBACK_DURATION_MS);
  }

  private clearFeedback(): void {
    clearTimeout(this.feedbackTimer);
    this.submitStatus = null;
    this.submitMessage = '';
  }

  private emptyForm(): Contact {
    return { name: '', email: '', subject: '', message: '' };
  }
}
