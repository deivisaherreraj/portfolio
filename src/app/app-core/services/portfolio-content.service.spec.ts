import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { of } from 'rxjs';

import { PortfolioContentService } from './portfolio-content.service';
import { SUPABASE_CONFIG, SupabaseConfig } from './supabase.config';

describe('PortfolioContentService', () => {
  const config: SupabaseConfig = { url: 'https://demo.supabase.co', publishableKey: 'sb_publishable_test' };
  const experienceUrl =
    'https://demo.supabase.co/rest/v1/experience' +
    '?select=company,role_es,role_en,period_es,period_en,description_es,description_en,technologies,sites!inner(slug)' +
    '&sites.slug=eq.portfolio&is_published=eq.true&order=order_index.asc';
  const profileUrl = 'https://demo.supabase.co/rest/v1/profile?select=primary_socials&order=created_at.asc&limit=1';

  let service: PortfolioContentService;
  let http: HttpTestingController;

  function setup(supabaseConfig: SupabaseConfig): void {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: SUPABASE_CONFIG, useValue: of(supabaseConfig) }]
    });
    service = TestBed.inject(PortfolioContentService);
    http = TestBed.inject(HttpTestingController);
  }

  afterEach(() => http.verify());

  describe('experiences', () => {
    it('should read the published portfolio experience sending the publishable key only in the apikey header', () => {
      setup(config);
      let result: unknown;

      service.experiences().subscribe((entries) => (result = entries));

      const request = http.expectOne(experienceUrl);
      expect(request.request.method).toBe('GET');
      expect(request.request.headers.get('apikey')).toBe('sb_publishable_test');
      expect(request.request.headers.has('Authorization')).toBe(false);

      request.flush([
        {
          company: 'Acme',
          role_es: 'Desarrollador',
          role_en: 'Developer',
          period_es: '2020 - Actualidad',
          period_en: '2020 - Present',
          description_es: 'Construí cosas.',
          description_en: 'Built things.',
          technologies: ['Angular'],
          sites: { slug: 'portfolio' }
        }
      ]);

      expect(result).toEqual([
        {
          company: 'Acme',
          role: { es: 'Desarrollador', en: 'Developer' },
          period: { es: '2020 - Actualidad', en: '2020 - Present' },
          description: { es: 'Construí cosas.', en: 'Built things.' },
          technologies: ['Angular']
        }
      ]);
    });

    it('should map null technologies to an empty list', () => {
      setup(config);
      let result: { technologies: string[] }[] = [];

      service.experiences().subscribe((entries) => (result = entries));

      http.expectOne(experienceUrl).flush([
        {
          company: 'A',
          role_es: 'r',
          role_en: 'R',
          period_es: 'p',
          period_en: 'P',
          description_es: 'd',
          description_en: 'D',
          technologies: null
        }
      ]);

      expect(result[0].technologies).toEqual([]);
    });

    it('should propagate a Supabase error to the caller', () => {
      setup(config);
      let status: number | undefined;

      service.experiences().subscribe({ error: (error) => (status = error.status) });

      http.expectOne(experienceUrl).flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });
      expect(status).toBe(401);
    });

    it('should fail without calling Supabase when the configuration is incomplete', () => {
      setup({ url: 'https://demo.supabase.co', publishableKey: '' });
      let failed = false;

      service.experiences().subscribe({ error: () => (failed = true) });

      http.expectNone(experienceUrl);
      expect(failed).toBe(true);
    });
  });

  describe('socialLinks', () => {
    it('should return active profile socials ordered by priority with a known icon', () => {
      setup(config);
      let result: unknown;

      service.socialLinks().subscribe((links) => (result = links));

      const request = http.expectOne(profileUrl);
      expect(request.request.headers.get('apikey')).toBe('sb_publishable_test');
      request.flush([
        {
          primary_socials: [
            { url: 'mailto:me@example.com', icon: 'fa-regular fa-envelope', label: 'Email', priority: 3, is_active: true },
            { url: 'https://github.com/me', icon: 'fa-brands fa-github', label: 'GitHub', priority: 1, is_active: true },
            { url: 'https://old.example.com', icon: 'fa-brands fa-twitter', label: 'Twitter', priority: 4, is_active: false },
            { url: 'https://linkedin.com/in/me', icon: 'fa-brands fa-linkedin', label: 'LinkedIn', priority: 2, is_active: true },
            { url: 'https://example.com/blog', icon: 'fa-solid fa-newspaper', label: 'Blog', priority: 5, is_active: true }
          ]
        }
      ]);

      expect(result).toEqual([
        { label: 'GitHub', url: 'https://github.com/me', icon: 'github', external: true },
        { label: 'LinkedIn', url: 'https://linkedin.com/in/me', icon: 'linkedin', external: true },
        { label: 'Email', url: 'mailto:me@example.com', icon: 'mail', external: false },
        { label: 'Blog', url: 'https://example.com/blog', icon: 'link', external: true }
      ]);
    });

    it('should drop entries with an unsafe or malformed URL or no label', () => {
      setup(config);
      let result: unknown;

      service.socialLinks().subscribe((links) => (result = links));

      http.expectOne(profileUrl).flush([
        {
          primary_socials: [
            { url: 'javascript:alert(1)', icon: 'fa-brands fa-github', label: 'Bad', priority: 1, is_active: true },
            { url: '/relative', icon: 'fa-brands fa-github', label: 'Relative', priority: 2, is_active: true },
            { url: 'https://github.com/me', icon: 'fa-brands fa-github', label: '', priority: 3, is_active: true },
            'not-an-object'
          ]
        }
      ]);

      expect(result).toEqual([]);
    });

    it('should treat mailto links case-insensitively as internal', () => {
      setup(config);
      let result: unknown;

      service.socialLinks().subscribe((links) => (result = links));

      http.expectOne(profileUrl).flush([
        {
          primary_socials: [
            { url: 'MAILTO:me@example.com', icon: 'fa-regular fa-envelope', label: 'Email', priority: 1, is_active: true }
          ]
        }
      ]);

      expect(result).toEqual([{ label: 'Email', url: 'MAILTO:me@example.com', icon: 'mail', external: false }]);
    });

    it('should drop mailto links without an address and data URLs', () => {
      setup(config);
      let result: unknown;

      service.socialLinks().subscribe((links) => (result = links));

      http.expectOne(profileUrl).flush([
        {
          primary_socials: [
            { url: 'mailto:', icon: 'x', label: 'Empty', priority: 1 },
            { url: 'data:text/html,<b>x</b>', icon: 'x', label: 'Data', priority: 2 }
          ]
        }
      ]);

      expect(result).toEqual([]);
    });

    it('should only keep entries whose is_active flag is not an explicit false', () => {
      setup(config);
      let result: unknown;

      service.socialLinks().subscribe((links) => (result = links));

      http.expectOne(profileUrl).flush([
        {
          primary_socials: [
            { url: 'https://a.example.com', icon: 'x', label: 'Missing flag', priority: 1 },
            { url: 'https://b.example.com', icon: 'x', label: 'String false', priority: 2, is_active: 'false' }
          ]
        }
      ]);

      expect(result).toEqual([{ label: 'Missing flag', url: 'https://a.example.com', icon: 'link', external: true }]);
    });

    it('should return no links when primary_socials is not an array', () => {
      setup(config);
      let result: unknown;

      service.socialLinks().subscribe((links) => (result = links));

      http.expectOne(profileUrl).flush([{ primary_socials: null }]);
      expect(result).toEqual([]);
    });

    it('should return no links when there is no profile row', () => {
      setup(config);
      let result: unknown;

      service.socialLinks().subscribe((links) => (result = links));

      http.expectOne(profileUrl).flush([]);
      expect(result).toEqual([]);
    });
  });
});
