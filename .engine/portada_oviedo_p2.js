'use strict';
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('fs');
const A = require('/home/claude/hello/.engine/art.js');
const P = require('/home/claude/hello/.engine/props.js');
const O = require('/home/claude/hello/.engine/props_oviedo.js');
const Q = require('/home/claude/hello/.engine/props_oviedo_p2.js');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 'Poppins');

const OUTW = 1080, OUTH = 1920, SCALE = 1.5, W = 720, H = 1280;
const canvas = createCanvas(OUTW, OUTH);
const ctx = canvas.getContext('2d');
ctx.scale(SCALE, SCALE);

// fondo: el patio del liceo de noche con las siluetas que rezan
O.cieloNoche(ctx, W, H, { estrellas: 22 });
P.mountain(ctx, 140, 500, 470, 140, '#221a42');
P.mountain(ctx, 600, 500, 420, 110, '#1d1540');
O.pisoPatio(ctx, W, H, 700, { col: '#41365f' });
P.grad(ctx, 0, 300, 0, 800, [[0, 'rgba(132,104,204,0)'], [0.42, 'rgba(132,104,204,0.28)'],
  [1, 'rgba(132,104,204,0)']]);
ctx.fillRect(0, 300, W, 500);
ctx.save(); ctx.globalAlpha = 0.9;
O.liceoFachada(ctx, 360, 700, 0.8, { luz: false });
ctx.restore();
Q.coroRezando(ctx, [110, 226, 342, 458, 574, 666], 840, 0.86, 1.1, 1);
Q.barrotesDelante(ctx, W, H, { paso: 118, grosor: 20, alpha: 0.85, travesanos: [250, 1010] });
P.fog(ctx, W, H, 1.4, 0.2);

// velo para que el texto gane
ctx.fillStyle = 'rgba(12,6,26,0.46)'; ctx.fillRect(0, 0, W, H);

// TODO EL TEXTO EN LA FRANJA CENTRAL: la rejilla del perfil recorta arriba y abajo
P.labelChip(ctx, 'LEYENDAS DE RD', 360, 430, {
  size: 30, bg: 'rgba(123,63,228,0.96)', border: 'rgba(205,180,255,0.9)',
});

ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
const lineas = ['EL PATIO', 'DICE UN NOMBRE'];
// se achica hasta que la línea más ancha quepa con holgura
let size = 86;
const cabe = () => lineas.every((l) => {
  ctx.font = `700 ${size}px Poppins`;
  return ctx.measureText(l).width <= 640;
});
while (!cabe() && size > 48) size -= 2;
lineas.forEach((l, i) => {
  const y = 540 + i * (size + 8);
  ctx.font = `700 ${size}px Poppins`;
  ctx.lineWidth = size * 0.26; ctx.strokeStyle = A.OUT; ctx.lineJoin = 'round';
  ctx.strokeText(l, 360, y);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(l, 360, y);
});

P.labelChip(ctx, 'EL ESPÍRITU DE OVIEDO · PARTE 2', 360, 540 + (size + 8) + 86, {
  size: 26, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
});

P.vignette(ctx, W, H, 0.5);
const out = process.argv[2] || '/tmp/portada.png';
fs.writeFileSync(out, canvas.toBuffer('image/png'));
console.log('portada lista, cuerpo del titular en', size, 'px ->', out);
