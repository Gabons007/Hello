# motor3d: datos curiosos en 3D (Blender 5.3)

Estrenado con `datos/Dato_20270102_abeja_3D.mp4`. 1 unidad = 1 mm. Nada de caras humanas.

- `abeja3d.py`: nodos (`N`, `mat`), mallas, tubos con pelo (`Tubo`), piel de dedo, abeja, luces, camara.
- `escenas3d.py`: un `def sN(t)` por plano, `C` con los cortes en segundos, `NF` fotogramas, `HUM` humores de luz.
- `datos.py`: hornea la piel y las alas (necesita scipy y cv2, se ejecuta fuera del PC) -> datos.npz, ala*.png
- `render_video.py`: `blender -b --factory-startup -P render_video.py -- carpeta muestras ini-fin`. Salta los fotogramas que ya existen.
- `sonido_abeja.py`: voz + zumbido y efectos sintetizados. Los tiempos cambian en cada video.
- `../textos_abeja3d.js`: rotulos sobre fondo transparente, con `SCENES=` y `render.js` (por tramos de 250) -> qtrle.
- `../portada3d.js`: portada sobre un fotograma 3D.

## Lo aprendido
- RTX 2080 Super con OptiX, 1080x1920, 72 muestras: 7 s por fotograma de media (3 a 13).
- Antes del render largo: fotogramas sueltos al 30% y una pasada entera al 20%, uno de cada tres, en CPU con `pip install bpy`.
- Montaje final: `noise=alls=3:allf=t` quita las bandas de los degradados. loudnorm a -15 LUFS.
