import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';

import { SupabaseConfig } from './supabase.config';

/**
 * Public runtime configuration written at build time by `scripts/write-public-config.mjs`
 * from deploy environment variables, so no URL or key lives in the repository.
 */
export const PUBLIC_CONFIG_URL = 'assets/config/public-config.json';

const NOT_CONFIGURED: SupabaseConfig = { url: '', publishableKey: '' };

/** Loads the public runtime configuration once and shares it with every caller. */
@Injectable({ providedIn: 'root' })
export class PublicConfigService {
  private readonly http = inject(HttpClient);

  private readonly supabase$ = this.http.get<unknown>(PUBLIC_CONFIG_URL).pipe(
    map((body) => toSupabaseConfig(body)),
    // A missing or unreadable file means "not configured": public experience and social links remain unavailable rather than displaying sample data.
    catchError(() => of(NOT_CONFIGURED)),
    shareReplay({ bufferSize: 1, refCount: false })
  );

  supabase(): Observable<SupabaseConfig> {
    return this.supabase$;
  }
}

function toSupabaseConfig(body: unknown): SupabaseConfig {
  const supabase = isRecord(body) ? body['supabase'] : undefined;

  if (!isRecord(supabase)) {
    return NOT_CONFIGURED;
  }

  const { url, publishableKey } = supabase;
  return typeof url === 'string' && typeof publishableKey === 'string' ? { url, publishableKey } : NOT_CONFIGURED;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
