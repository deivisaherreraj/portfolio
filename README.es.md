# Portfolio

[English](README.md) | **Español**

Portafolio personal adaptable de Deivis Herrera Julio. Desarrollado con Angular, presenta experiencia profesional, habilidades técnicas, información de proyectos y un formulario de contacto en una interfaz bilingüe con temas claro y oscuro.

**[Visitar el portafolio](https://dherreraj-portfolio.netlify.app/)** · [Sitio de desarrollo](https://develop--dherreraj-portfolio.netlify.app/)

[![CI · develop](https://github.com/deivisaherreraj/portfolio/actions/workflows/ci-portfolio.yml/badge.svg?branch=develop)](https://github.com/deivisaherreraj/portfolio/actions/workflows/ci-portfolio.yml)
[![Angular 16.2](https://img.shields.io/badge/Angular-16.2-DD0031?logo=angular&logoColor=white)](https://angular.dev/)
[![Bun 1.5.0](https://img.shields.io/badge/Bun-1.5.0-fbf0df?logo=bun&logoColor=black)](https://bun.sh/)

## Funcionalidades

- Interfaz en español e inglés con preferencia de idioma persistente.

- Navegación adaptable y tema claro/oscuro con preferencia persistente.

- Secciones de inicio, sobre mí, habilidades, proyectos, experiencia y contacto.

- Categorías, indicadores de estado, filtros y rutas de detalle de proyectos.

- Integración del formulario de contacto con EmailJS REST; el envío real requiere identificadores públicos y configuración de la cuenta.

- En `develop`, contenido opcional de experiencia y enlaces sociales desde la Data API de Supabase, con estados honestos de carga, vacío o indisponibilidad en lugar de experiencia inventada.

> La rama predeterminada (`main`) corresponde a producción. La rama de desarrollo actual (`develop`) incluye funciones adicionales de Supabase y documentación; el CI o una preview correcta no demuestran por sí solos que estén publicados. Solo se muestran proyectos publicados explícitamente. El catálogo anterior de demostración se retiró del runtime; todavía no se han aprobado entradas reales para este catálogo. El enlace al CV permanece oculto hasta disponer de un recurso autorizado.

## Tecnologías

| Área | Tecnología |
| --- | --- |
| Aplicación | Angular 16.2, TypeScript 5.1, RxJS 7.8 |
| Interfaz e internacionalización | Tailwind CSS 3.4, SCSS, Angular Material, ngx-translate |
| Datos públicos y contacto | Supabase PostgREST, EmailJS REST |
| Herramientas | Bun 1.5.0, Node.js 22 (base del CI del repositorio) |
| Calidad | ESLint, Jest, GitHub Actions |
| Alojamiento | Netlify |

Angular 16.2 se encuentra fuera del soporte oficial. Las versiones de runtime anteriores identifican la configuración vigente del CI y build, no una garantía de compatibilidad de Angular por parte del proveedor. Las actualizaciones se evalúan por separado; usar el lockfile del repositorio para compilaciones reproducibles.

## Desarrollo local

Instalar Git, Node.js 22 y Bun 1.5.0 (versiones usadas por el CI actual) y clonar el repositorio, cambiando a la rama de desarrollo documentada:

```sh
git clone https://github.com/deivisaherreraj/portfolio.git
cd portfolio
git switch develop
bun install --frozen-lockfile
bun run start
```

Abrir [http://localhost:4200/](http://localhost:4200/). No se necesitan credenciales de servicios para explorar la interfaz local y sus mensajes de publicación. El formulario de contacto no envía correctamente con los identificadores de prueba.

## Configuración

<a id="contenido-desde-supabase"></a>
### Contenido desde Supabase (`develop`)

El contenido público opcional usa el proyecto de Supabase compartido: filas de experiencia publicadas del sitio `portfolio` y enlaces sociales activos. En `develop`, configurar un `.env` local en la raíz del repositorio con las siguientes variables:

| Variable | Propósito |
| --- | --- |
| `SUPABASE_URL` | URL del proyecto Supabase, p. ej. `https://<ref>.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | Clave pública publishable (`sb_publishable_…`), nunca una clave secret o service-role |

Los hooks `prestart` y `postbuild` ejecutan [el generador de configuración pública](scripts/write-public-config.mjs) para producir `assets/config/public-config.json`. La configuración llega al navegador y es pública por diseño; limitar los permisos de lectura con Row Level Security. Nunca incluir credenciales privadas. El `.env` local y el JSON generado en el código fuente están ignorados por Git.

Si falta configuración, falla la consulta de experiencia o no hay filas de experiencia publicadas, la cronología muestra un estado vacío o de indisponibilidad localizado, sin empresas inventadas. Independientemente, el bloque de enlaces sociales permanece oculto cuando no hay enlaces válidos o falla su consulta. Consultar [la guía de despliegue](docs/OPERACION_Y_DESPLIEGUE.md#variables-de-entorno) para los contextos de build de Netlify.

### Formulario de contacto (EmailJS)

La aplicación llama a [EmailJS](https://www.emailjs.com/) vía REST. Los archivos de entorno versionados contienen valores de prueba (`service_mock`, `template_mock`, `mock_public_key`); no considerar operativo el envío.

1. Crear un servicio y una plantilla de correo en tu propia cuenta de EmailJS.
2. Usar las variables `{{from_name}}`, `{{reply_to}}`, `{{subject}}` y `{{message}}` en la plantilla.
3. Revisar la configuración activa `emailJs` en [el entorno de la aplicación](src/environments/environment.ts) y [su contraparte de producción](src/environments/environment.prod.ts). Verificar qué módulo usa el build realmente; la configuración actual de Angular no define sustitución de archivos de entorno. El generador de configuración de Supabase no configura EmailJS actualmente.
4. Revisar la prevención de abuso, límites de cuenta y orígenes web permitidos cuando el plan lo admita antes de habilitar el envío real.

El ID del servicio, ID de plantilla y public key son identificadores visibles en el navegador, no credenciales privadas. No versionar claves privadas ni secretos. La configuración y las mejoras de seguridad requieren revisión e implementación independientes.

## Arquitectura

```text
src/
  app/
    app-core/                  # Datos, rutas, i18n, servicios y tema
    layout/                    # Encabezado y pie de página
    modules/app/               # Inicio y páginas de error
    modules/components/        # Secciones y páginas de proyectos
    shared/                    # Módulo Angular compartido
  assets/                      # Traducciones, estilos, imágenes y config
  environments/                # Configuración de aplicación
scripts/                       # Configuración de build y comprobaciones
docs/                          # Documentación operativa y propuestas
supabase/migrations/           # Migración de experiencia publicada (develop)
```

El router Angular gestiona `/`, `/projects`, `/project/:id` y la página de error. La ruta histórica `/project` redirige a `/projects`; los IDs no publicados o desconocidos muestran el 404 de la aplicación en vez de detalles ficticios. Las entradas reales necesitan una decisión explícita `isPublished: true`; se omiten los enlaces de ejemplo, placeholders e inseguros.

## Calidad y compilación

Desde la raíz del repositorio en `develop`:

```sh
bun install --frozen-lockfile
bun run scripts/test-branch-policy.mjs
bun run scripts/test-proposal-metadata.mjs
bun run lint
bun run test --ci --runInBand
bun run build --configuration production
```

Las pruebas unitarias vigentes usan Jest, no Karma. La compilación genera `dist/portfolio-frontend/`; verificar que `index.html` existe y no está vacío. El CI ejecuta estas comprobaciones sin publicar el sitio.

## Ramas y publicación

```text
feature/<área>/<tema> → develop → main
        PR + CI         desarrollo   producción
```

Seguir la [política de ramas](docs/BRANCHING.md). Abrir un PR de feature hacia `develop`, revisar y validar su preview, y promover únicamente mediante un PR separado autorizado de `develop` a `main`. Netlify publica desde la rama y los contextos de PR configurados; GitHub Actions valida código pero no despliega.

[`netlify.toml`](netlify.toml) fija Node.js 22 y Bun 1.5.0, declara el comando de compilación y la carpeta de publicación y reescribe las rutas directas de SPA a `index.html`. No confundir el 404 de la aplicación (servido como HTTP 200 por el fallback SPA) con un recurso estático faltante. Verificar el SHA de despliegue en Netlify y las rutas después de publicar.

## Documentación y contribuciones

- [Política de ramas](docs/BRANCHING.md)
- [Operación y despliegue](docs/OPERACION_Y_DESPLIEGUE.md)
- [Propuestas técnicas](docs/proposals/README.md)
- [Instrucciones para agentes](AGENTS.md) y [proposal-workflow](.agents/skills/proposal-workflow/SKILL.md)

Las propuestas técnicas registran evaluaciones y decisiones, no necesariamente funcionalidades implementadas. Usar el flujo de propuestas y la política de ramas; no implementar, fusionar ni promover propuestas automáticamente. Los cambios deben conservar las pruebas pertinentes y mantener sincronizados los README en inglés y español.

Nota de licencia: `package.json` declara MIT, pero actualmente el repositorio no contiene un archivo `LICENSE` en la raíz. La decisión de licencia del repositorio no se ha finalizado en esta actualización documental.

## Créditos

[![Built with Gentle-AI](https://raw.githubusercontent.com/Gentleman-Programming/gentle-ai/main/docs/assets/brand/built-with-gentle-ai.png)](https://github.com/Gentleman-Programming/gentle-ai)

## Hola 👋, mi nombre es Deivis Herrera Julio

### Ingeniero de Sistemas y Desarrollador Full-Stack

[![YouTube Channel Subscribers](https://img.shields.io/youtube/channel/subscribers/UCZzzvfJZIiBEmmWqTpxi-bw?style=social)](https://youtube.com/@dherrerajdev?sub_confirmation=1)
[![Twitch Status](https://img.shields.io/twitch/status/deivisaherreraj?style=social)](https://twitch.com/deivisaherreraj)
[![Discord](https://img.shields.io/discord/1207900147326132254?style=social&label=Discord&logo=discord)](https://discord.gg/4pqbjXsrUX)
[![Twitter Follow](https://img.shields.io/twitter/follow/deivisaherreraj?style=social)](https://twitter.com/deivisaherreraj)
[![GitHub Followers](https://img.shields.io/github/followers/deivisaherreraj?style=social)](https://github.com/deivisaherreraj)
[![GitHub Stars](https://img.shields.io/github/stars/deivisaherreraj?style=social)](https://github.com/deivisaherreraj)

Ingeniero de sistemas con más de 11 años de experiencia en desarrollo de software, creación de aplicaciones web y soluciones Full-Stack, con enfoque en mantenibilidad y prácticas DevOps. [@dherrerajdev](https://youtube.com/@dherrerajdev).

### En mi perfil de GitHub tienes más información

[![GitHub](https://img.shields.io/badge/GitHub-DHerreraJDev-14a1f0?style=for-the-badge&logo=github&logoColor=white&labelColor=101010)](https://github.com/deivisaherreraj)
