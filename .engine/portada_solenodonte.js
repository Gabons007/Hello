'use strict';
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('fs');
const A = require('/home/claude/hello/.engine/art.js');
const P = require('/home/claude/hello/.engine/props.js');
const S = require('/home/claude/hello/.engine/props_solenodonte.js');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 'Poppins');

const OUTW = 1080, OUTH = 1920, SCALE = 1.5, W = 720, H = 1280;
const canvas = createCanvas(OUTW, OUTH);
const ctx = canvas.getContext('2d');
ctx.scale(SCALE, SCALE);
const G = 794;
const t = 1.4;

// fondo: la escena más fuerte del vídeo, el animal de noche con el veneno
S.cieloNoche(ctx, W, H);
S.estrellas(ctx, W, 520, t, 48);
S.luna(ctx, 606, 1000, 44);
S.mogote(ctx, 130, G - 40, 340, 230, '#2d2448');
S.mogote(ctx, 520, G - 40, 390, 280, '#271f40');
S.arbolNoche(ctx, 86, G - 10, 1.05, '#1d3a2b');
S.arbolNoche(ctx, 648, G - 20, 0.92, '#18311f');
S.suelo(ctx, W, H, G, {});
S.helecho(ctx, 92, G + 40, 1.25, S.T.hojaOsc);
S.helecho(ctx, 640, G + 54, 1.4, S.T.hojaOsc);
S.solenodonte(ctx, 392, G + 10, 2.0, t, { boca: 'abierta' });
S.luciernagas(ctx, W, H, t, 12);

// velo oscuro para que el texto gane
ctx.fillStyle = 'rgba(12,6,26,0.52)';
ctx.fillRect(0, 0, W, H);

// TODO EL TEXTO EN LA FRANJA CENTRAL (y 400-760): la rejilla del perfil recorta arriba y abajo
P.labelChip(ctx, 'DATO REAL', 360, 424, {
  size: 30, bg: 'rgba(109,51,214,0.97)', border: 'rgba(205,180,255,0.9)',
});

// EL TITULAR ES EL DATO QUE SORPRENDE, no el nombre del tema
ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
const lineas = ['UN MAMÍFERO', 'CON VENENO'];
lineas.forEach((l, i) => {
  const y = 538 + i * 96;
  ctx.font = '700 86px Poppins';
  ctx.lineWidth = 22; ctx.strokeStyle = A.OUT; ctx.lineJoin = 'round';
  ctx.strokeText(l, 360, y);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(l, 360, y);
});

P.labelChip(ctx, 'Y VIVE EN LA ESPAÑOLA', 360, 718, {
  size: 30, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
});

P.vignette(ctx, W, H, 0.5);
const out = process.argv[2];
fs.writeFileSync(out, canvas.toBuffer('image/jpeg', 92));
console.log('portada lista ->', out);
