# Portfolio

Portafolio web de Deivis Herrera, desarrollado con Angular 16.2.

## Desarrollo local

```sh
bun install --frozen-lockfile
bun run start
```

La aplicación local se sirve en `http://localhost:4200/`. Para reproducir los checks de GitHub, usar las versiones indicadas en [Operación y despliegue](docs/OPERACION_Y_DESPLIEGUE.md).

```sh
bun run scripts/test-proposal-metadata.mjs
bun run lint
bun run test --ci --runInBand
bun run build --configuration production
```

El build genera el sitio en `dist/portfolio-frontend`. Las pruebas unitarias vigentes usan Jest, no Karma.

## Ramas y publicación

`feature/<área>/<tema> → develop → main`. Consultar la [política de ramas](docs/BRANCHING.md) para crear ramas, integrar PRs y promover cambios. Para configurar Netlify, comprobar el SHA publicado o recuperar un despliegue, consultar la [guía de operación y despliegue](docs/OPERACION_Y_DESPLIEGUE.md).

Las [propuestas técnicas](docs/proposals/README.md) registran mejoras, informes de Radar, pruebas y decisiones aún no implementadas. No sustituyen la documentación operativa. Para inventariar, evaluar, implementar o verificar propuestas con un agente CLI, seguir [AGENTS.md](AGENTS.md) y la skill local [proposal-workflow](.agents/skills/proposal-workflow/SKILL.md).

## Formulario de contacto (EmailJS)

El formulario de contacto envía los mensajes con la API REST de [EmailJS](https://www.emailjs.com). Los archivos de entorno traen identificadores de prueba (`service_mock`, `template_mock`, `mock_public_key`); EmailJS los rechaza, así que el formulario muestra su mensaje de error hasta configurar los reales.

1. En el panel de EmailJS, crear un servicio de correo y una plantilla.
2. En la plantilla, usar las variables `{{from_name}}`, `{{reply_to}}`, `{{subject}}` y `{{message}}`.
3. Configurar el service ID, el template ID y la public key en `src/environments/environment.ts` y `src/environments/environment.prod.ts`, dentro de `emailJs`.
4. En la configuración de seguridad de la cuenta de EmailJS, restringir las solicitudes al dominio del sitio.

Estos identificadores son públicos por diseño porque viajan al navegador. La restricción de dominio y los límites de EmailJS son los que protegen la cuenta.

## Contenido desde Supabase

La experiencia profesional y los enlaces sociales se leen del proyecto de Supabase compartido con Link in Bio, a través de la Data API (PostgREST) y sin dependencias nuevas.

- **Experiencia:** tabla `public.experience`, filtrada por el sitio `portfolio` y `is_published = true`, ordenada por `order_index`. Guarda los textos en español e inglés (`role_es`/`role_en`, `period_es`/`period_en`, `description_es`/`description_en`). La migración está en `supabase/migrations/`.
- **Enlaces sociales:** campo `profile.primary_socials`; se muestran los activos, ordenados por `priority`. Solo se aceptan URLs `https:`, `http:` y `mailto:`.

### Configuración

La URL y la clave **no se guardan en el repositorio**. Salen de dos variables de entorno:

| Variable | Valor |
| --- | --- |
| `SUPABASE_URL` | URL del proyecto, por ejemplo `https://<ref>.supabase.co`. |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key (`sb_publishable_…`). Nunca la secret ni la service_role. |

`scripts/write-public-config.mjs` las escribe en `assets/config/public-config.json` y la app lee ese archivo al iniciar.

- **Netlify:** el script corre solo después de `bun run build` (`postbuild`). Las variables se cargan en el proyecto de Netlify; ver la [guía de operación](docs/OPERACION_Y_DESPLIEGUE.md#variables-de-entorno).
- **Local:** crear un `.env` en la raíz con las dos variables. `bun run start` genera `src/assets/config/public-config.json` antes de levantar el servidor. El `.env` y el JSON generado están en `.gitignore`.

El script falla si recibe una clave secret o service_role, para que no llegue al navegador. La publishable key es pública por diseño: Row Level Security decide qué puede leer.

Si faltan las variables, falla Supabase o no hay filas publicadas, la experiencia muestra las entradas de ejemplo de `src/app/app-core/data/education.ts` y el bloque de enlaces sociales no se muestra.
