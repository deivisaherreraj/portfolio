export const environment = {
  production: true,
  pathConfig: './assets/config',
  appConfig: 'deploy',
  // EmailJS public identifiers for the contact form (https://dashboard.emailjs.com).
  // TODO: replace these mock values with the real EmailJS identifiers.
  emailJs: {
    serviceId: 'service_mock',
    templateId: 'template_mock',
    publicKey: 'mock_public_key'
  }
  // Supabase settings are not kept here: see `scripts/write-public-config.mjs`.
};
