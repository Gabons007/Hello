'use strict';
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('fs');
const A = require('/home/claude/hello/.engine/art.js');
const P = require('/home/claude/hello/.engine/props.js');
const R = require('/home/claude/hello/.engine/props_arrecife.js');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 'Poppins');

const OUTW = 1080, OUTH = 1920, SCALE = 1.5, W = 720, H = 1280;
const canvas = createCanvas(OUTW, OUTH);
const ctx = canvas.getContext('2d');
ctx.scale(SCALE, SCALE);
const G = 794, t = 1.6;

// fondo: la escena más fuerte, el bloque de arrecife fosilizado en el desierto
R.cieloDesierto(ctx, W, H, 'duro');
R.solDuro(ctx, 572, 188, 52, t);
P.mountain(ctx, 150, G - 16, 420, 210, '#8d7fa8');
P.mountain(ctx, 560, G - 16, 380, 168, '#7a6d96');
R.sueloSeco(ctx, W, H, G, {});
R.polvillo(ctx, W, H, t, 22);
R.cactusSeco(ctx, 86, G + 56, 1.15);
R.matojo(ctx, 646, G + 74, 1.2);
R.bloqueFosil(ctx, 372, G + 150, 1.82, t);

// velo oscuro para que el texto gane
ctx.fillStyle = 'rgba(12,6,26,0.54)';
ctx.fillRect(0, 0, W, H);

// TODO EL TEXTO EN LA FRANJA CENTRAL (y 400-760)
P.labelChip(ctx, 'DATO REAL', 360, 424, {
  size: 30, bg: 'rgba(109,51,214,0.97)', border: 'rgba(205,180,255,0.9)',
});

// EL TITULAR ES EL DATO QUE SORPRENDE
ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
const lineas = ['UN ARRECIFE', 'EN EL DESIERTO'];
let size = 86;
const cabe = (s) => {
  ctx.font = `700 ${s}px Poppins`;
  return Math.max(...lineas.map((l) => ctx.measureText(l).width)) <= 600;
};
while (size > 54 && !cabe(size)) size -= 2;
lineas.forEach((l, i) => {
  const y = 540 + i * size * 1.1;
  ctx.font = `700 ${size}px Poppins`;
  ctx.lineWidth = size * 0.26; ctx.strokeStyle = A.OUT; ctx.lineJoin = 'round';
  ctx.strokeText(l, 360, y);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(l, 360, y);
});

P.labelChip(ctx, 'HACE 9.000 AÑOS ESTO ERA MAR', 360, 726, {
  size: 28, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
});

P.vignette(ctx, W, H, 0.5);
const out = process.argv[2];
fs.writeFileSync(out, canvas.toBuffer('image/jpeg', 92));
console.log('portada lista ->', out, '| titular a', size, 'px');
