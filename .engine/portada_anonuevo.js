'use strict';
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('fs');
const A = require('/home/claude/hello/.engine/art.js');
const P = require('/home/claude/hello/.engine/props.js');
const N = require('/home/claude/hello/.engine/props_anonuevo.js');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 'Poppins');

const OUTW = 1080, OUTH = 1920, SCALE = 1.5, W = 720, H = 1280;
const canvas = createCanvas(OUTW, OUTH);
const ctx = canvas.getContext('2d');
ctx.scale(SCALE, SCALE);

// fondo: el plano más fuerte, el globo de noche con fuegos
N.cieloFiesta(ctx, W, H);
N.estrellas(ctx, W, 1100, 1.4, 70);
N.globo(ctx, 360, 880, 250, 0, { rot: 1.1, noche: 1 });
N.fuegos(ctx, W, H, 1.15, 6, { r: 120 });
N.confeti(ctx, W, H, 0.8, 34);

// velo para que el texto gane
ctx.fillStyle = 'rgba(12,6,26,0.5)'; ctx.fillRect(0, 0, W, H);

// TODO EL TEXTO EN LA FRANJA CENTRAL, entre y=400 e y=760
P.labelChip(ctx, 'ESPECIAL FIN DE AÑO', 360, 430, {
  size: 29, bg: 'rgba(123,63,228,0.96)', border: 'rgba(205,180,255,0.9)',
});

ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
['EL AÑO NUEVO', 'DURA 26 HORAS'].forEach((l, i) => {
  const y = 540 + i * 94;
  let size = 86;
  ctx.font = `700 ${size}px Poppins`;
  while (ctx.measureText(l).width > 612 && size > 56) { size -= 2; ctx.font = `700 ${size}px Poppins`; }
  ctx.lineWidth = size * 0.25; ctx.strokeStyle = A.OUT; ctx.lineJoin = 'round';
  ctx.strokeText(l, 360, y);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(l, 360, y);
});

P.labelChip(ctx, 'DE KIRIBATI A BAKER · RD EN MEDIO', 360, 716, {
  size: 25, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
});

P.vignette(ctx, W, H, 0.5);
fs.writeFileSync(process.argv[2], canvas.toBuffer('image/jpeg', 92));
console.log('portada lista');
