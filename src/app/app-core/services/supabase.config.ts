import { InjectionToken, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { PublicConfigService } from './public-config.service';

/**
 * Supabase Data API access for public portfolio content.
 * The publishable key is public by design (it ships to the browser); Row Level Security
 * decides what it can read. Never use a secret or service_role key here.
 */
export interface SupabaseConfig {
  url: string;
  publishableKey: string;
}

/**
 * Supabase settings, resolved at runtime from the deployed public config file.
 * The values come from the `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` deploy variables.
 */
export const SUPABASE_CONFIG = new InjectionToken<Observable<SupabaseConfig>>('SUPABASE_CONFIG', {
  providedIn: 'root',
  factory: () => inject(PublicConfigService).supabase(),
});

/** Slug of this site in the shared `public.sites` table. */
export const PORTFOLIO_SITE_SLUG = 'portfolio';
