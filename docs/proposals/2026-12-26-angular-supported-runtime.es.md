---
id: "PORT-2026-12-26-ANGULAR-SUPPORTED-RUNTIME"
title: "Actualizar Angular hacia una combinación de runtime soportada"
kind: architecture
status: proposed
created_at: "2026-12-26"
updated_at: "2026-12-31"
reviewed_by: null
reviewed_at: null
base_commit: "1f4d2fdf91cfd2e3761c08d32db55c0636f481ff"
implementation_pr: null
implementation_commit: null
verification: null
---

# Angular y Node: estrategia de actualización gradual

> Importación documental: 31 de diciembre de 2026. Revalidación estática: [develop b678235](https://github.com/deivisaherreraj/portfolio/commit/b678235896466ec3f3ad238dbac1712ea3f31f1f); [main b2e6d29](https://github.com/deivisaherreraj/portfolio/commit/b2e6d2974923e86d61e9a7872e90ba9437c75e18). Evidencia histórica atribuida a su fecha y SHA originales. Estado `proposed`: registrar este documento no autoriza implementar, ejecutar pruebas contra servicios reales, fusionar, desplegar ni cambiar cuentas. Los comandos son criterios propuestos, no ejecutados en esta importación.

## Contexto y fuente

`INFORME_ARQUITECTURA_SOLID_PORTFOLIO_2026-12-26.md`, v1.0, roadmap de modernización (referencia [arquitectura](2026-12-26-architecture-solid.es.md)). Angular 16.2.x, TS ~5.1.6, RxJS ~7.8.1, Jest 29.7, CLI browser builder; CI y Netlify fijan Node 22 y Bun 1.5.0. La matriz histórica de Angular 16.2 indica Node ^16.14 o ^18.10, TS >=4.9.3 <5.2, RxJS ^6.5.3 o ^7.4. Node 22 no es combinación respaldada, pese al CI verde. El estado actual de los pines permanece igual; una combinación que funciona en CI no equivale a soporte oficial. No se propone bajar Node a ramas obsoletas. Elegir versión Angular soportada cuando vaya a implementarse, revalidando matriz oficial y migración de dependencias; no asumir compatibilidad instalada ni introducir Bun como reemplazo de Jest/Node. 

## Alcance técnico y fases

1. Inventariar versiones efectivas/fijadas y APIs de Angular Material/CDK, ngx-translate, typed.js, ngx-scrollreveal, Jest/angular-eslint, TypeScript, Tailwind, RxJS y Zone; consultar guías de actualización en cada major. No asumir que todas las librerías admiten el target.
2. Evaluar actualizaciones secuenciales major por major, Angular CLI/core juntos y TypeScript compatible, ejecutar migraciones oficiales con diff mínimo, conservar comentarios. Separar cualquier adopción de application builder: preservar output path de Netlify y postbuild del generador de public-config.json.
3. Por etapa: frozen install reproducible, lint, Jest, build production; validar artefacto no vacío, traducciones/recursos, tema, accesibilidad, formulario exclusivamente mocks, rutas directas y fallback SPA sin sombrear archivos. Comparar presupuesto de bundles y tiempos con mismo entorno; no afirmar mejoras de rendimiento sin medir.
4. Evaluar Deploy Preview y develop antes de promover main; promoción independiente autorizada, sin modificar servicios/cuentas. Retener versión probada y revertir solo commits de la etapa si falla.

## Archivos, pruebas y evidencias

- [package.json](https://github.com/deivisaherreraj/portfolio/blob/b678235896466ec3f3ad238dbac1712ea3f31f1f/package.json), [angular.json](https://github.com/deivisaherreraj/portfolio/blob/b678235896466ec3f3ad238dbac1712ea3f31f1f/angular.json), bun.lock, tsconfig, Jest/ESLint.
- [CI](https://github.com/deivisaherreraj/portfolio/blob/b678235896466ec3f3ad238dbac1712ea3f31f1f/.github/workflows/ci-portfolio.yml), [netlify.toml](https://github.com/deivisaherreraj/portfolio/blob/b678235896466ec3f3ad238dbac1712ea3f31f1f/netlify.toml), [generador](https://github.com/deivisaherreraj/portfolio/blob/b678235896466ec3f3ad238dbac1712ea3f31f1f/scripts/write-public-config.mjs), docs/OPERACION_Y_DESPLIEGUE.md. 

Pruebas propuestas: `bun install --frozen-lockfile`, `bun run lint`, `bun run test --ci --runInBand`, `bun run build --configuration production`; verificar salida y direct navigation en preview aislado. Sin ejecución en esta importación.

## Referencias

- https://angular.dev/reference/versions
- https://angular.dev/reference/releases
- https://angular.dev/update-guide
- https://angular.dev/tools/cli/build-system-migration

## Prompt CLI

Lee este documento, las reglas y la auditoría original. En solo lectura, confirma SHA, matriz, dependencias, riesgos, plan secuencial con versiones candidatas y pruebas por PR. No instalar, implementar ni promover sin aprobación separada.
