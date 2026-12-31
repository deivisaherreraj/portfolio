---
id: null
title: null
kind: improvement
status: proposed
created_at: null
updated_at: null
reviewed_by: null
reviewed_at: null
base_commit: null
implementation_pr: null
implementation_commit: null
verification: null
---

# Título de la propuesta

> Plantilla: completar ID, título, fechas ISO entre comillas dobles, SHA base completo de 40 hexadecimales en minúsculas y campos aplicables antes de abrir el PR documental. No registrar aprobaciones o resultados sin evidencia. Registrar `reviewed_at` entre `created_at` y `updated_at`; el revisor y su fecha se registran juntos.

## 1. Contexto y versión analizada

- Rama, commit exacto, versiones y estado actual.
- Problema u oportunidad, motivo y beneficio esperado.

## 2. Evidencia y referencias

- Archivos, símbolos, líneas y enlaces permanentes al código.
- Documentación oficial, versión y fecha de consulta.
- Diferenciar hechos verificados, inferencias y pendientes.

## 3. Alcance, alternativas y decisión

- Qué cambiar y por qué; alternativas y sus limitaciones.
- Archivos previstos, dependencias, cambios fuera de alcance.
- Estado de autorización (la propuesta no equivale a aprobación).

### 3.1. Ejemplo visual (opcional)

Si un ejemplo visual ayuda a entender el cambio, incluir un boceto ASCII en un bloque de código `text`, un diagrama o una captura/imagen aportada y autorizada, con ruta relativa al repositorio y texto alternativo. Describir ubicación, interacción, estados y límites del ejemplo. Si no aporta valor, omitir esta sección.

Marcar expresamente el ejemplo como ilustrativo (no implementación ni evidencia de pruebas); utilizar datos ficticios, sin credenciales, datos privados, rutas locales sensibles ni cifras de cuentas reales.

```text
[Ejemplo visual ilustrativo: sustituir por un boceto pertinente u omitir]
```

## 4. Plan de implementación

1. Paso reversible y validación previa.
2. Cambios y documentación vigente afectada.
3. Integración según la política de ramas.

## 5. Pruebas y aceptación

- Comandos o escenarios reproducibles, resultado esperado y evidencia observada.
- Marcar explícitamente las pruebas no ejecutadas o pendientes.
- PR/commit, SHA integrado y resultados cuando existan.
- Mantener `verification: null` si no se ejecutaron comprobaciones; en otro caso, usar una cadena de una línea entre comillas dobles: `"passed: <referencia de evidencia>"`, `"failed: <referencia de evidencia>"` o `"blocked: <referencia de evidencia>"`. Documentar comandos, fecha, resultado y evidencia real aquí o en el historial.
- `verified` exige el SHA completo del commit integrado en `implementation_commit` y evidencia `passed:`. Si el SHA aún no se conoce antes de un squash, completar el estado mediante un PR documental posterior.

## 6. Riesgos y rollback

- Riesgos, compatibilidad, impacto operativo y mitigaciones.
- Procedimiento de reversión, sin reescribir ramas permanentes.

## 7. Registro de revisión y decisiones

| Fecha | Estado | Autor/revisor | Decisión, evidencia o resultado |
| --- | --- | --- | --- |
| | proposed | | Propuesta (pendiente de evaluación) |
