# Operación y despliegue del Portfolio

## Decisión

GitHub Actions valida el proyecto Angular y Netlify es la única ruta de publicación. El CI no usa credenciales de Netlify ni publica archivos: una comprobación aprobada significa que el código pasó lint, pruebas y compilación, no que el sitio ya esté publicado.

| Rama o entorno | Propósito | Resultado esperado |
| --- | --- | --- |
| `feature/<área>/<tema>` | Trabajar un cambio autocontenido desde `develop` | PR hacia `develop`; Deploy Preview; los de contribuciones no confiables requieren aprobación. |
| `develop` | Integrar y validar cambios | Nombre de rama y CI obligatorios en el PR y *branch deploy* de desarrollo separado. |
| `main` | Código aprobado para producción | Promociones desde `develop`; Netlify publica automáticamente los despliegues de `main`. |

El [ruleset Portfolio · PR y CI](https://github.com/deivisaherreraj/portfolio/settings/rules/30121753) protege `develop` y `main`: exige PR y **Lint, Jest y build** desde GitHub Actions; impide borrado y *force push*. El [ruleset de origen](https://github.com/deivisaherreraj/portfolio/settings/rules/30123259), separado del CI, exige **Origen de promoción** solo en `main`. Acepta `develop` del mismo repositorio y rechaza un PR directo desde una feature o una rama homónima de un fork.

El [PR #5](https://github.com/deivisaherreraj/portfolio/pull/5) incorporó `.github/workflows/origen-promocion.yml` a `main`. La [política de Actions](https://github.com/deivisaherreraj/portfolio/settings/actions/rules/37431) permite `pull_request_target` solo en ese archivo; GitHub carga el workflow desde la rama predeterminada del repositorio base (`main`); el workflow consulta solo metadatos del evento y distingue la rama de destino, usa `permissions: {}` y no descarga ni ejecuta código del PR, ni usa secretos. No ampliar esa excepción. Evidencia: [PR directo rechazado](https://github.com/deivisaherreraj/portfolio/pull/6) y [PR válido desde develop](https://github.com/deivisaherreraj/portfolio/pull/7).

Si no aparece el check en un PR válido, comprobar la rama base, el workflow y la política anterior; no saltarse el CI. Si se requiere desactivar temporalmente el control de origen por una incidencia, hacerlo solo con autorización y sin desactivar la protección base. Repetir ambos casos antes de restaurarlo.

## Nombres de rama de integración

El flujo es `feature/<área>/<tema> → develop → main`. Usar exactamente tres componentes separados por `/`: el prefijo `feature`, un área y un tema. El área y el tema solo llevan letras ASCII minúsculas o dígitos; pueden incluir guiones internos y el tema admite también puntos internos, por ejemplo para versiones. No usar separadores consecutivos, al principio o al final. Ejemplos válidos: `feature/ui/menu-movil`, `feature/ci/politica-de-ramas` y `feature/release/v1.2.0`. No se aceptan `feature/menu`, `feature/UI/menu` ni `feature/ui/menu/movil`.

- **Integración a `develop`:** el check **Nombre de rama de integración** valida el nombre y es obligatorio por el [ruleset activo de integración](https://github.com/deivisaherreraj/portfolio/settings/rules/30137757), exclusivo de `develop` y publicado por GitHub Actions. Una rama bien nombrada de un fork es admisible; el CI y la aprobación de previews no confiables conservan su configuración.
- **Promoción a `main`:** el check **Origen de promoción** mantiene su nombre y permite únicamente `develop` del mismo repositorio.
- Se usa el mismo workflow de metadatos ya autorizado. El nombre del único job depende de la base del PR, para no publicar como aprobado un check omitido que pertenece a la otra rama. No se agrega checkout, acceso a secretos, comentarios ni cierre automático de PRs.

**Si el nombre falla:** crear una rama válida desde el mismo commit (por ejemplo, `git switch -c feature/ui/menu-movil` y `git push -u origin feature/ui/menu-movil`), abrir un PR nuevo a `develop` y enlazar el anterior antes de cerrarlo, para preservar la conversación. Si falla la promoción a `main`, abrirla desde `develop` una vez integrado el cambio.

### Operación y recuperación del requisito

El [PR #12](https://github.com/deivisaherreraj/portfolio/pull/12) incorporó la validación a `main`. Antes de exigirla se comprobó que GitHub Actions aprobó el [PR #14](https://github.com/deivisaherreraj/portfolio/pull/14) con nombre válido y rechazó el [PR #13](https://github.com/deivisaherreraj/portfolio/pull/13) con nombre inválido. Ambos fueron cerrados sin fusionar. El requisito nuevo no se aplica a `main`; allí siguen vigentes el CI y **Origen de promoción**.

- Para cambios al validador, ejecutar `bun run scripts/test-branch-policy.mjs` desde la raíz. Prueba los pasos reales de shell, la selección por base y las ramas homónimas de forks. El CI habitual repite la prueba; no sustituye los casos positivo y negativo en GitHub. Como `pull_request_target` usa la versión del workflow en la rama predeterminada, un cambio solo presente en `develop` aún no se ejecuta con ese evento.
- Si falta el check en un PR válido, revisar la rama de destino, la versión del workflow en `main`, sus filtros de evento y la autorización del archivo en Actions. Consultar **Checks** en el PR y confirmar que el resultado exacto de GitHub Actions aparece como requerido. No ampliar permisos ni omitir la revisión.
- Si hay una incidencia que impide integrar, documentarla. Con autorización, desactivar temporalmente **solo** el ruleset de nombre de integración; no cambiar el CI, la aprobación de previews ni el requisito de origen de `main`. Verificar otra vez los casos válido e inválido, sin fusionar los PR de prueba, y confirmar el bloqueo del inválido al restablecer el requisito.

## Cambios en el repositorio

| Archivo | Decisión |
| --- | --- |
| `.github/workflows/ci-portfolio.yml` | Ejecutar calidad y la matriz de política en PR y push a ambas ramas. Las acciones externas se fijan a commits y el token solo puede leer el contenido. |
| `.github/workflows/origen-promocion.yml` | Incorporar la validación de nombre para `develop` sin alterar el criterio de promoción a `main`. |
| `scripts/test-branch-policy.mjs` | Probar el shell exacto de ambos validadores y su separación por rama base. |
| `scripts/write-public-config.mjs` | Escribir `assets/config/public-config.json` desde `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY` después de cada build (`postbuild`). Rechaza claves secret o service_role. |
| `netlify.toml` | Versionar comando y carpeta de publicación, instalar desde `bun.lock` sin modificarlo y alinear runtimes con CI, y reescribir las rutas de la SPA a `index.html`. No configura el enlace Git, dominios ni secretos. |
| `docs/OPERACION_Y_DESPLIEGUE.md` | Documentar ramas, Netlify, verificación de la publicación y recuperación. |
| `README.md` | Enlazar esta guía y alinear los ejemplos con Bun y Jest. |

Se conservan `package.json`, `bun.lock`, `angular.json`, rutas, configuración de Jest y código de la aplicación. Angular 16.2 es una versión fuera de soporte; la actualización de Angular y la alineación de runtimes deben tratarse en un cambio separado. No interpretar el resultado de CI como compatibilidad respaldada por el proveedor.

## Comprobaciones reproducibles

Desde la raíz del repositorio, usar Node.js 22 y Bun 1.5.0 como en CI:

```sh
bun install --frozen-lockfile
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
5. **Rutas de SPA:** `netlify.toml` reescribe `/*` a `/index.html` con estado `200`, sin `force`, para que un enlace directo o una recarga de una ruta Angular (por ejemplo `/projects` o `/project/1`) no devuelva el 404 de Netlify. Como no fuerza la regla, los archivos que existen se sirven tal cual. Las rutas desconocidas muestran la página 404 de la app con estado HTTP `200`. Probar enlaces directos y recarga de rutas Angular después de cada cambio de rutas. No usar esa regla para esconder archivos estáticos ausentes.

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
- Sin las variables el build no falla. El sitio se publica con el contenido de ejemplo y sin enlaces sociales.

Para verificar después de un deploy, abrir `/assets/config/public-config.json` en el sitio: debe tener la URL y la clave. En la portada, la consola del navegador no debe mostrar errores y las solicitudes a `supabase.co` deben responder `200`.

## Procedimiento de promoción

1. Crear la feature desde `develop`. El PR debe indicar motivo, archivos afectados y prueba realizada.
2. Esperar **Nombre de rama de integración** y **Lint, Jest y build**. Si existe Deploy Preview, comprobar portada, navegación móvil y la parte que cambió.
3. Fusionar a `develop` y validar la integración en su contexto de prueba si está disponible.
4. Abrir un PR de `develop` a `main`; revisar el diff completo y esperar **Lint, Jest y build** y **Origen de promoción**. Usar *merge commit* entre ramas permanentes para conservar ancestros y facilitar las promociones siguientes.
5. Confirmar en Netlify que el despliegue de producción usa el SHA fusionado y que está **Published**, no solo que terminó el build. Comprobar portada, una ruta directa, recursos estáticos y consola del navegador. Registrar el SHA y el enlace al deploy.

## Recuperación

Si el sitio público falla, identificar el último despliegue sano del mismo sitio y usar **Publish deploy** en ese despliegue, cuando esté disponible y autorizado. Verificar la versión restaurada y las pruebas de humo. Si la publicación automática sigue activa, el siguiente deploy de Git puede sobrescribir la reversión: coordinar cualquier bloqueo temporal de publicación y revertir el cambio por PR, sin *force push*. Si solo falla CI o una preview, no tocar el deploy sano de producción.

Referencias: [Deploys y ramas](https://docs.netlify.com/deploy/deploy-overview/), [dependencias del build](https://docs.netlify.com/build/configure-builds/manage-dependencies/) y [recuperación de despliegues](https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/).
