import { EventEmitter, Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { LangChangeEvent, TranslateService } from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';

import { experiences as bundledExperiences } from '@appcore/data/education';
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
      onLangChange,
      // Return each key as its own translation so the fallback texts are traceable.
      get: jest.fn((keys: string[]) => of(Object.fromEntries(keys.map((key) => [key, key]))))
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
    expect(compiled.textContent).toContain('ProfessionalExperience.DownloadCV');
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

  it('should fall back to the bundled entries when Supabase has no published rows', async () => {
    const compiled = await render(of([]));
    const [first] = bundledExperiences;

    expect(cards(compiled)).toHaveLength(bundledExperiences.length);
    expect(compiled.textContent).toContain(`ProfessionalExperience.Items.${first.key}.Role`);
    expect(compiled.textContent).toContain(`ProfessionalExperience.Items.${first.key}.Period`);
    expect(compiled.textContent).toContain(`ProfessionalExperience.Items.${first.key}.Description`);
    expect(compiled.textContent).toContain(first.company);
  });

  it('should fall back to the bundled entries when Supabase fails', async () => {
    const compiled = await render(throwError(() => new Error('offline')));

    expect(component.experiences).toHaveLength(bundledExperiences.length);
    expect(cards(compiled)).toHaveLength(bundledExperiences.length);
  });
});
