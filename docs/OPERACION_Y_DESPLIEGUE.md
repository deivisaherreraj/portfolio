# Operación y despliegue del Portfolio

## Decisión

GitHub Actions valida el proyecto Angular y Netlify es la única ruta de publicación. El CI no usa credenciales de Netlify ni publica archivos: una comprobación aprobada significa que el código pasó lint, pruebas y compilación, no que el sitio ya esté publicado.

| Rama o entorno | Propósito | Resultado esperado |
| --- | --- | --- |
| `feature/<área>/<tema>` | Trabajar un cambio autocontenido desde `develop` | PR hacia `develop`; Deploy Preview; los de contribuciones no confiables requieren aprobación. |
| `develop` | Integrar y validar cambios | Nombre de rama y CI obligatorios en el PR y *branch deploy* de desarrollo separado. |
| `main` | Código aprobado para producción | Promociones desde `develop`; Netlify publica automáticamente los despliegues de `main`. |

El flujo Git, los nombres de rama, los checks requeridos y la recuperación de la política se definen en [Política de ramas](BRANCHING.md). Para registrar una mejora aún no implementada, consultar [Propuestas técnicas](proposals/README.md).

## Cambios en el repositorio

| Archivo | Decisión |
| --- | --- |
| `.github/workflows/ci-portfolio.yml` | Ejecutar calidad, la matriz de política y las comprobaciones de propuestas en PR y push a ambas ramas. Las acciones externas se fijan a commits y el token solo puede leer el contenido. |
| `.github/workflows/branch-policy.yml` | Validación de origen y nombre; consultar la [transición del workflow](BRANCHING.md#transición-del-workflow) antes de promoverlo. |
| `scripts/test-branch-policy.mjs` | Probar el shell exacto de ambos validadores y su separación por rama base. |
| `scripts/test-proposal-metadata.mjs` | Validar el contrato de metadatos, el índice y el empaquetado de `proposal-workflow`, sin modificar propuestas. |
| `scripts/write-public-config.mjs` | Escribir `assets/config/public-config.json` desde `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY` después de cada build (`postbuild`). Rechaza claves secret o service_role. |
| `netlify.toml` | Versionar comando y carpeta de publicación, instalar desde `bun.lock` sin modificarlo y alinear runtimes con CI, y reescribir las rutas de la SPA a `index.html`. No configura el enlace Git, dominios ni secretos. |
| `docs/BRANCHING.md` | Fuente de verdad para el flujo Git y la política de ramas. |
| `docs/OPERACION_Y_DESPLIEGUE.md` | Documentar Netlify, verificación de la publicación y recuperación. |
| `README.md` | Enlazar esta guía y alinear los ejemplos con Bun y Jest. |

Se conservan `package.json`, `bun.lock`, `angular.json`, rutas, configuración de Jest y código de la aplicación. Angular 16.2 es una versión fuera de soporte; la actualización de Angular y la alineación de runtimes deben tratarse en un cambio separado. No interpretar el resultado de CI como compatibilidad respaldada por el proveedor.

## Comprobaciones reproducibles

Desde la raíz del repositorio, usar Node.js 22 y Bun 1.5.0 como en CI:

```sh
bun install --frozen-lockfile
bun run scripts/test-proposal-metadata.mjs
bun run lint
bun run test --ci --runInBand
bun run build --configuration production
test -s dist/portfolio-frontend/index.html
```

La última comprobación es para shells POSIX; en Windows, confirmar que el archivo existe y no está vacío. El build de producción usa `angular.json` como fuente de la ubicación de los artefactos.

## Netlify

Proyecto: [`dherreraj-portfolio`](https://app.netlify.com/projects/dherreraj-portfolio/overview), conectado al repositorio `deivisaherreraj/portfolio`. El [sitio de producción](https://dherreraj-portfolio.netlify.app/) usa la URL estándar, sin dominio propio. El [primer deploy](https://app.netlify.com/projects/dherreraj-portfolio/deploys/6b292bd27087d91447000a97) publicó el commit `842e242` de `main` (PR #2), con CI en verde y portada servida por HTTPS.

Verificar en este proyecto, sin crear un duplicado:

1. **Repositorio:** `deivisaherreraj/portfolio`. La base del build es la raíz del repositorio.
2. **Producción:** rama `main`. `develop` es la única rama adicional seleccionada para *branch deploys*. Los Deploy Previews se generan en URLs separadas y los no confiables requieren aprobación. El [primer deploy de `develop`](https://app.netlify.com/projects/dherreraj-portfolio/deploys/6b292d059045b87c8b77fb6f) completó en `b92f8bd`; validar cada nuevo SHA en **Deploys**. La [URL de desarrollo](https://develop--dherreraj-portfolio.netlify.app/) está separada del sitio público de producción. Revisar los contextos antes de habilitar variables: no copiar secretos de producción a previews.
3. **Build:** `netlify.toml` define `bun install --frozen-lockfile && bun run build --configuration production`. **Publish directory:** `dist/portfolio-frontend`. Confirmar el comando, Node.js y Bun en el log del primer build administrado. No sobrescribir el archivo con un comando distinto en el panel sin comprobar su efecto.
4. **Dependencias:** `bun.lock` es la fuente de verdad. El comando explícito revalida el lockfile aun si la imagen de Netlify realiza una instalación previa. Revisar los logs de esa fase en una preview: si la detección del gestor resulta incompatible y el build no llega al comando, resolverlo en `develop` antes de publicar. No crear un segundo lockfile por accidente.
5. **Rutas de SPA:** `netlify.toml` reescribe `/*` a `/index.html` con estado `200`, sin `force`, para que un enlace directo o una recarga de una ruta Angular (por ejemplo `/projects` o `/project/1`) no devuelva el 404 de Netlify. Como no fuerza la regla, los archivos que existen se sirven tal cual. Las rutas desconocidas o los IDs de proyectos no publicados (incluido el anterior ID de ejemplo `/project/1`) muestran la página 404 de la app con estado HTTP `200`. Probar enlaces directos y recarga de rutas Angular después de cada cambio de rutas. No usar esa regla para esconder archivos estáticos ausentes.

La configuración no prueba que se haya publicado el último commit: la fuente de verdad es la ficha en **Deploys**, con su contexto, rama, SHA y estado.

### Variables de entorno

El contenido de Supabase (experiencia y enlaces sociales) necesita dos variables en **Project configuration > Environment variables**:

| Variable | Valor | Contextos |
| --- | --- | --- |
| `SUPABASE_URL` | `https://<ref>.supabase.co` | Production, Deploy Previews, Branch deploys |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key (`sb_publishable_…`) | Production, Deploy Previews, Branch deploys |

- El script las lee durante el build. Si el plan permite elegir *scopes* (Pro o Enterprise), alcanza con **Builds**. En los demás planes, las variables quedan en todos los scopes por defecto.
- **No** marcar *Contains secret values*. La publishable key llega al navegador por diseño, y el *secret scanning* de Netlify la encontraría en `public-config.json` y haría fallar el deploy.
- Nunca cargar la secret ni la service_role: el build falla a propósito si recibe una.
- Sin las variables el build no falla. La experiencia muestra un estado de indisponibilidad y los enlaces sociales se ocultan. Si la consulta funciona pero no hay filas publicadas, se muestra un estado vacío; nunca se sustituyen por empresas de ejemplo. Publicar únicamente proyectos cuya información real haya sido aprobada (`isPublished: true`) y mantener oculto el CV hasta tener un recurso autorizado.

Para verificar después de un deploy, abrir `/assets/config/public-config.json` en el sitio: debe tener la URL y la clave. En la portada, la consola del navegador no debe mostrar errores y las solicitudes a `supabase.co` deben responder `200`.

## Verificación de la publicación

Seguir el [flujo de integración y promoción](BRANCHING.md#flujo-de-trabajo), con estas comprobaciones propias de Netlify:

1. Si existe Deploy Preview, comprobar portada, navegación móvil y la parte que cambió.
2. Tras integrar en `develop`, validar en su contexto de prueba; cotejar su SHA con el commit integrado.
3. Solo tras una promoción autorizada, confirmar que el despliegue de producción utiliza el SHA fusionado y figura como **Published**, no solo que terminó el build. Comprobar portada, una ruta directa, recursos estáticos y consola del navegador. Registrar el SHA y el enlace al deploy.

## Recuperación

Si el sitio público falla, identificar el último despliegue sano del mismo sitio y usar **Publish deploy** en ese despliegue, cuando esté disponible y autorizado. Verificar la versión restaurada y las pruebas de humo. Si la publicación automática sigue activa, el siguiente deploy de Git puede sobrescribir la reversión: coordinar cualquier bloqueo temporal de publicación y revertir el cambio por PR, sin *force push*. Si solo falla CI o una preview, no tocar el deploy sano de producción.

Referencias: [Deploys y ramas](https://docs.netlify.com/deploy/deploy-overview/), [dependencias del build](https://docs.netlify.com/build/configure-builds/manage-dependencies/) y [recuperación de despliegues](https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/).
