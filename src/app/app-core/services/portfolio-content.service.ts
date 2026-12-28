import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, switchMap, take, throwError } from 'rxjs';

import { PORTFOLIO_SITE_SLUG, SUPABASE_CONFIG } from './supabase.config';

/** Text in each language the site supports. */
export interface LocalizedText {
  es: string;
  en: string;
}

/** One entry of the experience timeline as stored in Supabase. */
export interface RemoteExperience {
  company: string;
  role: LocalizedText;
  period: LocalizedText;
  description: LocalizedText;
  technologies: string[];
}

/** Icons the contact section knows how to draw. */
export type SocialIcon = 'github' | 'linkedin' | 'mail' | 'link';

export interface SocialLink {
  label: string;
  url: string;
  icon: SocialIcon;
  /** True for web links, which open in a new tab. */
  external: boolean;
}

interface ExperienceRow {
  company: string;
  role_es: string;
  role_en: string;
  period_es: string;
  period_en: string;
  description_es: string;
  description_en: string;
  technologies: string[] | null;
}

interface ProfileRow {
  primary_socials: unknown;
}

const EXPERIENCE_COLUMNS =
  'company,role_es,role_en,period_es,period_en,description_es,description_en,technologies';

/** Reads the public portfolio content from the Supabase Data API (PostgREST). */
@Injectable({ providedIn: 'root' })
export class PortfolioContentService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(SUPABASE_CONFIG);

  experiences(): Observable<RemoteExperience[]> {
    const params = new HttpParams()
      .set('select', `${EXPERIENCE_COLUMNS},sites!inner(slug)`)
      .set('sites.slug', `eq.${PORTFOLIO_SITE_SLUG}`)
      .set('is_published', 'eq.true')
      .set('order', 'order_index.asc');

    return this.get<ExperienceRow[]>('experience', params).pipe(
      map((rows) => rows.map((row) => this.toExperience(row)))
    );
  }

  socialLinks(): Observable<SocialLink[]> {
    // The shared project has a single profile row; the order keeps the read deterministic.
    const params = new HttpParams()
      .set('select', 'primary_socials')
      .set('order', 'created_at.asc')
      .set('limit', '1');

    return this.get<ProfileRow[]>('profile', params).pipe(
      map((rows) => this.toSocialLinks(rows[0]?.primary_socials))
    );
  }

  private get<T>(table: string, params: HttpParams): Observable<T> {
    return this.config.pipe(
      take(1),
      switchMap(({ url, publishableKey }) => {
        if (!url || !publishableKey) {
          return throwError(
            () => new Error('Supabase is not configured: set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.')
          );
        }

        // Publishable keys are not JWTs: send them in the apikey header only.
        const headers = new HttpHeaders({ apikey: publishableKey });

        return this.http.get<T>(`${url}/rest/v1/${table}`, { headers, params });
      })
    );
  }

  private toExperience(row: ExperienceRow): RemoteExperience {
    return {
      company: row.company,
      role: { es: row.role_es, en: row.role_en },
      period: { es: row.period_es, en: row.period_en },
      description: { es: row.description_es, en: row.description_en },
      technologies: row.technologies ?? [],
    };
  }

  private toSocialLinks(raw: unknown): SocialLink[] {
    if (!Array.isArray(raw)) {
      return [];
    }

    return raw
      .filter(isRecord)
      // A missing flag means active; any explicit non-true value (false, 'false') hides the link.
      .filter((entry) => entry['is_active'] === undefined || entry['is_active'] === true)
      .map((entry) => ({
        label: typeof entry['label'] === 'string' ? entry['label'].trim() : '',
        url: typeof entry['url'] === 'string' ? entry['url'].trim() : '',
        icon: String(entry['icon'] ?? ''),
        priority: typeof entry['priority'] === 'number' ? entry['priority'] : Number.MAX_SAFE_INTEGER,
      }))
      .filter((entry) => entry.label !== '' && isSafeLink(entry.url))
      .sort((a, b) => a.priority - b.priority)
      .map(({ label, url, icon }) => ({
        label,
        url,
        icon: toSocialIcon(icon),
        external: new URL(url).protocol !== 'mailto:',
      }));
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Only absolute web links and mailto links with an address are rendered; anything else is dropped. */
function isSafeLink(url: string): boolean {
  try {
    const { protocol, pathname } = new URL(url);

    if (protocol === 'mailto:') {
      return pathname.trim() !== '';
    }
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}

function toSocialIcon(icon: string): SocialIcon {
  if (icon.includes('github')) {
    return 'github';
  }
  if (icon.includes('linkedin')) {
    return 'linkedin';
  }
  if (icon.includes('envelope')) {
    return 'mail';
  }
  return 'link';
}
