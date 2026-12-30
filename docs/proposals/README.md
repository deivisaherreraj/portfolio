# Propuestas técnicas

Esta carpeta conserva propuestas evaluables y el historial de decisiones; no documenta por sí sola una funcionalidad implementada. Para el estado operativo real, consultar el código, la [política de ramas](../BRANCHING.md) y la [guía de operación](../OPERACION_Y_DESPLIEGUE.md).

## Convención

- Un documento por propuesta de este proyecto: `YYYY-MM-DD-tema.es.md` (fecha inicial y slug ASCII minúsculo). Los informes recurrentes actualizan la propuesta existente si evalúan el mismo cambio; no crear duplicados ni mezclar repositorios.
- Usar [TEMPLATE.es.md](TEMPLATE.es.md). Un ID único y estable identifica la propuesta incluso si cambia el título. Los campos YAML son metadatos de seguimiento, no instrucciones de ejecución.
- `kind`: `radar` (versión/novedad), `improvement` (mejora), `test` (pruebas), `architecture` (diseño o refactor).
- Fechas ISO `YYYY-MM-DD` (entre comillas en YAML), SHA exacto en `base_commit`, datos desconocidos como `null`. No incluir secretos, datos privados ni rutas locales sensibles en este repositorio público. Las fuentes deben ser verificables.

## Ciclo de vida

| Estado | Significado |
| --- | --- |
| `proposed` | Registrada, pendiente de evaluación. |
| `reviewed` | Un agente o revisor contrastó el documento con el código actual y registró conclusiones, fecha e identidad; leer no basta. |
| `accepted` | El propietario autorizó explícitamente la implementación de este alcance. |
| `in_progress` | Implementación autorizada iniciada. |
| `implemented` | Implementación terminada, con PR/commit y resultados de pruebas registrados; no implica integración ni promoción. |
| `verified` | Integrada en desarrollo, con pruebas de aceptación aprobadas y evidencia; no implica publicación en producción. |
| `deferred` | Aplazada con motivo escrito; puede volver a revisión. |
| `rejected` | Descartada con justificación. |
| `superseded` | Sustituida; enlazar la propuesta que la reemplaza. |

Actualizar `updated_at` y el historial al cambiar estado. Registrar `reviewed_by` y `reviewed_at` cuando haya evaluación; para `implemented` incluir `implementation_pr` o `implementation_commit` y la evidencia de pruebas en `verification`; para `verified` comprobar integración, SHA y aceptación. Si falla una aceptación, no marcar `verified`. Una publicación posterior se documenta por separado, con evidencia y autorización de promoción.

## Uso por agentes y Radar

1. Cuando exista una mejora viable, contrastar versiones, fuentes oficiales y código en `develop`; crear o actualizar la propuesta inicialmente como `proposed`.
2. Preparar un PR exclusivamente documental hacia `develop` desde una rama válida, por ejemplo `feature/docs/radar-2026-12-30`, sujeto a la política Git y revisión del propietario. No abrir PR vacío ni fusionar, implementar o promover automáticamente.
3. El agente CLI lee la propuesta, analiza las fuentes y el SHA actuales, registra una evaluación y, solo si efectivamente evaluó, actualiza a `reviewed`. La lectura o el PR documental no son aprobación.
4. Tras aprobación del propietario, implementar en una feature válida. Actualizar el mismo documento con los cambios, pruebas y enlaces al PR/commit. La documentación vigente también se actualiza si cambia el comportamiento.
5. Preservar las decisiones rechazadas, aplazadas o reemplazadas y el historial Git. No borrar evidencia para simular que no hubo propuestas.

## Índice

Aún no hay propuestas registradas en este repositorio. Añadir una fila con ID, título y enlace al archivo por cada propuesta; el estado oficial reside en su YAML, no en una copia en el índice.
