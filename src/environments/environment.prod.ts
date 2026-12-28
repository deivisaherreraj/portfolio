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
  },
  // Supabase Data API for public content (experience and social links).
  // Use only the publishable key; never a secret or service_role key.
  // TODO: set the publishable key once it is verified.
  supabase: {
    url: 'https://noksxdykzdfliayorqmu.supabase.co',
    publishableKey: ''
  }
};
