# motor3d

Motor del estilo "cine 3D" de los datos curiosos. Blender (Cycles por CPU) manejado con Python,
sin modelos externos. El ejemplo completo es `datos/Dato_20261225_enriquillo.mp4`.
Los ficheros guardan ese vídeo tal cual: se reutilizan las piezas, no los planos.

## Preparar (2-3 min)

    cp -r motor3d /home/claude/v && cd /home/claude/v
    pip install --break-system-packages bpy scikit-image scipy opencv-python-headless pillow sherpa-onnx
    python3 tiles.py     # texturas enlosables, obligatorio
    python3 croc.py      # solo si sale el cocodrilo
    mkdir -p st fr cl

## Piezas

| Fichero | Qué trae |
| --- | --- |
| `nz.py` | ruido Perlin, fbm, crestas y Voronoi en numpy |
| `lib.py` | escena, nodos `N`, materiales `mat`/`P`/`bump`, `camera`, `sun`, `area`, `sky` (cielo horneado), `water`, `croc` |
| `props.py` | cactus, matas, árboles secos, rocas, montañas, suelo agrietado, corales, peces |
| `shots.py` | un `def` por plano: luna, orilla, arrecife, vista aérea, muro tallado... `python3 shots.py A:.5` saca un fotograma de prueba en `st/` |
| `rend.py` | `python3 rend.py A B C` renderiza planos a `fr/`; si se corta, al repetirlo sigue donde iba |
| `tr.py` | tramos de voz por silencios y transcripción -> `seg.json` |
| `post.py` | interpola, sube a 1080x1920, color, grano, rayos de luz, rótulos y subtítulos. `test 9.7` saca un fotograma; `all` monta los clips |
| `audio.py` | voz + ambiente y efectos sintetizados. Sin `mus.mp3` usa un dron propio, sin gastar créditos |

En `post.py` cambian cada día `SH` (planos y fotogramas), `TXT` (guion por tramo de `seg.json`), `CP` (rótulos) y `depth`.
En `audio.py`, los tiempos de cada efecto.

## Lo que costó aprender

- Todo a 24 fps. Render a 540x960 con 8 muestras: de 7 a 25 s por fotograma con 2 núcleos.
- Nada de ruido o Voronoi procedural en nodos: `N` ya los cambia por texturas (`FASTTEX`). Una textura de luz en un plano transparente costaba 265 s por fotograma.
- Un vértice NaN deja toda la escena a oscuras. `mesh()` ya lo comprueba.
- Sol a contraluz puro = suelo negro. Mejor lateral, con el resplandor del cielo detrás.
- El desenfoque cerca de la cámara encarece el plano. Los primeros planos del suelo son los más lentos.
- Agua, animales y peces: paso 2. Paisaje, roca y suelo: paso 3.
- El render se lanza en segundo plano y se vigila con esperas; tiene un límite de 2 horas por proceso.
- Personas: solo siluetas o de espaldas. Las caras humanas no salen bien.
