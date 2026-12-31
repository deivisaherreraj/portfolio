---
id: "PORT-2026-12-29-UNUSED-ASSETS-AUDIT"
title: "Auditoría de archivos y configuración sin referencias"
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

# Auditoría de recursos y archivos sin uso

> Importación 31 dic 2026 del prompt `PROMPT_PORTFOLIO_CONFIGURACION_EMAILJS_SEGURIDAD_Y_LIMPIEZA.md` de 29 dic. Base histórica 98f3f8fccc81c34c1ea36d378f703d40ce79bbdd; revalidación estática [develop b678235](https://github.com/deivisaherreraj/portfolio/commit/b678235896466ec3f3ad238dbac1712ea3f31f1f). Esta fuente documenta propuestas, no autoriza implementación, borrado, acceso a cuentas, prueba real, despliegue ni cambios de configuración. Todos los comandos y pruebas son propuestas pendientes.

## Inventario inicial y revalidación

140 archivos se revisaron en la base histórica; alcance estático no exhaustivo. Actualmente ambos JSON antiguos siguen versionados, properties `pathConfig`/`appConfig` y alias `@appconfig/*` existen; el generador usa public-config.json. La copia de assets sigue incluyendo src/assets. No afirmar ausencia de consumidores externos/dinámicos ni publicar valores de los archivos. No se ha eliminado nada.

| Hallazgo | Evidencia y acción a verificar |
|---|---|
| `src/assets/config/config.dev.json` y `config.deploy.json` | No se encontraron referencias por nombre de archivo. `pathConfig` y `appConfig` solo aparecen como propiedades declaradas en los environments; no se encontraron consumidores. La configuración activa carga `assets/config/public-config.json`. Ambos JSON antiguos son candidatos fuertes a eliminación, previo análisis de referencias dinámicas y consumidores externos documentados. |
| Riesgo de archivos de configuración antiguos | Los dos JSON anteriores contienen nombres de campos asociados a autenticación, autorización, API y subscription key. No mostrar ni reproducir sus valores. `angular.json` copia todo `src/assets` al build; aunque Angular no importe estos JSON, pueden quedar accesibles como archivos públicos. Verificar en el artefacto generado. Si un valor fuera una credencial real, informar y solicitar rotación; eliminar el archivo no revoca un secreto ni lo retira del historial o de despliegues anteriores. No usar ninguna credencial hallada. |
| `environment.prod.ts` | Es el único de 42 .ts no-test bajo src que quedó fuera del grafo preliminar de imports alcanzables desde `src/main.ts` (41 alcanzables, incluidos imports de tipos). Tiene prueba de invariantes, pero `angular.json` no registra `fileReplacements`. No eliminarlo automáticamente: decidir si se conserva para configuración propia de Angular y corregir la sustitución productiva; si ya no existe uso legítimo, documentarlo antes de decidir. |
| Alias `@appconfig/*` | Declarado en `tsconfig.json` y `jest.config.js`; no se encontraron imports que lo utilicen ni el directorio `src/app/app-config/` versionado. Candidato a retirar de ambos archivos si la reauditoría lo confirma. |
| Assets de imágenes | No hubo referencias literales para `src/assets/images/about.png`, `home.png`, `portfolio1.jpg`–`portfolio6.jpg`, `testimonial1.jpg`–`testimonial3.jpg` (11 imágenes). Los proyectos usan URLs externas en `src/app/app-core/data/projects.ts`. Comprobar todos los consumidores dinámicos, CSS, metadatos, contenido remoto y enlaces públicos antes de decidir. No asumir que están muertos solo por la búsqueda literal. No reemplazarlos por otros recursos sin necesidad. |
| Icono sin referencia literal | `src/assets/icon/embed-code-icon.svg`, candidato a revisión. |
| Assets activos | `src/assets/fonts/fonts-face.css` referenciado por `src/index.html`; iconos de idiomas referenciados en el header; `src/assets/i18n/{es,en}.json` cargados dinámicamente por `TranslateHttpLoader` y utilizados por pruebas. No eliminar los archivos i18n por no encontrar un nombre literal en el runtime. |
| Hojas de estilos vacías (12) | Están referenciadas por `styleUrls` de componentes; incluyen contact.component.scss. No son archivos huérfanos. Si no aportan convención o extensión futura necesaria, retirar explícitamente el atributo correspondiente y el archivo como cambio aparte, con prueba de compilación; si mantener es preferible, documentar el motivo. No borrar solo por tamaño cero. |

## 3. Auditoría integral de referencias (antes de cualquier eliminación)

Trabaja desde el checkout local correcto. Lee AGENTS.md, documentación y políticas aplicables si existen. Registra rama, SHA, estado de Git, cambios locales y ramas base. No restablezcas ni sobrescribas cambios del propietario. Contrasta develop y main; revisa PRs relevantes y no dupliques trabajo.

### 3.1 Inventario y grafo

- Lista los archivos versionados con `git ls-files`. Distingue archivos fuente, configuración, pruebas, documentación, recursos, scripts, rutas, migraciones y artefactos generados; no confundir un archivo ignorado con un huérfano.
- Construye un grafo de alcance desde `src/main.ts`, AppModule, rutas y lazy imports. Incluye imports de tipos, aliases, exports/reexports, Angular DI (tokens/factories), NgModule declarations/imports/exports, selectores de componentes/directivas y pipes en plantillas, templateUrl/styleUrls y hojas globales.
- Busca referencias literales y dinámicas en TS, HTML, CSS/SCSS, JSON, scripts, rutas, metadatos y documentación. Considera concatenación de nombres, globs, inicialización, HTTP, traducciones, fuentes, imágenes, íconos, recursos externos, rutas relativas, usos en pruebas y contenido Supabase.
- Verifica referencias propias de Angular CLI, TypeScript, Jest, Tailwind/PostCSS, ESLint, build, GitHub Actions, Netlify, package.json (scripts y hooks), editor y CI. Verifica también declaraciones, dependencias runtime y dev; imports transitivos, plugins/configuración implícita y peer dependencies cuentan.
- Analiza imports/símbolos no usados y duplicación separadamente. TypeScript `noUnusedLocals`/`noUnusedParameters`, ESLint, grafo de imports y herramientas como Knip pueden ayudar, pero ninguna salida es una orden de borrado. Si se usa una herramienta adicional, verificar versión/compatibilidad con Angular 16 y ejecutarla de forma temporal y sin alterar lockfile ni instalar dependencias permanentes salvo aprobación.
- `config.dev.json` es el primer hallazgo, no el único alcance. Busca también `config.deploy.json`, `pathConfig`, `appConfig`, el alias `@appconfig`, archivos CSS vacíos, assets y cualquier otro candidato nuevo.

### 3.2 Clasificación y decisiones

Presenta una tabla por candidato: ruta exacta, tipo, evidencia estática y/o dinámica, consumidores observados, estado, riesgo, decisión, prueba de verificación, recuperación. Usar:

- **EN USO:** una referencia real, incluso dinámica, externa documentada o de build; conservar.
- **CANDIDATO A ELIMINAR:** ninguna referencia encontrada tras revisión razonable; todavía requiere corroboración.
- **OBSOLETO CONFIRMADO:** sin consumidor vigente, alternativa activa comprobada, riesgo controlable y pruebas previstas; eliminar de forma reversible en feature branch.
- **GENERADO/CONVENCIÓN:** excluir del análisis de huérfanos o conservar contrato/procedimiento.
- **NO VERIFICADO:** no es posible descartar consumo externo, dinámico o futuro; conservar y solicitar aclaración si eliminarlo afecta compatibilidad.

No eliminar un archivo por tamaño cero, ausencia de import TS, ausencia en una única herramienta o coincidencia de nombre. No borrar migraciones históricas, pruebas, documentación operativa, configuración CI, lockfiles, assets referenciados por URL pública conocida ni archivos que no estén versionados. No simular datos de producción. No reescribir historial.

Si se confirma que ambos JSON antiguos no se usan, eliminar los archivos junto con propiedades, referencias, alias y documentación estrictamente obsoletos, sin alterar la nueva configuración pública. Verificar que ya no se copian al artefacto publicado y que las rutas SPA/recursos no ocultan la comprobación. Un HTTP 200 puede ser el fallback HTML de Netlify: inspeccionar tipo y contenido, no solo estado. Si hay sospecha de secretos reales, verificar sin imprimir valores, informar y detener cualquier intento de utilizarlos; la rotación y eliminación de historial requieren autorización independiente.



## Archivos y verificación

- [Configuración Angular](https://github.com/deivisaherreraj/portfolio/blob/b678235896466ec3f3ad238dbac1712ea3f31f1f/angular.json), [environments](https://github.com/deivisaherreraj/portfolio/tree/b678235896466ec3f3ad238dbac1712ea3f31f1f/src/environments), [tsconfig](https://github.com/deivisaherreraj/portfolio/blob/b678235896466ec3f3ad238dbac1712ea3f31f1f/tsconfig.json), [Jest](https://github.com/deivisaherreraj/portfolio/blob/b678235896466ec3f3ad238dbac1712ea3f31f1f/jest.config.js), [assets](https://github.com/deivisaherreraj/portfolio/tree/b678235896466ec3f3ad238dbac1712ea3f31f1f/src/assets), [generador](https://github.com/deivisaherreraj/portfolio/blob/b678235896466ec3f3ad238dbac1712ea3f31f1f/scripts/write-public-config.mjs). No copiar contenido que parezca credencial. 
- Proponer una PR futura `feature/maintenance/unused-assets → develop`, independiente de [EmailJS](2026-12-29-emailjs-public-config-security.es.md).
- Comandos de verificación (propuestos, no ejecutados): `git ls-files`, `bun run lint`, `bun run test --ci --runInBand`, `bun run build --configuration production`. Comprobar la salida de dist, rutas Angular y contenido/tipo MIME de assets (200 SPA no basta); idiomas, fuentes, iconos, CSS, responsive, teclado. Exigir tabla de evidencia por candidato y consumidores, pruebas antes/después, nada de cambios a migraciones, config CI o lockfile. Conservar 12 SCSS referenciados aunque vacíos, salvo cambio aparte justificado y verificado.
- Riesgo: referencia dinámica, consumidor externo, filtración de campos de configuración antiguos. Mitigar por análisis de grafo, consumidores y responsive/preview; si posible secreto real, detener y avisar sin reproducir valores, rotación y tratamiento de historial requieren aprobación independiente. Rollback específico desde Git; no restablecer credenciales.

## Prompt CLI

Lee este documento, arquitectura y reglas. En solo lectura clasifica cada candidato incluyendo referencias dinámicas y de build, aporta evidence con SHA, riesgo y prueba. Presenta archivos mínimos a tocar y espera aprobación; no borrar, instalar, publicar, enviar ni cambiar cuentas. Guardar registro de lo eliminado/conservado solo después de implementación autorizada y pruebas reales.
