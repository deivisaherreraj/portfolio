# Política de ramas

## Propósito

El repositorio integra el trabajo en una rama de desarrollo estable y solo promueve a producción cambios revisados y comprobados. GitHub Actions valida el código y la política; Netlify publica de forma independiente. Consultar [Operación y despliegue](OPERACION_Y_DESPLIEGUE.md) para la publicación y el rollback del sitio.

## Modelo de ramas

```text
feature/<área>/<tema> → develop → main
```

| Rama | Función | Origen permitido del PR |
| --- | --- | --- |
| `main` | Producción (Netlify) | Solo `develop` de este mismo repositorio. |
| `develop` | Integración y pruebas de desarrollo | `feature/<área>/<tema>`. |
| `feature/<área>/<tema>` | Cambio autocontenido y temporal | Se crea desde el último `develop`. |

No hacer push directo, force push ni eliminar las ramas permanentes. No abrir PRs de una feature a `main` directamente. Las ramas de feature finalizadas pueden limpiarse tras verificar su integración y que ya no contienen trabajo necesario; no borrar ramas activas.

## Convención de nombres

Se requieren tres componentes separados por `/`, el prefijo `feature`, un área y un tema. Ambos slugs usan ASCII minúsculas o dígitos. El área admite guiones internos y el tema guiones o puntos internos (útiles para versiones). No se permiten separadores consecutivos, al comienzo o al final, caracteres acentuados, guiones bajos ni subniveles.

```regex
^feature/[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+([.-][a-z0-9]+)*$
```

| Válidos | Inválidos |
| --- | --- |
| `feature/ui/menu-movil` | `feature/menu` |
| `feature/ci/branch-governance` | `feature/UI/menu` |
| `feature/release/v1.2.0` | `feature/ui/menu/movil` |
| `feature/docs/radar-2026-12-30` | `feature/ui/menu--movil` |

Un fork puede aportar una feature con nombre válido hacia `develop`; esto no concede permisos de confianza o de preview. Una rama homónima de un fork nunca puede promover a `main`.

## Flujo de trabajo

Desde una copia actualizada:

```sh
git switch develop
git pull --ff-only origin develop
git switch -c feature/ui/menu-movil
# Implementar y probar el cambio; revisar diff y staging antes de confirmar.
git push -u origin feature/ui/menu-movil
```

1. Crear el PR de la feature a `develop` con propósito, archivos afectados, motivo técnico, pruebas realizadas, documentación y riesgos/rollback.
2. Esperar **Nombre de rama de integración** y **Lint, Jest y build**; revisar el diff y confirmar el resultado de pruebas o preview. Se recomienda *squash merge* para features.
3. Integrar solo tras la revisión y autorización correspondientes; comprobar la rama de desarrollo como describe la guía de operación.
4. Preparar un PR separado de `develop` a `main`. Revisar todos los cambios, no solo el último PR; esperar **Origen de promoción** y **Lint, Jest y build**. Requerir autorización de promoción y usar *merge commit* para conservar ancestros entre ramas permanentes.
5. Verificar el SHA publicado y las pruebas de humo de producción según la [guía de operación](OPERACION_Y_DESPLIEGUE.md#verificación-de-la-publicación).

No sincronizar ni reescribir forzadamente las ramas permanentes. Si divergen, revisar el historial y resolver los cambios por PR autorizado.

## Reglas y checks efectivos

| Ruleset | Rama | Requisitos |
| --- | --- | --- |
| [Portfolio · PR y CI](https://github.com/deivisaherreraj/portfolio/settings/rules/30121753) | `develop`, `main` | PR, **Lint, Jest y build** de GitHub Actions; bloquea borrado y force push. |
| [Portfolio · Nombre de rama de integración](https://github.com/deivisaherreraj/portfolio/settings/rules/30137757) | `develop` | **Nombre de rama de integración** de GitHub Actions. |
| [Portfolio · Origen de promoción](https://github.com/deivisaherreraj/portfolio/settings/rules/30123259) | `main` | **Origen de promoción** de GitHub Actions. |

No confundir un workflow configurado con una regla activa: comprobar los rulesets y los checks requeridos en cada PR. Los tres checks conservan sus nombres actuales y el CI ordinario mantiene sus permisos y comandos.

### Implementación técnica

El archivo `.github/workflows/branch-policy.yml` consulta únicamente metadatos de `pull_request_target` (opened, reopened, synchronize, edited). El nombre del único job depende de la rama destino para que GitHub no reporte éxito de un job omitido en lugar del check que corresponde. Se ejecuta con `permissions: {}`, sin checkout, código del PR, secretos, comentarios ni cierre automático. El rechazo devuelve un estado fallido, que el ruleset exige resolver. El workflow de calidad `.github/workflows/ci-portfolio.yml` usa `pull_request` y `push` para verificar ambas ramas, y no despliega.

### Transición del workflow

La ruta histórica `.github/workflows/origen-promocion.yml` está en `main` desde el [PR #5](https://github.com/deivisaherreraj/portfolio/pull/5), con una [excepción de Actions para esa ruta](https://github.com/deivisaherreraj/portfolio/settings/actions/rules/37431) y ese evento. GitHub usa la definición de `pull_request_target` de la rama predeterminada del repositorio base, no la recién propuesta en `develop`.

El renombrado no cambia los nombres de los checks ni su lógica; **no activa por sí solo la ruta nueva en Actions**. Proceso separado de promoción:

1. Integrar el renombrado en `develop` solo tras revisar el PR, el CI y las pruebas de contrato; el workflow antiguo de `main` sigue siendo el guard activo.
2. Antes de autorizar una futura promoción a `main`, inspeccionar la política de Actions y añadir una excepción limitada a `.github/workflows/branch-policy.yml` para `pull_request_target` si es necesaria. Mantener la excepción antigua hasta finalizar la transición; no habilitar el evento globalmente. No modificar los rulesets ni omitir checks.
3. Autorizar la promoción separada únicamente si el diff completo y los checks actuales son válidos.
4. Una vez que la ruta nueva esté en `main`, comprobar que se ejecuta el nombre exacto del check y que ambas ramas mantienen reglas efectivas. Validar casos positivos y negativos según la sección siguiente; ningún PR de prueba se fusiona. Retirar la excepción antigua solo con autorización, después de validar que ya no se necesita.
5. Si no aparece el nuevo check o falla sin causa, detener la integración/promoción y comprobar ruta, filtros de eventos y permiso específico. Conservar toda protección existente. No desactivar una regla ni saltarse el CI; acordar primero la recuperación y documentar la incidencia.

La transición del permiso de Actions y la promoción a `main` quedan pendientes de autorización independiente de la preparación de este cambio.

## Validación de la política

En la raíz, con Bun 1.5.0 y shell POSIX:

```sh
bun run scripts/test-branch-policy.mjs
```

La prueba ejecuta los pasos de shell del propio YAML, no una implementación paralela. Comprueba 25 casos de nombres válidos e inválidos, selección por base y origen de promoción desde el mismo repositorio/frente a forks. También corre en el CI habitual.

Tras activar una nueva versión del workflow en la rama predeterminada, verificar sin fusionar PRs de prueba:

| Destino | Origen | Resultado de política esperado |
| --- | --- | --- |
| `develop` | `feature/ui/menu-movil` | Nombre de rama de integración: success |
| `develop` | `feature/UI/menu-movil` | Nombre de rama de integración: failure y merge bloqueado |
| `main` | Feature del mismo repo | Origen de promoción: failure y merge bloqueado |
| `main` | `develop` del mismo repo | Origen de promoción: success |
| `main` | `develop` de un fork (prueba de contrato si no hay fork) | Origen de promoción: failure |

Comprobar el origen GitHub Actions, el estado requerido y que el CI de calidad permanece intacto. El resultado de la política no garantiza calidad, despliegue ni aprobación.

## Recuperación e historial

- Nombre inválido: crear una rama válida desde el commit correcto, abrir un PR nuevo hacia `develop`, enlazar el PR original antes de cerrarlo y preservar el historial. No usar force push.
- Promoción inválida: primero integrar la feature en `develop`, luego preparar el PR de promoción desde esa rama.
- Check ausente: revisar la rama predeterminada, la excepción precisa de Actions, los filtros y los rulesets. Si una incidencia requiere desactivar temporalmente un requisito de integración/origen, hacerlo solo con autorización explícita, preservar la protección base de PR y CI, restaurarlo y repetir los casos positivo/negativo antes de seguir.
- Evidencia histórica: [PR #6](https://github.com/deivisaherreraj/portfolio/pull/6) rechazó la promoción directa; [PR #7](https://github.com/deivisaherreraj/portfolio/pull/7) validó el origen correcto. [PR #12](https://github.com/deivisaherreraj/portfolio/pull/12) incorporó la validación de nombres a `main`; [PR #13](https://github.com/deivisaherreraj/portfolio/pull/13) rechazó el nombre inválido y [PR #14](https://github.com/deivisaherreraj/portfolio/pull/14) aceptó el válido. Los PR de prueba se cerraron sin fusionar.

Referencias: [Rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets), [seguridad de pull_request_target](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target), [checks requeridos](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks).
