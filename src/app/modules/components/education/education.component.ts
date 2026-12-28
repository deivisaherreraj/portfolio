import { Component, OnInit, ElementRef, ViewChild, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { trigger, transition, style, animate, state, query, stagger } from '@angular/animations';
import { TranslateService } from '@ngx-translate/core';
import { Observable, catchError, combineLatest, map, of, startWith, switchMap } from 'rxjs';

import { experiences } from '@appcore/data/education';
import { PortfolioContentService, RemoteExperience } from '@appcore/services/portfolio-content.service';
import { Language } from '@appcore/type/utils.type';
import { ExperienceView } from './models/education.interface';

@Component({
  selector: 'app-education',
  templateUrl: './education.component.html',
  styleUrls: ['./education.component.scss'],
  animations: [
    // Define la animación de opacidad y transformación para el efecto de entrada
    trigger('slideInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(40px)' }),
        animate('1000ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    // Animación del encabezado para que se deslice hacia arriba
    trigger('fadeInUp', [
      state('in', style({ opacity: 1, transform: 'translateY(0)' })),
      transition('void => *', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('0.5s ease-out')
      ]),
    ]),
    // Animación escalonada para los elementos de la lista de experiencias
    trigger('listStagger', [
      transition('* <=> *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(20px)' }),
          stagger('100ms', [
            animate('0.5s ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ], { optional: true })
      ])
    ])
  ]
})
export class EducationComponent implements OnInit {
  // Referencia al elemento HTML que se va a observar
  @ViewChild('experienceGrid', { static: true }) experienceGrid!: ElementRef;

  // Estado para controlar la visibilidad del contenido
  inView = false;

  // Entradas listas para mostrar, en el idioma activo
  experiences: ExperienceView[] = [];

  private readonly translate = inject(TranslateService);
  private readonly content = inject(PortfolioContentService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    const language$ = this.translate.onLangChange.pipe(
      map((event) => event.lang),
      startWith(this.translate.currentLang || this.translate.defaultLang)
    );

    // Supabase is the source of truth; the bundled sample entries are the fallback
    // when it is not configured, fails, or has no published rows yet.
    const remote$ = this.content.experiences().pipe(catchError(() => of([] as RemoteExperience[])));

    combineLatest([remote$, language$])
      .pipe(
        switchMap(([remote, lang]) => (remote.length ? of(this.fromRemote(remote, lang)) : this.fromBundled())),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((entries) => (this.experiences = entries));
  }

  ngOnInit(): void {
    // Configura IntersectionObserver para detectar cuando el elemento entra en la vista
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          this.inView = true;
          // Deja de observar una vez que el elemento ha sido visto
          observer.unobserve(this.experienceGrid.nativeElement);
        }
      },
      { threshold: 0.1 } // El umbral es el porcentaje de visibilidad
    );
    // Comienza a observar el elemento de la cuadrícula de experiencia
    observer.observe(this.experienceGrid.nativeElement);
  }

  private fromRemote(remote: RemoteExperience[], lang: string): ExperienceView[] {
    const language: Language = lang === 'en' ? 'en' : 'es';

    return remote.map((entry) => ({
      company: entry.company,
      role: entry.role[language],
      period: entry.period[language],
      description: entry.description[language],
      technologies: entry.technologies,
    }));
  }

  private fromBundled(): Observable<ExperienceView[]> {
    const keys = experiences.flatMap(({ key }) =>
      ['Role', 'Period', 'Description'].map((field) => `ProfessionalExperience.Items.${key}.${field}`)
    );

    return this.translate.get(keys).pipe(
      map((texts: Record<string, string>) =>
        experiences.map(({ key, company, technologies }) => ({
          company,
          role: texts[`ProfessionalExperience.Items.${key}.Role`],
          period: texts[`ProfessionalExperience.Items.${key}.Period`],
          description: texts[`ProfessionalExperience.Items.${key}.Description`],
          technologies,
        }))
      )
    );
  }
}
