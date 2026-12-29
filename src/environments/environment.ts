// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  pathConfig: './assets/config',
  appConfig: 'dev',
  // EmailJS public identifiers for the contact form (https://dashboard.emailjs.com).
  // TODO: replace these mock values with the real EmailJS identifiers.
  emailJs: {
    serviceId: 'service_mock',
    templateId: 'template_mock',
    publicKey: 'mock_public_key'
  }
  // Supabase settings are not kept here: see `scripts/write-public-config.mjs`.
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
