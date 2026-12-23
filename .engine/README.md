# Motor de render del formato "datos curiosos"

Dibuja los vídeos de `datos/` (plano 2D vectorial, lienzo 1080x1920 sobre un
espacio de diseño de 720x1280 con `g.scale(1.5)`, contorno #1c1030).

- `art.js` — personajes y caras
- `props.js` — escenarios y objetos (mar, olas, casas de madera, palmeras, mapa…)
- `escenas.js` — los planos del día; se reescribe en cada vídeo
- `render.js` — bucle de fotogramas, chip de formato y subtítulos palabra a palabra

Se usa así, con un `align.json` que lleve `dur` y las marcas por palabra:

    npm install @napi-rs/canvas
    FRAME_FROM=0 FRAME_TO=460 node .engine/render.js align.json "DATO REAL" \
      | ffmpeg -f rawvideo -pix_fmt rgba -s 1080x1920 -r 30 -i - ...

Conviene renderizar por bloques de unos 460 fotogramas: el proceso se queda sin
memoria si se hace el vídeo entero de una vez.

El cuarto argumento, opcional, es una lista de segundos: en vez de volcar
fotogramas por la salida estándar, los guarda como PNG en `$FRAMEDIR` para
revisarlos.

`escenas.js` cambia en cada vídeo (los planos no se reutilizan de un día para
otro). `art.js`, `props.js` y `render.js` se van ampliando.
