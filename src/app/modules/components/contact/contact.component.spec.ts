import { Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, NgForm } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of, throwError } from 'rxjs';

import { PortfolioContentService, SocialLink } from '@appcore/services/portfolio-content.service';
import { ContactComponent } from './contact.component';
import { ContactService } from './services/contact.service';

const profileLinks: SocialLink[] = [
  { label: 'GitHub', url: 'https://github.com/me', icon: 'github', external: true },
  { label: 'LinkedIn', url: 'https://linkedin.com/in/me', icon: 'linkedin', external: true },
  { label: 'Email', url: 'mailto:me@example.com', icon: 'mail', external: false }
];

@Pipe({ name: 'translate' })
class TranslatePipeStub implements PipeTransform {
  transform(value: string): string {
    return value;
  }
}

describe('ContactComponent', () => {
  let component: ContactComponent;
  let fixture: ComponentFixture<ContactComponent>;
  let translateService: jest.Mocked<Pick<TranslateService, 'instant'>>;
  let contactService: { send: jest.Mock };

  const filledForm = {
    name: 'Ada',
    email: 'ada@example.com',
    subject: 'Hello',
    message: 'Testing contact flow'
  };

  beforeEach(async () => {
    jest.useFakeTimers();

    translateService = {
      instant: jest.fn((key: string | string[]) => key)
    };
    contactService = { send: jest.fn(() => of(void 0)) };

    await TestBed.configureTestingModule({
      imports: [FormsModule, NoopAnimationsModule],
      declarations: [ContactComponent, TranslatePipeStub],
      providers: [
        { provide: TranslateService, useValue: translateService },
        { provide: ContactService, useValue: contactService },
        { provide: PortfolioContentService, useValue: { socialLinks: () => of(profileLinks) } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ContactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  function validForm(): NgForm {
    return { invalid: false, resetForm: jest.fn() } as unknown as NgForm;
  }

  it('should create and render translated contact copy', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(component).toBeTruthy();
    expect(compiled.textContent).toContain('Contact.Title');
    expect(compiled.textContent).toContain('Contact.Labels.Send');
  });

  it('should associate every label with its form control through the for attribute', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const labels = Array.from(compiled.querySelectorAll('form label')) as HTMLLabelElement[];

    expect(labels.map((label) => label.htmlFor)).toEqual(['name', 'email', 'subject', 'message']);
    labels.forEach((label) => {
      expect(compiled.querySelector(`#${label.htmlFor}`)).not.toBeNull();
    });
  });

  it('should give every icon-only social link an accessible name', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const socialLinks = Array.from(compiled.querySelectorAll('[data-testid="social-links"] a'));

    expect(socialLinks.length).toBeGreaterThan(0);
    socialLinks.forEach((link) => {
      expect(link.getAttribute('aria-label')).toBeTruthy();
    });
  });

  it('should render the social links from the profile in order with their real URLs', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const links = Array.from(compiled.querySelectorAll('[data-testid="social-links"] a')) as HTMLAnchorElement[];

    expect(links.map((link) => link.getAttribute('aria-label'))).toEqual(['GitHub', 'LinkedIn', 'Email']);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://github.com/me',
      'https://linkedin.com/in/me',
      'mailto:me@example.com'
    ]);
    expect(links.some((link) => link.getAttribute('href') === '#')).toBe(false);
  });

  it('should open web links in a new tab and keep mailto links in the same tab', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const [github, , email] = Array.from(
      compiled.querySelectorAll('[data-testid="social-links"] a')
    ) as HTMLAnchorElement[];

    expect(github.getAttribute('target')).toBe('_blank');
    expect(github.getAttribute('rel')).toBe('noopener noreferrer');
    expect(email.getAttribute('target')).toBeNull();
  });

  it('should hide the social links block when the profile has no links or cannot be read', async () => {
    for (const links of [of([] as SocialLink[]), throwError(() => new Error('offline'))]) {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [FormsModule, NoopAnimationsModule],
        declarations: [ContactComponent, TranslatePipeStub],
        providers: [
          { provide: TranslateService, useValue: translateService },
          { provide: ContactService, useValue: contactService },
          { provide: PortfolioContentService, useValue: { socialLinks: () => links } }
        ]
      }).compileComponents();

      const emptyFixture = TestBed.createComponent(ContactComponent);
      emptyFixture.detectChanges();
      const compiled = emptyFixture.nativeElement as HTMLElement;

      expect(compiled.querySelector('[data-testid="social-links"]')).toBeNull();
      expect(compiled.textContent).not.toContain('Contact.Information.Subtitle');
    }
  });

  it('should send the message through the contact service and reset the form on success', () => {
    const form = validForm();
    component.formData = { ...filledForm };

    component.handleSubmit(form);

    expect(contactService.send).toHaveBeenCalledWith(filledForm);
    expect(component.isSubmitting).toBe(false);
    expect(component.submitStatus).toBe('success');
    expect(component.submitMessage).toBe('Contact.SuccessMessage');
    expect(form.resetForm).toHaveBeenCalled();
    expect(component.formData).toEqual({ name: '', email: '', subject: '', message: '' });

    jest.advanceTimersByTime(5000);

    expect(component.submitMessage).toBe('');
    expect(component.submitStatus).toBeNull();
  });

  it('should keep the submit button disabled while the message is being sent', () => {
    const pending = new Subject<void>();
    contactService.send.mockReturnValue(pending.asObservable());
    component.formData = { ...filledForm };

    component.handleSubmit(validForm());
    fixture.detectChanges();

    const button = (fixture.nativeElement as HTMLElement).querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(component.isSubmitting).toBe(true);
    expect(button.disabled).toBe(true);

    pending.next();
    pending.complete();
    expect(component.isSubmitting).toBe(false);
  });

  it('should keep the typed data and show an error message when sending fails', () => {
    const form = validForm();
    contactService.send.mockReturnValue(throwError(() => new Error('network')));
    component.formData = { ...filledForm };

    component.handleSubmit(form);
    fixture.detectChanges();

    expect(component.isSubmitting).toBe(false);
    expect(component.submitStatus).toBe('error');
    expect(component.submitMessage).toBe('Contact.ErrorMessage');
    expect(form.resetForm).not.toHaveBeenCalled();
    expect(component.formData).toEqual(filledForm);
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent).toContain(
      'Contact.ErrorMessage'
    );
  });

  it('should not send anything when the form is invalid', () => {
    const form = { invalid: true, resetForm: jest.fn() } as unknown as NgForm;

    component.handleSubmit(form);

    expect(contactService.send).not.toHaveBeenCalled();
    expect(component.isSubmitting).toBe(false);
  });
});
