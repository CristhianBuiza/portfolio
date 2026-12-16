# Cristhian Buiza · Nocturno

Portafolio en Astro y Three.js. El sitio incluye únicamente el diseño Nocturno, inicialmente en modo noche. El botón de iluminación permite pasar al día durante la visita.

## Desarrollo

Usa Node.js 22.23.4 o posterior y npm. Dentro de la carpeta extraída, ejecuta

```sh
npm ci
npm run dev
```

| Comando | Resultado |
|---|---|
| `npm run check` | Comprueba los componentes de Astro y los tipos. |
| `npm run build` | Genera el sitio estático en `dist/`. |
| `npm run preview` | Abre una vista local del último build. |
| `npm run offline` | Compila y crea `single/03B-nocturno.html` con fuentes, escena, imágenes y PDF integrados. |
| `npm test` | Ejecuta la comprobación de tipos, la compilación y la validación de los archivos. |

## Idiomas y documentos

La portada `/` respeta la elección guardada y luego el idioma del navegador. Los enlaces `/es/` y `/en/` abren el mismo portafolio en español e inglés. El botón de CV, el disquete y los accesos del menú y del pie de página descargan el PDF original del idioma activo.

Los documentos se encuentran en `public/cv/`. Para actualizarlos, conserva sus nombres y vuelve a compilar. Ambos contienen los datos de contacto que aparecen en los originales.

## Edición

- La experiencia, los productos, los repositorios y las habilidades se editan en `src/data/portfolio.json`. Los pares de textos están en orden español e inglés.
- El selector de `src/components/Desk.astro` contiene siete botones con nombre, icono y destino. La opción seleccionada cambia el monitor. El enlace «Ver detalles» abre la sección correspondiente sin salir de la página.
- La opción **Depor Resultados** usa los [tres marcadores de la Liga 1 del 4 de abril de 2026](https://depor.com/resultados/2026-04-04/). Es una vista de archivo que se dibuja en el monitor con `src/scripts/scores.js` sin consultar servicios externos. Para abrirla directamente, usa `/es/?screen=depor` o `/en/?screen=depor`. Si cambias los partidos, actualiza también la fecha y las cuatro capturas de Depor en `public/stills/`.
- Los controles de idioma, iluminación y selección están en `src/scripts/main.js` y `src/scripts/ui.js`. La escena y sus materiales están en `src/scripts/desk.js` y `src/scripts/kit.js`.
- `public/stills/` incluye una vista por proyecto e iluminación. Se usa si no hay WebGL o si se ha solicitado reducir el movimiento. Al cambiar la geometría del escritorio, actualiza estas capturas.
- Las imágenes de proyectos en el monitor son demostraciones. Binance Pay Verifier está identificado como proyecto independiente en desarrollo.

La publicación requiere servir el contenido de `dist/` desde la raíz del dominio. El archivo de `single/` se puede abrir directamente sin servidor.
