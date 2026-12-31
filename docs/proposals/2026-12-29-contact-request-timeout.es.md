---
id: "PORT-2026-12-29-CONTACT-REQUEST-TIMEOUT"
title: "Limitar espera del formulario de contacto"
kind: improvement
status: proposed
created_at: "2026-12-29"
updated_at: "2026-12-31"
reviewed_by: null
reviewed_at: null
base_commit: "46490cde69e9e7b9e49eacca718ddc0abec255e7"
implementation_pr: null
implementation_commit: null
verification: null
---

# Timeout de contacto y entrega ambigua

> Importación documental: 31 de diciembre de 2026. Revalidación estática: [develop b678235](https://github.com/deivisaherreraj/portfolio/commit/b678235896466ec3f3ad238dbac1712ea3f31f1f); [main b2e6d29](https://github.com/deivisaherreraj/portfolio/commit/b2e6d2974923e86d61e9a7872e90ba9437c75e18). Evidencia histórica atribuida a su fecha y SHA originales. Estado `proposed`: registrar este documento no autoriza implementar, ejecutar pruebas contra servicios reales, fusionar, desplegar ni cambiar cuentas. Los comandos son criterios propuestos, no ejecutados en esta importación.

## Problema y evidencia

Original 29 dic: `ContactService` POST a EmailJS sin timeout explícito (base auditada en el frontmatter). El botón queda deshabilitado hasta que termina la petición; el componente usa `finalize` y preserva datos al error. En develop actual el servicio continúa sin timeout; RxJS 7.8.x ya instalado según manifiesto (no confundir pin con instalación local). Es un riesgo reproducible mediante mock, no prueba de fallo real.

- [Servicio](https://github.com/deivisaherreraj/portfolio/blob/46490cde69e9e7b9e49eacca718ddc0abec255e7/src/app/modules/components/contact/services/contact.service.ts#L14-L36)
- [Componente](https://github.com/deivisaherreraj/portfolio/blob/46490cde69e9e7b9e49eacca718ddc0abec255e7/src/app/modules/components/contact/contact.component.ts#L92-L114)
- [RxJS 7.8.1](https://github.com/ReactiveX/rxjs/blob/7.8.1/src/internal/operators/timeout.ts)

## Implementación propuesta

1. `timeout({ first: 15000 })` en `contact.service.ts`; 15 s inicial, configurar si se justifica.
2. Distinguir `TimeoutError` en componente y mantener finalize; conservar valores del formulario y desbloquear botón.
3. Mensajes accesibles ES/EN, «No pudimos confirmar el envío. Puedes contactarme directamente por correo». Nunca confirmar que el servidor no recibió el mensaje. No reintentar automáticamente, porque puede haber entrega previa al timeout. No emitir datos personales en logs.
4. Extender `contact.service.spec.ts` y `contact.component.spec.ts` con solicitud que nunca responde y reloj simulado, exactamente un envío; conservar éxito/error.

```text
Envío en curso → timeout → entrega no confirmada
                                  ↓
                        botón habilitado, datos conservados
```

## Pruebas y rollback

`bun run test --ci --runInBand contact.service.spec.ts contact.component.spec.ts`. Esperado: desbloqueo tras 15 s, datos intactos, cero reintentos, éxito y error anteriores siguen pasando; sin correo real. Riesgo bajo, revertir cambios focalizados. Coordinación con [EmailJS seguridad](2026-12-29-emailjs-public-config-security.es.md): esta propuesta es el detalle específico del timeout, no una segunda implementación.

## Prompt CLI

Verifica contrato actual de ContactService/componente, flags y pruebas; propón diff y casos de regresión de forma read-only, espera aprobación.
