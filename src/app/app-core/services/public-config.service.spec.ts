import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { PUBLIC_CONFIG_URL, PublicConfigService } from './public-config.service';
import { SupabaseConfig } from './supabase.config';

describe('PublicConfigService', () => {
  const empty: SupabaseConfig = { url: '', publishableKey: '' };

  let service: PublicConfigService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    service = TestBed.inject(PublicConfigService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should read the Supabase settings from the deployed public config file', () => {
    let result: SupabaseConfig | undefined;

    service.supabase().subscribe((config) => (result = config));

    http
      .expectOne(PUBLIC_CONFIG_URL)
      .flush({ supabase: { url: 'https://demo.supabase.co', publishableKey: 'sb_publishable_test' } });

    expect(result).toEqual({ url: 'https://demo.supabase.co', publishableKey: 'sb_publishable_test' });
  });

  it('should request the file only once for every subscriber', () => {
    const results: SupabaseConfig[] = [];

    service.supabase().subscribe((config) => results.push(config));
    service.supabase().subscribe((config) => results.push(config));

    http.expectOne(PUBLIC_CONFIG_URL).flush({ supabase: { url: 'https://a.supabase.co', publishableKey: 'k' } });
    service.supabase().subscribe((config) => results.push(config));

    expect(results).toHaveLength(3);
  });

  it('should treat a missing file as not configured', () => {
    let result: SupabaseConfig | undefined;

    service.supabase().subscribe((config) => (result = config));

    http.expectOne(PUBLIC_CONFIG_URL).flush('Not found', { status: 404, statusText: 'Not Found' });
    expect(result).toEqual(empty);
  });

  it.each([
    ['no supabase section', {}],
    ['non-string values', { supabase: { url: 42, publishableKey: true } }],
    ['a non-object body', 'oops']
  ])('should treat a file with %s as not configured', (_label, body) => {
    let result: SupabaseConfig | undefined;

    service.supabase().subscribe((config) => (result = config));

    http.expectOne(PUBLIC_CONFIG_URL).flush(body);
    expect(result).toEqual(empty);
  });
});
