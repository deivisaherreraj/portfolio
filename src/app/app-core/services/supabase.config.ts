import { InjectionToken } from '@angular/core';

import { environment } from '@appenv/environment';

/**
 * Supabase Data API access for public portfolio content.
 * The publishable key is public by design (it ships to the browser); Row Level Security
 * decides what it can read. Never put a secret or service_role key here.
 */
export interface SupabaseConfig {
  url: string;
  publishableKey: string;
}

export const SUPABASE_CONFIG = new InjectionToken<SupabaseConfig>('SUPABASE_CONFIG', {
  providedIn: 'root',
  factory: () => environment.supabase,
});

/** Slug of this site in the shared `public.sites` table. */
export const PORTFOLIO_SITE_SLUG = 'portfolio';
