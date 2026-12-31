import { EventEmitter, Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { LangChangeEvent, TranslateService } from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';

import { PortfolioContentService, RemoteExperience } from '@appcore/services/portfolio-content.service';
import { EducationComponent } from './education.component';

@Pipe({ name: 'translate' })
class TranslatePipeStub implements PipeTransform {
  transform(value: string): string {
    return value;
  }
}

const remoteEntry: RemoteExperience = {
  company: 'Acme',
  role: { es: 'Desarrollador', en: 'Developer' },
  period: { es: '2020 - Actualidad', en: '2020 - Present' },
  description: { es: 'Construí cosas.', en: 'Built things.' },
  technologies: ['Angular', 'Supabase']
};

describe('EducationComponent', () => {
  let fixture: ComponentFixture<EducationComponent>;
  let component: EducationComponent;
  let onLangChange: EventEmitter<LangChangeEvent>;

  async function render(remote: Observable<RemoteExperience[]>): Promise<HTMLElement> {
    onLangChange = new EventEmitter<LangChangeEvent>();
    const translate = {
      currentLang: 'es',
      defaultLang: 'es',
      onLangChange
    };

    await TestBed.configureTestingModule({
      imports: [NoopAnimationsModule],
      declarations: [EducationComponent, TranslatePipeStub],
      providers: [
        { provide: TranslateService, useValue: translate },
        { provide: PortfolioContentService, useValue: { experiences: () => remote } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EducationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function cards(compiled: HTMLElement): NodeListOf<Element> {
    return compiled.querySelectorAll('div.bg-zinc-800.p-6.rounded-xl');
  }

  it('should render the translated section headings', async () => {
    const compiled = await render(of([]));

    expect(compiled.textContent).toContain('ProfessionalExperience.Title');
    expect(compiled.querySelector('a[href="#"]')).toBeNull();
    expect(compiled.textContent).not.toContain('ProfessionalExperience.DownloadCV');
  });

  it('should render the Supabase experience in the active language', async () => {
    const compiled = await render(of([remoteEntry]));

    expect(cards(compiled)).toHaveLength(1);
    expect(compiled.textContent).toContain('Desarrollador');
    expect(compiled.textContent).toContain('2020 - Actualidad');
    expect(compiled.textContent).toContain('Construí cosas.');
    expect(compiled.textContent).toContain('Acme');
    expect(compiled.textContent).toContain('Supabase');
  });

  it('should switch the Supabase texts when the language changes', async () => {
    const compiled = await render(of([remoteEntry]));

    onLangChange.emit({ lang: 'en', translations: {} });
    fixture.detectChanges();

    expect(compiled.textContent).toContain('Developer');
    expect(compiled.textContent).toContain('2020 - Present');
    expect(compiled.textContent).not.toContain('Desarrollador');
  });

  it('should show a neutral empty state, not invented experience, when nothing is published', async () => {
    const compiled = await render(of([]));

    expect(component.experienceState).toBe('empty');
    expect(cards(compiled)).toHaveLength(0);
    expect(compiled.textContent).toContain('ProfessionalExperience.Empty');
    expect(compiled.textContent).not.toMatch(/Tech Innovations Inc\.|Digital Solutions Group|Creative Web Agency/);
    expect(compiled.querySelector('a[href="#"]')).toBeNull();
  });

  it('should show an unavailable state rather than sample experience when Supabase fails', async () => {
    const compiled = await render(throwError(() => new Error('offline')));

    expect(component.experienceState).toBe('unavailable');
    expect(component.experiences).toEqual([]);
    expect(cards(compiled)).toHaveLength(0);
    expect(compiled.textContent).toContain('ProfessionalExperience.Unavailable');
  });

  it('should show a loading state until published rows arrive', async () => {
    const remote = new Subject<RemoteExperience[]>();
    const compiled = await render(remote);

    expect(component.experienceState).toBe('loading');
    expect(compiled.textContent).toContain('ProfessionalExperience.Loading');
    remote.next([remoteEntry]);
    fixture.detectChanges();

    expect(component.experienceState).toBe('ready');
    expect(cards(compiled)).toHaveLength(1);
    expect(compiled.textContent).not.toContain('ProfessionalExperience.Loading');
  });
});
