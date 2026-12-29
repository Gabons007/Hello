'use strict';
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('fs');
const A = require('/home/claude/hello/.engine/art.js');
const P = require('/home/claude/hello/.engine/props.js');
const M = require('/home/claude/hello/.engine/props_moca.js');
const S = require('/home/claude/hello/.engine/props_moca_p5.js');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 'Poppins');

const OUTW = 1080, OUTH = 1920, SCALE = 1.5, W = 720, H = 1280;
const canvas = createCanvas(OUTW, OUTH);
const ctx = canvas.getContext('2d');
ctx.scale(SCALE, SCALE);

// fondo: el cementerio de noche
M.nocheCementerio(ctx, W, H);
P.mountain(ctx, 150, 470, 470, 150, '#2b1e4e');
P.mountain(ctx, 590, 470, 420, 120, '#241a44');
M.verjaCementerio(ctx, W, 470, { h: 108, col: '#3c3159' });
M.tierra(ctx, W, H, 470, {});
M.arbolSeco(ctx, 92, 542, 1.1, { col: '#2a1e38' });
S.tumbaConFlores(ctx, 360, 880, 2.1, { flores: false });
P.fog(ctx, W, H, 1.2, 0.16);

// velo para que el texto gane
ctx.fillStyle = 'rgba(12,6,26,0.46)'; ctx.fillRect(0, 0, W, H);

// TODO EL TEXTO EN LA FRANJA CENTRAL: la rejilla del perfil recorta arriba y abajo
P.labelChip(ctx, 'LEYENDAS DE RD', 360, 430, {
  size: 30, bg: 'rgba(123,63,228,0.96)', border: 'rgba(205,180,255,0.9)',
});

ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
const lineas = ['LA TUMBA', 'SIN NOMBRE'];
lineas.forEach((l, i) => {
  const y = 540 + i * 94;
  ctx.font = '700 86px Poppins';
  ctx.lineWidth = 22; ctx.strokeStyle = A.OUT; ctx.lineJoin = 'round';
  ctx.strokeText(l, 360, y);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(l, 360, y);
});

P.labelChip(ctx, 'ANDREA, LA DE MOCA · PARTE 5 · FINAL', 360, 712, {
  size: 26, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
});

P.vignette(ctx, W, H, 0.5);
fs.writeFileSync('/tmp/claude-0/-home-claude-hello/2fe7bacd-00ee-50cb-8e9c-b940810342d7/scratchpad/p5/portada.png', canvas.toBuffer('image/png'));
console.log('portada lista');
