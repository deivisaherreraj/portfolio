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

## Formulario de contacto (EmailJS)

El formulario de contacto envía los mensajes con la API REST de [EmailJS](https://www.emailjs.com). Los archivos de entorno traen identificadores de prueba (`service_mock`, `template_mock`, `mock_public_key`); EmailJS los rechaza, así que el formulario muestra su mensaje de error hasta configurar los reales.

1. En el panel de EmailJS, crear un servicio de correo y una plantilla.
2. En la plantilla, usar las variables `{{from_name}}`, `{{reply_to}}`, `{{subject}}` y `{{message}}`.
3. Configurar el service ID, el template ID y la public key en `src/environments/environment.ts` y `src/environments/environment.prod.ts`, dentro de `emailJs`.
4. En la configuración de seguridad de la cuenta de EmailJS, restringir las solicitudes al dominio del sitio.

Estos identificadores son públicos por diseño porque viajan al navegador. La restricción de dominio y los límites de EmailJS son los que protegen la cuenta.
