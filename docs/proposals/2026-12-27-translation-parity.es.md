---
id: "PORT-2026-12-27-TRANSLATION-PARITY"
title: "Validar paridad de traducciones ES/EN en CI"
kind: test
status: proposed
created_at: "2026-12-27"
updated_at: "2026-12-31"
reviewed_by: null
reviewed_at: null
base_commit: "1f4d2fdf91cfd2e3761c08d32db55c0636f481ff"
implementation_pr: null
implementation_commit: null
verification: null
---

# Paridad de catálogos ES/EN

> Importación documental: 31 de diciembre de 2026. Revalidación estática: [develop b678235](https://github.com/deivisaherreraj/portfolio/commit/b678235896466ec3f3ad238dbac1712ea3f31f1f); [main b2e6d29](https://github.com/deivisaherreraj/portfolio/commit/b2e6d2974923e86d61e9a7872e90ba9437c75e18). Evidencia histórica atribuida a su fecha y SHA originales. Estado `proposed`: registrar este documento no autoriza implementar, ejecutar pruebas contra servicios reales, fusionar, desplegar ni cambiar cuentas. Los comandos son criterios propuestos, no ejecutados en esta importación.

## Evidencia histórica y actual

En la propuesta original del 27 dic los catálogos de develop tenían 81 claves hoja coincidentes; el PR #17 amplió a 103 por idioma. La nueva prueba de inglés solo evaluaba puntuación y frases en inglés. Revalidación estática de `es.json` y `en.json` en develop actual: 103/103 claves coincidentes, 0 ausentes, 0 cadenas vacías. No existe una prueba específica de paridad; el estado sigue pendiente de implementación.

- [Prueba inglesa actual](https://github.com/deivisaherreraj/portfolio/blob/b678235896466ec3f3ad238dbac1712ea3f31f1f/src/app/app-core/i18n/en-translations.spec.ts)
- [Catálogos](https://github.com/deivisaherreraj/portfolio/tree/b678235896466ec3f3ad238dbac1712ea3f31f1f/src/assets/i18n)
- [ngx-translate v15](https://ngx-translate.org/v15/reference/missing-translation-handler-api/)

## Propuesta

Crear `src/app/app-core/i18n/translation-parity.spec.ts`; importar ambos objetos JSON, aplanar recursivamente las rutas de hojas, comparar ambos conjuntos e informar claves ausentes de cada lado y no-string/strings vacías (trim). Reusar la prueba de redacción sin duplicar lógica. No modificar workflow, archivos activos ni UI. Caso sintético ilustrativo:

```text
es: Contact.Title, Contact.Send
 en: Contact.Title
 Falla: falta Contact.Send en EN
```

## Verificación y rollback

`bun run test --ci --runInBand translation-parity.spec.ts`; fixture artificial con clave ausente/vacía debe fallar con detalle; ambos catálogos actuales deben pasar. Después ejecutar toda suite. Riesgo bajo; retirar spec si necesario. Sin prueba ejecutada.

## Prompt CLI

Revisa este documento y repo en solo lectura. Confirma claves y contrato JSON, pruebas existentes, forma de ejecutar Jest y que no exista trabajo equivalente. Propón el cambio mínimo y espera autorización.
