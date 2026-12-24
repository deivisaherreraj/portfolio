import { InjectionToken } from '@angular/core';

import { environment } from '@appenv/environment';

/** Documented EmailJS REST endpoint used by its official SDK. */
export const EMAILJS_SEND_URL = 'https://api.emailjs.com/api/v1.0/email/send';

/**
 * EmailJS identifiers. They are public by design (they ship to the browser);
 * protect the account with EmailJS allowed origins and rate limits, not by hiding them.
 */
export interface EmailJsConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
}

export const EMAILJS_CONFIG = new InjectionToken<EmailJsConfig>('EMAILJS_CONFIG', {
  providedIn: 'root',
  factory: () => environment.emailJs,
});
