import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, throwError } from 'rxjs';

import { Contact } from '../models/contact.interface';
import { EMAILJS_CONFIG, EMAILJS_SEND_URL } from './emailjs.config';

/** Sends contact form messages through the EmailJS REST API. */
@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(EMAILJS_CONFIG);

  send(contact: Contact): Observable<void> {
    const { serviceId, templateId, publicKey } = this.config;

    if (!serviceId || !templateId || !publicKey) {
      return throwError(() => new Error('EmailJS is not configured: set environment.emailJs.'));
    }

    const body = {
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      // Variable names must match the ones used in the EmailJS template.
      template_params: {
        from_name: contact.name,
        reply_to: contact.email,
        subject: contact.subject,
        message: contact.message,
      },
    };

    return this.http
      .post(EMAILJS_SEND_URL, body, { responseType: 'text' })
      .pipe(map(() => undefined));
  }
}
