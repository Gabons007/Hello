'use strict';
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('fs');
const A = require('/home/claude/hello/.engine/art.js');
const P = require('/home/claude/hello/.engine/props.js');
const O = require('/home/claude/hello/.engine/props_oviedo.js');
const R = require('/home/claude/hello/.engine/props_oviedo_p3.js');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 'Poppins');

const OUTW = 1080, OUTH = 1920, SCALE = 1.5, W = 720, H = 1280;
const canvas = createCanvas(OUTW, OUTH);
const ctx = canvas.getContext('2d');
ctx.scale(SCALE, SCALE);

// fondo: el patio por fuera y, debajo, el pueblo enterrado (la escena más
// fuerte del vídeo: el corte de tierra con los pisos de 1966)
O.cieloNoche(ctx, W, H, { hor: 700, estrellas: 30 });
P.mountain(ctx, 130, 700, 460, 132, '#221a42');
P.mountain(ctx, 600, 700, 410, 104, '#1d1540');
ctx.save(); ctx.globalAlpha = 0.5;
O.liceoFachada(ctx, 330, 700, 0.74, { luz: false });
ctx.restore();
// el corte: patio arriba, y debajo el pueblo enterrado de 1966
R.corteBajoElPatio(ctx, W, H, 740, 1.3, 1);
// Yoel cavando en el patio, encima de lo que hay debajo
ctx.save(); ctx.globalAlpha = 0.97;
R.hoyoPatio(ctx, 560, 738, 0.72, 1, { monton: true });
R.yoelCavando(ctx, { x: 618, y: 738, s: 0.92, t: 1.1, pose: 'cava' });
ctx.restore();
P.fog(ctx, W, H, 1.4, 0.16);

// velo para que el texto gane
ctx.fillStyle = 'rgba(12,6,26,0.46)'; ctx.fillRect(0, 0, W, H);

// TODO EL TEXTO EN LA FRANJA CENTRAL: la rejilla del perfil recorta arriba y abajo
P.labelChip(ctx, 'LEYENDAS DE RD', 360, 420, {
  size: 30, bg: 'rgba(123,63,228,0.96)', border: 'rgba(205,180,255,0.9)',
});

ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
const lineas = ['DEBAJO DEL', 'PATIO'];
lineas.forEach((l, i) => {
  const y = 520 + i * 96;
  ctx.font = '700 86px Poppins';
  ctx.lineWidth = 22; ctx.strokeStyle = A.OUT; ctx.lineJoin = 'round';
  ctx.strokeText(l, 360, y);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(l, 360, y);
});

P.labelChip(ctx, 'EL ESPÍRITU DE OVIEDO · PARTE 3', 360, 688, {
  size: 26, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
});

P.vignette(ctx, W, H, 0.5);
fs.writeFileSync(process.argv[2], canvas.toBuffer('image/jpeg', { quality: 0.92 }));
console.log('portada lista');
