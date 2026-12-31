---
id: "PORT-2026-12-29-EMAILJS-PUBLIC-CONFIG-SECURITY"
title: "Configuración pública de EmailJS y protección antiabuso"
kind: improvement
status: proposed
created_at: "2026-12-29"
updated_at: "2026-12-31"
reviewed_by: null
reviewed_at: null
base_commit: "98f3f8fccc81c34c1ea36d378f703d40ce79bbdd"
implementation_pr: null
implementation_commit: null
verification: null
---

# Configuración pública y seguridad del contacto

> Importación 31 dic 2026 del prompt `PROMPT_PORTFOLIO_CONFIGURACION_EMAILJS_SEGURIDAD_Y_LIMPIEZA.md` de 29 dic. Base histórica 98f3f8fccc81c34c1ea36d378f703d40ce79bbdd; revalidación estática [develop b678235](https://github.com/deivisaherreraj/portfolio/commit/b678235896466ec3f3ad238dbac1712ea3f31f1f). Esta fuente documenta propuestas, no autoriza implementación, borrado, acceso a cuentas, prueba real, despliegue ni cambios de configuración. Todos los comandos y pruebas son propuestas pendientes.

## Estado de partida y objetivos

La integración de Supabase en PR #20 ya existe en develop; el generador todavía solo escribe Supabase, la configuración EmailJS viene de environment y son identificadores de prueba. No se han comprobado credenciales, plan, entrega o configuración live. Separar la limpieza de assets ([documento](2026-12-29-unused-assets-audit.es.md)) y no duplicar el timeout ([detalle](2026-12-29-contact-request-timeout.es.md)).

| Hallazgo | Evidencia y acción a verificar |
|---|---|
| Configuración pública actual | `scripts/write-public-config.mjs` genera el JSON únicamente con Supabase. `PublicConfigService` carga una sola lectura mediante RxJS `shareReplay`; devuelve fallback si el archivo falta o falla. `SUPABASE_CONFIG` ya es un InjectionToken de Observable. Ampliar este contrato en vez de duplicar la lectura HTTP. |
| EmailJS actual | `contact.service.ts` envía POST con Angular HttpClient a la API REST, usando `service_id`, `template_id`, `user_id` y los cuatro parámetros de plantilla. `EMAILJS_CONFIG` obtiene de `environment.emailJs` los identificadores mock. El componente previene envíos simultáneos con `isSubmitting` y conserva datos ante error. No afirma que esos controles prevengan bots externos. |
| `environment.prod.ts` | Es el único de 42 .ts no-test bajo src que quedó fuera del grafo preliminar de imports alcanzables desde `src/main.ts` (41 alcanzables, incluidos imports de tipos). Tiene prueba de invariantes, pero `angular.json` no registra `fileReplacements`. No eliminarlo automáticamente: decidir si se conserva para configuración propia de Angular y corregir la sustitución productiva; si ya no existe uso legítimo, documentarlo antes de decidir. |
| `.env.example` | No existe en el árbol versionado auditado. Proponer crearlo con nombres y valores vacíos/documentados, nunca valores reales. |
| Documentación y scripts | `README.md` todavía indica configurar EmailJS editando environments. Actualizarlo y `docs/OPERACION_Y_DESPLIEGUE.md` si se confirma la arquitectura elegida. `package.json` genera configuración en prestart/postbuild; `netlify.toml` ejecuta build production en todos los contextos, también develop. |

## Ejemplo visual (ilustrativo, no implementado)

```text
vars públicas → script de build → public-config.json
                                     ↓ GET único compartido
                       PublicConfigService → adaptadores de DI
                        /                                    \\
              Supabase (solo lectura)                  EmailJS / Function
```

Ejemplo conceptual de plantilla: asunto `[Portfolio] {{subject}}`, cabecera remitente autenticado y destinatario fijo configurado en la cuenta (no incrustar dirección real); Reply-To `{{reply_to}}`; nombre `{{from_name}}`, mensaje `{{message}}`, usando escape predeterminado y sin HTML sin escapar. Estados formulario: no configurado, listo, enviando, confirmado, error/ambiguo; preservar campos al fallar y accesibilidad.

## 4. Arquitectura de configuración pública

Preferencia: reutilizar `scripts/write-public-config.mjs` + `PublicConfigService`. Los environments mantienen únicamente configuración propia del framework que se justifique; no confundir producción Angular con el contexto de despliegue Netlify.

### 4.1 Variables públicas

En la alternativa de integración directamente desde navegador:

~~~dotenv
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
EMAILJS_SERVICE_ID=
EMAILJS_TEMPLATE_ID=
EMAILJS_PUBLIC_KEY=
~~~

La configuración generada debe tener un contrato explícito y validado en ejecución, por ejemplo:

~~~json
{
  "supabase": {
    "url": "",
    "publishableKey": ""
  },
  "emailJs": {
    "serviceId": "",
    "templateId": "",
    "publicKey": ""
  }
}
~~~

**Son valores públicos, no secretos.** Netlify genera el archivo durante el build; un cambio de variables requiere un nuevo deploy, pero no commit. Development/Branch deploys, Deploy Previews y Production deben poder usar valores independientes. No propagar configuraciones de producción innecesariamente a previews no confiables. En la opción serverless, mantener las variables privadas del proveedor exclusivamente del lado servidor, y publicar solo datos que necesite el navegador (p. ej. site key de CAPTCHA o disponibilidad), no una capacidad directa innecesaria de invocar EmailJS.

### 4.2 Implementación propuesta

- Extender el generador existente con una allowlist explícita de campos; no serializar `process.env` entero. Mantener validación actual de Supabase (https y rechazo de service_role/secret), precedencia de variables reales sobre .env, logs sin valores y comportamiento fallback vigente.
- Crear o ampliar contrato tipado de configuración pública dentro de la estructura actual. Validar unknown/null/array, valores no string, vacíos, espacios, placeholders/mock y combinaciones parciales. No exigir formatos arbitrarios no respaldados por el proveedor. Decidir y documentar si un valor inválido falla build o deshabilita solo esa integración; nunca bloquear Supabase por una ausencia válida de EmailJS.
- En `PublicConfigService`, compartir una sola lectura del JSON completo y proyectar cada integración por separado. Mantener el contrato observable ya usado por `SUPABASE_CONFIG`; evitar una segunda solicitud, ciclos de dependencia y acceso a valores antes de la primera emisión.
- Adaptar `EMAILJS_CONFIG` y `ContactService` al nuevo contrato (observable/proyección o inicialización explícita, según el código real). Conservar el DI y mockabilidad en pruebas. Si falta configuración, no iniciar POST, comunicar estado de configuración y deshabilitar envío; el sitio y la lectura de Supabase deben funcionar normalmente.
- Eliminar los identificadores mock de `environment.ts` y `environment.prod.ts`; conservar comentarios útiles. El saneamiento de `pathConfig` y `appConfig` se trata en [auditoría de assets](2026-12-29-unused-assets-audit.es.md). Si se conserva environment.prod.ts para el framework, configurar explícitamente `fileReplacements` en producción y verificar ambos modos; todos los deploys actuales de Netlify construyen con el perfil production, y distinguen integración por contexto de variables, no por `environment.production`.
- Crear `.env.example` con nombres y valores vacíos, asegurar exclusión de `.env` real y `public-config.json` generado. No sobrescribir archivos locales del usuario. Actualizar pruebas de environment, generación, Netlify y config service.
- Preservar `prestart` y `postbuild`, carpeta de publicación, lockfile y scripts efectivos. Verificar que build y `bun run start` producen el archivo en las rutas correctas y que Angular no sirva una copia antigua.

## 5. Contacto EmailJS: seguridad, calidad y experiencia

### 5.1 Evaluación de amenazas

Estudiar formulario público, solicitudes directas a la API, abuso por bots, cuota, inyección HTML/XSS, inyección de encabezados, destinatario manipulado, payload enorme, exposición de credenciales, replay/doble envío, errores ambiguos y spam. Revisar controles ya existentes para evitar duplicación.

Contrato autorizado de plantilla:

- `from_name`, `reply_to`, `subject`, `message`.
- `To Email`: dirección fija configurada en EmailJS; nunca un valor del visitante.
- `From Email`: remitente autenticado del servicio.
- `Reply To`: `{{reply_to}}`, nunca usarlo como remitente autenticado o destinatario.
- Subject: `[Portfolio] {{subject}}`; usar variables con dobles llaves escapadas, no triples llaves ni inyección de HTML sin escape. No construir HTML con entrada del visitante.
- No permitir que el usuario elija servicio, plantilla, destino, URL de API, CC/BCC ni headers arbitrarios.
- No activar autorespuesta hasta evaluar el riesgo de utilizar el formulario para enviar mensajes a terceros.

### 5.2 Validación y UX

- Validar presencia, tipos, formato del correo y límites definidos y justificados para nombre, correo, asunto y mensaje (por ejemplo 100/254/150/2000 caracteres, adaptar al contrato real y límite de bytes del proveedor). Limitar body también del lado servidor si se adopta función. Evitar truncamientos silenciosos. Aplicar trim donde corresponda, conservar contenido y saltos de línea legítimos del mensaje. Rechazar CR/LF y caracteres de control no válidos en campos utilizados en headers; tratar texto como texto, no HTML.
- Validación accesible en Angular y reutilizable mediante contrato/funciones puras. Validación autoritativa del servidor si existe intermediario, sin confiar en el navegador.
- Mantener `isSubmitting` y prevención de doble clic. Añadir cooldown razonable como UX, nunca presentarlo como rate limit real. Honeypot opcional y accesible, solo complemento.
- Manejar límite de cuota/429, CAPTCHA, 4xx/5xx y errores de red. El timeout explícito, la ambigüedad y la prohibición de reintentos automáticos se definen en [propuesta de timeout](2026-12-29-contact-request-timeout.es.md).
- Mensajes ES/EN, aria-live/role adecuados, estado de carga y botón deshabilitado sin configuración. No mostrar payload, secretos, error interno o datos personales en logs/telemetría.

### 5.3 Arquitecturas a comparar antes de implementar

**A. Angular → EmailJS (REST actual, sin nuevo backend).**

- Aprovechar API pública, protecciones nativas, plantilla fija y reCAPTCHA v2 del proveedor, si está disponible en el plan. Verificar el parámetro `g-recaptcha-response` y su contrato REST en la documentación oficial, expiración y reinicio. CAPTCHA debe verificarse por EmailJS, no solo UI; no habilitarlo en la plantilla hasta adaptar Angular.
- Restricción de origen exacta, si está disponible: `https://portfolio.example.com`, `https://develop.example.com`, `http://localhost:4200` para desarrollo. No autorizar todos los subdominios netlify.app; un preview se habilita solo por origen exacto necesario, preferir test/mocks.
- Según revisión oficial 29/12/2026, Free incluye 200 solicitudes mensuales y dos plantillas pero no Domain whitelist; Personal incluye whitelist desde USD 9/mes. Revalidar plan actual y disponibilidad. No comprar/actualizar plan sin autorización. El límite documentado de REST es 1 solicitud/segundo; no equivale a impedir abuso de cuota. La allowlist no equivale a autenticación. Cooldown, honeypot, CORS y validación en cliente no bastan contra llamadas directas.

**B. Angular → Netlify Function → EmailJS.**

- Justificar por qué un control de servidor agrega protección efectiva. Definir validación de entrada, método POST, content-type, tamaño del body, CAPTCHA verificado en servidor o proveedor, destino/plantilla fijos, respuesta sanitizada, timeouts y rate limit global y por cliente.
- Rate limit real debe usar un mecanismo persistente/atómico apropiado para concurrencia serverless; no un Map de memoria por instancia ni solo cooldown. Evaluar mecanismos disponibles en el plan real de Netlify, costos y límites; no sumar una DB o servicio sin necesidad. Si se usa IP, emplear solo metadata confiable proporcionada por Netlify, minimizar datos y retención; no confiar en headers falsificables enviados por el visitante. No escribir en Supabase de producción para este propósito.
- Mantener private key/accessToken o credenciales de correo exclusivamente en el servidor, gestionadas en Netlify con scope de Functions cuando aplique. No introducirlas en public-config.json, environments, bundle o logs. Corroborar opciones de API Access (server-side/hybrid y requisitos de clave) de EmailJS: la solución solo es eficaz si se evita el bypass por la API client-side pública (por ejemplo, configuración server-side que requiere credencial privada, verificada en el proveedor). No proclamar bloqueo sin demostrarlo.
- Estudiar implicaciones de cuota, costos, privacidad, latencia, pruebas locales y Netlify, configuración de funciones y rollback. No agregar infraestructura nueva ni cambiar el plan por defecto.

Recomienda una sola arquitectura proporcional al volumen y riesgo del Portfolio, con una tabla de viabilidad, costo, amenaza residual y razón de elección. Si A no puede proteger adecuadamente la cuota en el plan vigente, proponer B o no habilitar el envío hasta que exista un control efectivo. Para un cambio de arquitectura, una cuenta, CAPTCHA real, recurso de infraestructura o compra, presentar decisión y pedir autorización antes de ejecutarlo; esperar aprobación para implementar; las pruebas con mocks son propuestas. No solicitar claves privadas por chat.

## 6. Archivos y pruebas relevantes

Inspeccionar y seleccionar los archivos mínimos necesarios; no crear capas duplicadas. Rutas observadas:

- `scripts/write-public-config.mjs`, `src/write-public-config.spec.ts`
- `src/app/app-core/services/public-config.service.ts`, `public-config.service.spec.ts`, `supabase.config.ts`, `portfolio-content.service.spec.ts`
- `src/app/modules/components/contact/services/{emailjs.config.ts,contact.service.ts,contact.service.spec.ts}`
- `src/app/modules/components/contact/{contact.component.ts,contact.component.html,contact.component.spec.ts}`
- `src/app/modules/components/contact/models/contact.interface.ts`
- `src/assets/i18n/{es.json,en.json}`, prueba de paridad propuesta por separado.
- `src/environments/{environment.ts,environment.prod.ts,environments.spec.ts}`, `angular.json`, `src/netlify-config.spec.ts`.
- `tsconfig.json`, `jest.config.js`, `.gitignore`, `.env.example` (nuevo), `README.md`, `docs/OPERACION_Y_DESPLIEGUE.md`; no tocar assets antiguos en este alcance, salvo autorización separada.
- Si se aprueba opción B, rutas de Netlify Functions y pruebas nuevas explícitamente identificadas; comprobar soporte/framework del repositorio antes de crear.

### Matriz mínima de aceptación

| Área | Prueba propuesta / criterio |
|---|---|
| Configuración | Generación con todas, ninguna y variables parciales; .env vs entorno de proceso; valores inválidos/mock; producción vs develop; ninguna clave privada en JSON o logs. El fallo de EmailJS no rompe Supabase. Preservar rechazo de service_role/secret, y solo lectura. |
| Lectura | Un único GET compartido aun con consumidores de ambas integraciones; JSON ausente, mal formado, null, array, secciones erróneas, fallback independiente; tests HttpTestingController. |
| Contacto | POST exacto y solo permitido si configurado; rechazo formato/longitud/campos/control CRLF; HTML de visitante escapado; destinatario/headers y servicio inmutables, no aceptar modificación del contrato. |
| Abuso | Doble envío/cooldown, 429, token ausente/expirado/inválido cuando aplique; en opción B prueba rate limit concurrente, persistente y bypass no admitido (mocks/configuración de prueba autorizada, nunca producción). |
| Errores | No auto retry; timeout, error de red y 429 no borran datos ni bloquean botón; mensaje no confirma fallos ambiguos; éxito resetea. |
| Despliegue | Build reproducible con lockfile; variables por contexto en Netlify; preview/desarrollo validado antes de producción. No publicar ni cambiar panel sin aprobación. |

Comandos base desde la raíz (comprueba scripts/pines vigentes; usar herramientas instaladas del proyecto):

~~~sh
git status --short
git ls-files
bun install --frozen-lockfile
bun run lint
bun run test --ci --runInBand
bun run build --configuration production
~~~

Para pruebas focalizadas, usar filtros de Jest compatibles con package.json; nombres observados: `public-config.service.spec.ts`, `write-public-config.spec.ts`, `environments.spec.ts`, `contact.service.spec.ts`, `contact.component.spec.ts`, `netlify-config.spec.ts`. Ejecutar después toda la suite. Pruebas de correo con HttpTestingController y fixtures; CI no debe enviar solicitudes reales ni usar credenciales reales. Comprobar que los assets requeridos y public-config.json estén presentes y que los obsoletos confirmados no estén en `dist/portfolio-frontend/assets/config`. Probar con valores vacíos/de prueba en un entorno aislado y verificar que no se generan credenciales en el artefacto.

Para prueba manual en desarrollo con cuenta propia, solo después de autorización y configuración segura: navegador real, un único mensaje, entrega a buzón propio, campo Reply-To válido, diseño y respuesta HTTP, errores/estados y cuota. No ejecutar pruebas de carga con servicio real, no usar datos de terceros.



## Fases y documentación

- Fase 0, solo lectura: diagnóstico de configuración efectiva, plan, amenazas y elección A/B.
- Fase 1, tras autorización: contrato tipado, generador, carga única, DI, compatibilidad Supabase y tests; no infraestructura nueva por defecto.
- Fase 2: validación y controles antiabuso acordados, UX accesible ES/EN, enlace a prueba de timeout; operación real solamente tras aprobación separada.
- Fase 3: pruebas completas, verificar artefactos, documentación de variables y límites, diff y rollback. Mantener `feature/contact/emailjs-security → develop → main`, promoción autorizada independiente. Revertir commits acotados; revocar cualquier credencial expuesta es otra operación, no se arregla por revertir.

## 8. Fuentes oficiales

Verificar documentación vigente, versión y plan antes de tomar decisiones. Referenciar URLs directas en el resultado, especialmente:

- https://www.emailjs.com/docs/rest-api/send/
- https://www.emailjs.com/docs/tutorial/adding-email-service/
- https://www.emailjs.com/docs/tutorial/creating-email-template/
- https://www.emailjs.com/docs/user-guide/dynamic-variables-templates/
- https://www.emailjs.com/docs/user-guide/adding-captcha-verification/
- https://www.emailjs.com/docs/faq/can-i-add-my-domain-to-allowlist/
- https://www.emailjs.com/docs/faq/does-emailjs-expose-my-account-to-spam/
- https://www.emailjs.com/docs/examples/nodejs/
- https://www.emailjs.com/pricing/
- https://angular.dev/tools/cli/environments (contrastar con versión actual del repo).
- https://docs.netlify.com/build/configure-builds/environment-variables/
- https://docs.netlify.com/build/functions/
- https://rxjs.dev/
- https://jestjs.io/docs/
- https://bun.sh/docs/



## Prompt CLI

Lee este documento y reglas. En solo lectura contrasta SHA, versión, límites, contrato del proveedor, archivos, dependencias y tests. Presenta matriz A/B y costo residual, caminos y plan por fase, comandos y casos con mocks; no activar integración, enviar correo, solicitar credenciales ni eliminar archivos. Espera aprobación antes de cambios. Luego registra resultados reales, riesgos y rollback en separado.
