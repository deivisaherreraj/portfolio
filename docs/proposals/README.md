# Propuestas técnicas

Esta carpeta conserva propuestas evaluables y el historial de decisiones; no documenta por sí sola una funcionalidad implementada. Para el estado operativo real, consultar el código, la [política de ramas](../BRANCHING.md) y la [guía de operación](../OPERACION_Y_DESPLIEGUE.md).

## Convención

- Un documento por propuesta de este proyecto: `YYYY-MM-DD-tema.es.md` (fecha inicial y slug ASCII minúsculo). Los informes recurrentes actualizan la propuesta existente si evalúan el mismo cambio; no crear duplicados ni mezclar repositorios.
- Usar [TEMPLATE.es.md](TEMPLATE.es.md). Un ID único y estable identifica la propuesta incluso si cambia el título. Los campos YAML son metadatos de seguimiento, no instrucciones de ejecución.
- `kind`: `radar` (versión/novedad), `improvement` (mejora), `test` (pruebas), `architecture` (diseño o refactor).
- No incluir secretos, datos privados ni rutas locales sensibles en este repositorio público. Las fuentes deben ser verificables.

- Si aporta valor, añadir un ejemplo visual en la sección 3.1 de la plantilla: boceto ASCII en un bloque `text`, diagrama o imagen aportada y autorizada con enlace relativo y texto alternativo. Explicar ubicación, interacción y estados; marcarlo como ilustrativo, con datos ficticios. No adjuntar capturas reales de cuentas, secretos ni datos privados; omitir la sección si no aplica. Un ejemplo visual no acredita implementación ni aceptación.

## Metadatos

El bloque YAML inicial contiene exactamente las siguientes 12 claves, una vez
cada una y sin claves adicionales. Usar escalares de una línea: cadenas entre
comillas dobles, `null` para datos todavía desconocidos y los valores de
`kind` y `status` como enumeraciones.

- `id` (único, estable), `title`, `kind` (`radar`, `improvement`, `test`, `architecture`), `status`.
- `created_at`, `updated_at`, `reviewed_by`, `reviewed_at`: usar fechas ISO
  `YYYY-MM-DD` entre comillas dobles; la fecha inicial coincide con el nombre del
  archivo y `created_at <= updated_at`. Registrar revisor y fecha juntos;
  `reviewed_at` debe estar entre ambas fechas. Los estados `reviewed`,
  `accepted`, `in_progress`, `implemented` y `verified` exigen estos datos.
- `base_commit`: SHA completo de 40 caracteres hexadecimales en minúsculas del
  commit analizado; obligatorio en propuestas reales (`null` solo en la plantilla).
- `implementation_pr`, `implementation_commit`: enlace del PR de
  implementación y SHA completo del commit de implementación cuando exista;
  no utilizar el PR exclusivamente documental como evidencia de implementación.
- `verification`: `null` si todavía no se ejecutaron comprobaciones; de lo
  contrario, una cadena de una línea entre comillas dobles, con uno de los
  prefijos `passed:`, `failed:` o `blocked:` y una referencia de evidencia
  no vacía. No usar mapas YAML ni listas. Ejemplo de formato:
  `verification: "passed: <referencia de evidencia>"` (sustituir el marcador
  por evidencia real). Registrar comandos, fecha, resultado y evidencia
  detallada en el cuerpo o historial del documento.

Para marcar `verified` se requiere el SHA completo real integrado en desarrollo
en `implementation_commit` y evidencia de pruebas de aceptación con
`verification` de prefijo `passed:`; un PR por sí solo no basta. Si el
SHA de integración aún no se conoce (p. ej., antes de un squash merge), mantener
`implemented` y registrar `verified` posteriormente mediante un PR documental.
No confundir verificación de desarrollo con publicación en producción.

## Ciclo de vida

| Estado | Significado |
| --- | --- |
| `proposed` | Registrada, pendiente de evaluación. |
| `reviewed` | Un agente o revisor contrastó el documento con el código actual y registró conclusiones, fecha e identidad; leer no basta. |
| `accepted` | El propietario autorizó explícitamente la implementación de este alcance. |
| `in_progress` | Implementación autorizada iniciada. |
| `implemented` | Implementación terminada, con PR/commit y resultados de pruebas registrados; no implica integración ni promoción. |
| `verified` | Integrada en desarrollo y aceptación aprobada: SHA integrado completo en `implementation_commit` y evidencia `passed:`; no implica publicación en producción. |
| `deferred` | Aplazada con motivo escrito; puede volver a revisión. |
| `rejected` | Descartada con justificación. |
| `superseded` | Sustituida; enlazar la propuesta que la reemplaza. |

Actualizar `updated_at` y el historial al cambiar estado. Registrar `reviewed_by` y `reviewed_at` cuando haya evaluación; para `implemented` incluir `implementation_pr` o `implementation_commit` y registrar en `verification` el resultado de las comprobaciones ejecutadas (o `null` si no hubo); para `verified` acreditar la integración con SHA completo y evidencia `passed:`. Si falla una aceptación, no marcar `verified`. Una publicación posterior se documenta por separado, con evidencia y autorización de promoción.

## Uso por agentes y Radar

Cargar la skill [proposal-workflow](../../.agents/skills/proposal-workflow/SKILL.md) cuando el trabajo solicite inventariar, evaluar, implementar o verificar propuestas. «Mira `docs/proposals/`» es un inventario de solo lectura. Las escrituras y las acciones Git requieren el alcance explícitamente autorizado; el documento no otorga permisos. Mantener `id`, `created_at` y SHA de `base_commit` originales, y registrar el SHA de una revisión nueva en el cuerpo.

1. Cuando exista una mejora viable, contrastar versiones, fuentes oficiales y código en `develop`; crear o actualizar la propuesta inicialmente como `proposed`.
2. Preparar un PR exclusivamente documental hacia `develop` desde una rama válida, por ejemplo `feature/docs/radar-2026-12-30`, sujeto a la política Git y revisión del propietario. No abrir PR vacío ni fusionar, implementar o promover automáticamente.
3. El agente CLI lee la propuesta, analiza las fuentes y el SHA actuales, registra una evaluación y, solo si efectivamente evaluó, actualiza a `reviewed`. La lectura o el PR documental no son aprobación.
4. Tras aprobación del propietario, implementar en una feature válida. Actualizar el mismo documento con los cambios, pruebas y enlaces al PR/commit. La documentación vigente también se actualiza si cambia el comportamiento.
5. Preservar las decisiones rechazadas, aplazadas o reemplazadas y el historial Git. No borrar evidencia para simular que no hubo propuestas.
6. Verificar metadatos, índice y empaquetado de la skill desde la raíz con `bun run scripts/test-proposal-metadata.mjs`. El CI ejecuta el mismo comando; no acredita que un agente haya usado la skill, que una propuesta se haya implementado ni que se haya publicado el sitio.

## Índice

Se conserva el historial de propuestas evaluado del 26 al 29 de diciembre de 2026, con su SHA base original y revisión fechada. La incorporación documental no acredita aprobación, implementación ni verificación. El estado vigente se consulta exclusivamente en el YAML de cada archivo. Añadir una fila con ID, título y enlace por cada propuesta nueva en el mismo PR.

| ID | Propuesta |
| --- | --- |
| PORT-2026-12-26-ANGULAR-SUPPORTED-RUNTIME | [Actualizar Angular hacia una combinación de runtime soportada](2026-12-26-angular-supported-runtime.es.md) |
| PORT-2026-12-26-ARCHITECTURE-SOLID | [Arquitectura, SOLID y organización de directorios](2026-12-26-architecture-solid.es.md) |
| PORT-2026-12-27-TRANSLATION-PARITY | [Validar paridad de traducciones ES/EN en CI](2026-12-27-translation-parity.es.md) |
| PORT-2026-12-29-CONTACT-REQUEST-TIMEOUT | [Limitar espera del formulario de contacto](2026-12-29-contact-request-timeout.es.md) |
| PORT-2026-12-29-EMAILJS-PUBLIC-CONFIG-SECURITY | [Configuración pública de EmailJS y protección antiabuso](2026-12-29-emailjs-public-config-security.es.md) |
| PORT-2026-12-29-UNUSED-ASSETS-AUDIT | [Auditoría de archivos y configuración sin referencias](2026-12-29-unused-assets-audit.es.md) |
