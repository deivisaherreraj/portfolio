# Portfolio

**English** | [Español](README.es.md)

Responsive personal portfolio of Deivis Herrera Julio. Built with Angular, it presents professional experience, technical skills, project information and a contact form in a bilingual, theme-aware interface.

**[Visit the portfolio](https://dherreraj-portfolio.netlify.app/)** · [Development site](https://develop--dherreraj-portfolio.netlify.app/)

[![CI · develop](https://github.com/deivisaherreraj/portfolio/actions/workflows/ci-portfolio.yml/badge.svg?branch=develop)](https://github.com/deivisaherreraj/portfolio/actions/workflows/ci-portfolio.yml)
[![Angular 16.2](https://img.shields.io/badge/Angular-16.2-DD0031?logo=angular&logoColor=white)](https://angular.dev/)
[![Bun 1.5.0](https://img.shields.io/badge/Bun-1.5.0-fbf0df?logo=bun&logoColor=black)](https://bun.sh/)

## Highlights

- English and Spanish interface with a persisted language preference.

- Responsive navigation and a light/dark theme with a persisted preference.

- Home, about, skills, projects, experience and contact sections.

- Project categories, status badges, filtering, and dedicated project detail routes.

- Contact form integration with EmailJS REST; live delivery requires real public identifiers and account configuration.

- On `develop`, optional experience and social links from Supabase's Data API, with honest loading, empty and unavailable states rather than example work history.

> The default branch (`main`) serves production. The current development branch (`develop`) includes additional Supabase and documentation features; CI or a successful preview alone does not prove they are published. Only explicitly published projects are displayed. The previous demonstration catalog has been removed from runtime; no real entries have yet been approved for this catalog. The CV link stays hidden until an authorized resource is available.

## Tech stack

| Area | Technology |
| --- | --- |
| Application | Angular 16.2, TypeScript 5.1, RxJS 7.8 |
| UI and localization | Tailwind CSS 3.4, SCSS, Angular Material, ngx-translate |
| Public data and contact | Supabase PostgREST, EmailJS REST |
| Toolchain | Bun 1.5.0, Node.js 22 (repository CI baseline) |
| Quality | ESLint, Jest, GitHub Actions |
| Hosting | Netlify |

Angular 16.2 is outside official support. The runtime versions above identify the existing CI/build configuration, not a vendor-supported Angular compatibility guarantee. Dependency upgrades are tracked separately; use the repository's lockfile for reproducible builds.

<a id="desarrollo-local"></a>
## Quick start

Install Git, Node.js 22 and Bun 1.5.0 (the versions used by the current CI), then clone the repository and switch to the documented development branch:

```sh
git clone https://github.com/deivisaherreraj/portfolio.git
cd portfolio
git switch develop
bun install --frozen-lockfile
bun run start
```

Open [http://localhost:4200/](http://localhost:4200/). No service credentials are required to explore the local UI and its publication-state messages. The contact form does not send successfully with mock identifiers.

## Configuration

<a id="contenido-desde-supabase"></a>
### Supabase content (`develop`)

Optional public content uses the shared Supabase project: published experience rows for the `portfolio` site and active social links. On `develop`, configure a local `.env` at the repository root using the following variable names:

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Supabase project URL, e.g. `https://<ref>.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | Public publishable key (`sb_publishable_…`), never a secret or service-role key |

The `prestart` and `postbuild` hooks run [the public-config generator](scripts/write-public-config.mjs) to produce `assets/config/public-config.json`. The generated configuration is delivered to the browser and is public by design; enforce narrow read permissions with Row Level Security. Never place private credentials in it. The local `.env` and generated source JSON are ignored by Git.

Without configuration, on experience-query errors, or when there are no published experience rows, the timeline shows a localized unavailable or empty state, without invented employers. Separately, the social link area stays hidden if no valid links are returned or the social-link query fails. See [the deployment guide](docs/OPERACION_Y_DESPLIEGUE.md#variables-de-entorno) for Netlify build contexts.

<a id="formulario-de-contacto-emailjs"></a>
### Contact form (EmailJS)

The app calls [EmailJS](https://www.emailjs.com/) via REST. The checked-in environment files have mock values (`service_mock`, `template_mock`, `mock_public_key`); do not treat delivery as operational.

1. Create a service and email template in your own EmailJS account.
2. Use the template variables `{{from_name}}`, `{{reply_to}}`, `{{subject}}` and `{{message}}`.
3. Review the active `emailJs` configuration in [the environment source](src/environments/environment.ts) and its [production counterpart](src/environments/environment.prod.ts). Verify which module the build actually uses; the current Angular configuration does not define an environment-file replacement. The Supabase build-time generator does not currently configure EmailJS.
4. Review abuse prevention, account limits and allowable website origins where supported by your plan before enabling real delivery.

The service ID, template ID and public key are browser-visible identifiers, not private credentials. Do not commit private keys or secrets. Setup and security improvements require separate review and implementation.

## Architecture

```text
src/
  app/
    app-core/                  # Data, routing, i18n, services and theme
    layout/                    # Header and footer
    modules/app/               # Home and error pages
    modules/components/        # Portfolio sections and project pages
    shared/                    # Shared Angular module
  assets/                      # Translations, styles, images and config
  environments/                # Application configuration
scripts/                       # Build-time config and repository checks
docs/                          # Operational documentation and proposals
supabase/migrations/           # Published experience migration (develop)
```

The Angular router handles `/`, `/projects`, `/project/:id` and the application error page. The legacy `/project` path redirects to `/projects`; unpublished or unknown project IDs show the application 404 rather than placeholder details. Real project records require an explicit `isPublished: true` decision; placeholder/example and unsafe links are omitted.

## Checks and build

From the repository root on `develop`:

```sh
bun install --frozen-lockfile
bun run scripts/test-branch-policy.mjs
bun run scripts/test-proposal-metadata.mjs
bun run lint
bun run test --ci --runInBand
bun run build --configuration production
```

Jest runs the current unit tests, not Karma. The build produces `dist/portfolio-frontend/`; verify that `index.html` exists and is nonempty. CI uses these checks without publishing the site.

<a id="ramas-y-publicación"></a>
## Workflow and deployment

```text
feature/<area>/<topic> → develop → main
        PR + CI          branch deploy   production
```

Follow [the branch policy](docs/BRANCHING.md). Use a feature PR into `develop`, review and validate its preview, then promote only through a separately authorized `develop` → `main` PR. Netlify handles publication from the configured branch and PR contexts; GitHub Actions validates code but does not deploy.

[`netlify.toml`](netlify.toml) pins Node.js 22 and Bun 1.5.0, declares the build command and publish directory, and rewrites direct SPA routes to `index.html`. Do not confuse an app-level 404 (served as HTTP 200 through the SPA fallback) with a missing static asset. Check the deployment SHA in Netlify and smoke-test navigation after publication.

## Documentation and contributions

- [Branch policy](docs/BRANCHING.md)
- [Operations and deployment (Spanish)](docs/OPERACION_Y_DESPLIEGUE.md)
- [Technical proposals (Spanish)](docs/proposals/README.md)
- [Agent instructions](AGENTS.md) and [proposal-workflow](.agents/skills/proposal-workflow/SKILL.md)

Technical proposals record evaluations and decisions, not necessarily implemented functionality. Use the proposal workflow and branch policy; do not automatically implement, merge or promote proposals. Changes should preserve the relevant tests and keep English and Spanish README content synchronized.

License note: `package.json` declares MIT, but the repository does not currently contain a root `LICENSE` file. Repository-wide licensing has not been finalized in this documentation update.

## Credits

[![Built with Gentle-AI](https://raw.githubusercontent.com/Gentleman-Programming/gentle-ai/main/docs/assets/brand/built-with-gentle-ai.png)](https://github.com/Gentleman-Programming/gentle-ai)

## Hi 👋, I'm Deivis Herrera Julio

### Systems Engineer & Full-Stack Developer

[![YouTube Channel Subscribers](https://img.shields.io/youtube/channel/subscribers/UCZzzvfJZIiBEmmWqTpxi-bw?style=social)](https://youtube.com/@dherrerajdev?sub_confirmation=1)
[![Twitch Status](https://img.shields.io/twitch/status/deivisaherreraj?style=social)](https://twitch.com/deivisaherreraj)
[![Discord](https://img.shields.io/discord/1207900147326132254?style=social&label=Discord&logo=discord)](https://discord.gg/4pqbjXsrUX)
[![Twitter Follow](https://img.shields.io/twitter/follow/deivisaherreraj?style=social)](https://twitter.com/deivisaherreraj)
[![GitHub Followers](https://img.shields.io/github/followers/deivisaherreraj?style=social)](https://github.com/deivisaherreraj)
[![GitHub Stars](https://img.shields.io/github/stars/deivisaherreraj?style=social)](https://github.com/deivisaherreraj)

Systems engineer with more than 11 years of experience in software development, building web applications and full-stack solutions with a focus on maintainability and DevOps practices. [@dherrerajdev](https://youtube.com/@dherrerajdev).

### Find out more on my GitHub profile

[![GitHub](https://img.shields.io/badge/GitHub-DHerreraJDev-14a1f0?style=for-the-badge&logo=github&logoColor=white&labelColor=101010)](https://github.com/deivisaherreraj)
