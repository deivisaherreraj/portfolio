import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { EMAILJS_CONFIG, EMAILJS_SEND_URL, EmailJsConfig } from './emailjs.config';
import { ContactService } from './contact.service';

describe('ContactService', () => {
  const config: EmailJsConfig = { serviceId: 'service_x', templateId: 'template_y', publicKey: 'public_z' };
  const message = { name: 'Ada', email: 'ada@example.com', subject: 'Hello', message: 'Testing the contact flow' };

  let service: ContactService;
  let http: HttpTestingController;

  function setup(emailJsConfig: EmailJsConfig): void {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: EMAILJS_CONFIG, useValue: emailJsConfig }]
    });
    service = TestBed.inject(ContactService);
    http = TestBed.inject(HttpTestingController);
  }

  afterEach(() => http.verify());

  it('should post the message to the EmailJS send endpoint with the template params', () => {
    setup(config);
    let completed = false;

    service.send(message).subscribe(() => (completed = true));

    const request = http.expectOne(EMAILJS_SEND_URL);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      service_id: 'service_x',
      template_id: 'template_y',
      user_id: 'public_z',
      template_params: {
        from_name: 'Ada',
        reply_to: 'ada@example.com',
        subject: 'Hello',
        message: 'Testing the contact flow'
      }
    });
    expect(request.request.responseType).toBe('text');

    request.flush('OK');
    expect(completed).toBe(true);
  });

  it('should propagate an EmailJS error to the caller', () => {
    setup(config);
    let status: number | undefined;

    service.send(message).subscribe({ error: (error) => (status = error.status) });

    http.expectOne(EMAILJS_SEND_URL).flush('Rate limited', { status: 429, statusText: 'Too Many Requests' });
    expect(status).toBe(429);
  });

  it('should fail without calling EmailJS when the configuration is incomplete', () => {
    setup({ serviceId: '', templateId: 'template_y', publicKey: 'public_z' });
    let failed = false;

    service.send(message).subscribe({ error: () => (failed = true) });

    http.expectNone(EMAILJS_SEND_URL);
    expect(failed).toBe(true);
  });
});
