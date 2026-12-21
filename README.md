# Portfolio

Portafolio web de Deivis Herrera, desarrollado con Angular 16.2.

## Desarrollo local

```sh
bun install --frozen-lockfile
bun run start
```

La aplicación local se sirve en `http://localhost:4200/`. Para reproducir los checks de GitHub, usar las versiones indicadas en [Operación y despliegue](docs/OPERACION_Y_DESPLIEGUE.md).

```sh
bun run lint
bun run test --ci --runInBand
bun run build --configuration production
```

El build genera el sitio en `dist/portfolio-frontend`. Las pruebas unitarias vigentes usan Jest, no Karma.

## Ramas y publicación

`feature/<área>/<tema> → develop → main`. Abrir los PR de trabajo hacia `develop`; `main` es la rama de producción para Netlify. Para configurar Netlify, comprobar el SHA publicado o recuperar un despliegue, consultar la [guía de operación y despliegue](docs/OPERACION_Y_DESPLIEGUE.md).
