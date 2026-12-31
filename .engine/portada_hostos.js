'use strict';
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('fs');
const A = require('/home/claude/hello/.engine/art.js');
const P = require('/home/claude/hello/.engine/props.js');
const K = require('/home/claude/hello/.engine/props_colonial.js');
const S = require('/home/claude/hello/.engine/props_hostos.js');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 'Poppins');

const OUTW = 1080, OUTH = 1920, SCALE = 1.5, W = 720, H = 1280;
const canvas = createCanvas(OUTW, OUTH);
const ctx = canvas.getContext('2d');
ctx.scale(SCALE, SCALE);

// fondo: el plano más fuerte del vídeo — el corte con la fosa bajo el césped
S.cieloSepia(ctx, W, H);
S.cantoCesped(ctx, W, 250, 56, {});
S.bancoParque(ctx, 212, 254, 1.0, {});
S.bancoParque(ctx, 520, 252, 0.86, {});
ctx.save();
ctx.beginPath(); ctx.rect(0, 306, W, H - 306); ctx.clip();
S.corteTierra(ctx, W, H, 306, { capas: 4 });
for (let f = 0; f < 5; f++) S.filaBultos(ctx, 50 - (f % 2) * 64, 430 + f * 128, 6, 0.9 - f * 0.03, {});
ctx.restore();
P.fog(ctx, W, H, 1.1, 0.12);

// velo oscuro para que el texto gane
ctx.fillStyle = 'rgba(12,6,26,0.5)'; ctx.fillRect(0, 0, W, H);

// TODO EL TEXTO ENTRE y=400 e y=760
P.labelChip(ctx, 'DATO REAL', 360, 430, {
  size: 30, bg: 'rgba(123,63,228,0.96)', border: 'rgba(205,180,255,0.9)',
});

ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
['FOSA COMÚN', 'BAJO EL PARQUE'].forEach((l, i) => {
  const y = 540 + i * 94;
  let size = 86;
  ctx.font = `700 ${size}px Poppins`;
  while (ctx.measureText(l).width > 612 && size > 56) { size -= 2; ctx.font = `700 ${size}px Poppins`; }
  ctx.lineWidth = size * 0.25; ctx.strokeStyle = A.OUT; ctx.lineJoin = 'round';
  ctx.strokeText(l, 360, y);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(l, 360, y);
});

P.labelChip(ctx, 'PARQUE HOSTOS · ZONA COLONIAL', 360, 716, {
  size: 26, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
});

P.vignette(ctx, W, H, 0.5);
fs.writeFileSync(process.argv[2], canvas.toBuffer('image/jpeg', 92));
console.log('portada lista');
