# Carpeta datos/

Aquí van SOLO los vídeos del formato "datos curiosos" (un dato real por vídeo,
sin votación A/B). Desde el 01/01/2027 se publica a las 23:00 de Madrid (18:00 RD).

Nombre: Dato_AAAAMMDD_tema.mp4 (con _portada.jpg, .txt con el texto del post, .yt con el título de YouTube y .ok)

VISTO BUENO (pedido por el usuario el 01/01/2027): ningún vídeo se publica sin que él
lo haya visto y aprobado. El archivo .ok se crea SOLO cuando el usuario lo dice en el
chat. Sin .ok no se publica. Si el vídeo, la portada o el texto cambian, se borra el
.ok y hay que volver a pedírselo.

Desde el 01/01/2027 son datos curiosos generales, no solo dominicanos: un vídeo al día. Ver .engine/TEMAS.md

Las partes de la saga de leyendas van en la RAÍZ del repositorio, con el patrón
Leyenda_Parte_N.mp4 (por ejemplo Comegente_Parte_5.mp4).

La tarea que publica la saga a las 23:00 busca su vídeo únicamente entre los mp4
de la raíz e ignora esta carpeta. Un vídeo de datos dejado en la raíz se
publicaría por error como si fuera una parte de la saga.

`retirados/` guarda versiones que no se publican.
