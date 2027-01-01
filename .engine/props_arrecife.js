'use strict';
// Props del vídeo de datos curiosos del 01/01/2027: el arrecife de coral fósil
// en pleno desierto, junto al Lago Enriquillo (ficha 17 del banco).
const A = require('./art.js');
const { rr, fs, ell, OUT } = A;

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [pp, c] of stops) g.addColorStop(pp, c);
  return g;
}

const T = {
  // desierto
  tierra: '#c2a06a',
  tierraSeca: '#a8854f',
  tierraOsc: '#8a6a3c',
  polvo: '#d9bd8a',
  cielo: '#f6c98a',
  // coral vivo
  coralRosa: '#e8657f',
  coralRosaOsc: '#b8415c',
  coralNaranja: '#f2934a',
  coralNaranjaOsc: '#c46a2c',
  coralMorado: '#a濃',
  coralLila: '#b07ce0',
  coralLilaOsc: '#7f4cb5',
  // coral fósil (el mismo coral, ya piedra)
  fosil: '#ddcba4',
  fosilOsc: '#b9a178',
  fosilSombra: '#97814f',
  // mar
  mar: '#1b7f96',
  marProf: '#0f5368',
  marClaro: '#3fb3c6',
  espuma: '#dff3f7',
  // vegetación seca
  cactus: '#3f8a5c',
  seco: '#7b6440',
};
T.coralMorado = '#9a5ad0';

// ---------------------------------------------------------------- cielos
function cieloDesierto(ctx, W, H, k) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (k === 'duro') {            // mediodía aplastante
    g.addColorStop(0, '#4a86b8');
    g.addColorStop(0.38, '#9fc4d6');
    g.addColorStop(0.7, '#e9c999');
    g.addColorStop(1, '#f6d9a8');
  } else {                        // atardecer
    g.addColorStop(0, '#3f2d6b');
    g.addColorStop(0.4, '#9a5f86');
    g.addColorStop(0.72, '#e09a6d');
    g.addColorStop(1, '#f6c98a');
  }
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function cieloSubmarino(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#45c0d4');
  g.addColorStop(0.35, T.mar);
  g.addColorStop(1, T.marProf);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function solDuro(ctx, x, y, r, t) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 3.6);
  g.addColorStop(0, 'rgba(255,238,178,0.6)');
  g.addColorStop(1, 'rgba(255,238,178,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3.6, 0, Math.PI * 2); ctx.fill();
  ell(ctx, x, y, r, r, '#fff0b8', 5);
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,240,184,0.75)'; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + t * 0.12;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35);
    ctx.lineTo(x + Math.cos(a) * r * 1.72, y + Math.sin(a) * r * 1.72);
    ctx.stroke();
  }
  ctx.restore();
}

// --------------------------------------------------------------- terreno
// suelo del desierto, agrietado y con polvo
function sueloSeco(ctx, W, H, G, opt = {}) {
  ctx.fillStyle = grad(ctx, 0, G, 0, H, [[0, opt.col || T.tierra], [1, opt.col2 || T.tierraOsc]]);
  ctx.fillRect(0, G, W, H - G);
  ctx.lineWidth = 5; ctx.strokeStyle = OUT;
  ctx.beginPath(); ctx.moveTo(0, G); ctx.lineTo(W, G); ctx.stroke();
  // grietas
  ctx.save();
  ctx.lineWidth = 3.2; ctx.strokeStyle = 'rgba(28,16,48,0.34)'; ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const x = ((i * 127) % W), y = G + 30 + ((i * 83) % (H - G - 40));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 40 + (i % 3) * 22, y + 16 - (i % 2) * 26);
    ctx.lineTo(x + 78 + (i % 4) * 14, y + 4 + (i % 3) * 18);
    ctx.stroke();
  }
  ctx.restore();
}

function polvillo(ctx, W, H, t, n) {
  ctx.save();
  for (let i = 0; i < (n || 26); i++) {
    const ph = (t * 0.22 + i * 0.137) % 1;
    const x = (i * 97 + ph * 180) % W;
    const y = H * 0.42 + ((i * 53) % Math.round(H * 0.5));
    ctx.globalAlpha = 0.22 + 0.3 * Math.sin(ph * Math.PI);
    ell(ctx, x, y, 3.4 + (i % 3), 3.4 + (i % 3), T.polvo, 0);
  }
  ctx.restore();
}

// ----------------------------------------------------------------- coral
// coral de cuerno de alce (acropora): ramas que se bifurcan
function coralCuerno(ctx, x, yBase, s, col, colOsc, lw) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  const C1 = col || T.fosil, C2 = colOsc || T.fosilOsc;
  function rama(bx, by, ang, len, gr, prof) {
    const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
    ctx.beginPath();
    ctx.lineWidth = gr; ctx.strokeStyle = C1; ctx.lineCap = 'round';
    ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.beginPath();
    ctx.lineWidth = gr + (lw || 5); ctx.strokeStyle = OUT; ctx.lineCap = 'round';
    ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.beginPath();
    ctx.lineWidth = gr; ctx.strokeStyle = C1; ctx.lineCap = 'round';
    ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
    if (prof > 0) {
      rama(ex, ey, ang - 0.42, len * 0.72, gr * 0.72, prof - 1);
      rama(ex, ey, ang + 0.38, len * 0.68, gr * 0.7, prof - 1);
    }
  }
  rama(0, 0, -Math.PI / 2, 52, 22, 3);
  rama(-6, -14, -Math.PI / 2 - 0.5, 40, 16, 2);
  rama(8, -16, -Math.PI / 2 + 0.46, 42, 16, 2);
  // base
  ell(ctx, 0, 2, 34, 12, C2, 5);
  ctx.restore();
}

// coral cerebro: cúpula con surcos
function coralCerebro(ctx, x, yBase, s, col, colOsc) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  const C1 = col || T.fosil, C2 = colOsc || T.fosilOsc;
  ctx.beginPath();
  ctx.ellipse(0, 0, 58, 46, 0, Math.PI, 0);
  ctx.closePath(); fs(ctx, C1, 5.5);
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, 0, 58, 46, 0, Math.PI, 0); ctx.closePath(); ctx.clip();
  ctx.lineWidth = 5; ctx.strokeStyle = C2; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(-54, -10 + i * 13);
    ctx.bezierCurveTo(-18, -24 + i * 13, 18, 2 + i * 13, 54, -12 + i * 13);
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, 58, 46, 0, Math.PI, 0); ctx.closePath();
  ctx.lineWidth = 5.5; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.restore();
}

// coral de dedos / columnas
function coralDedos(ctx, x, yBase, s, col, colOsc) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  const C1 = col || T.fosil, C2 = colOsc || T.fosilOsc;
  const cols = [[-34, 62, 15], [-8, 86, 17], [18, 70, 15], [42, 48, 13]];
  for (const [dx, h, w] of cols) {
    ctx.beginPath(); rr(ctx, dx - w, -h, w * 2, h + 8, w);
    fs(ctx, C1, 5.5);
  }
  ell(ctx, 2, 4, 56, 14, C2, 5.5);
  ctx.restore();
}

// un bloque de arrecife fosilizado saliendo de la tierra seca
function bloqueFosil(ctx, x, yBase, s, t) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  // la roca, baja y ancha, como un afloramiento
  ctx.beginPath();
  ctx.moveTo(-146, 14);
  ctx.lineTo(-126, -34);
  ctx.lineTo(-64, -52);
  ctx.lineTo(10, -56);
  ctx.lineTo(86, -44);
  ctx.lineTo(132, -12);
  ctx.lineTo(148, 16);
  ctx.closePath();
  fs(ctx, T.fosil, 6);
  // sombra del lado derecho
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-146, 14); ctx.lineTo(-126, -34); ctx.lineTo(-64, -52);
  ctx.lineTo(10, -56); ctx.lineTo(86, -44); ctx.lineTo(132, -12); ctx.lineTo(148, 16);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(151,129,79,0.42)';
  ctx.fillRect(40, -60, 130, 90);
  // estratos
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(151,129,79,0.7)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-150, -14 + i * 12); ctx.lineTo(152, -6 + i * 12); ctx.stroke();
  }
  ctx.restore();
  // los corales, ENCIMA de la roca y grandes, que es lo que hay que ver
  coralCerebro(ctx, -84, -40, 0.95, '#c4ab7d', T.fosilSombra);
  coralCuerno(ctx, 8, -48, 1.12, '#cdb488', T.fosilSombra, 5);
  coralDedos(ctx, 106, -36, 0.9, '#c4ab7d', T.fosilSombra);
  ctx.restore();
}

// ------------------------------------------------------------ vegetación
function cactusSeco(ctx, x, yBase, s) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  ctx.beginPath(); rr(ctx, -16, -150, 32, 150, 16); fs(ctx, T.cactus, 5.5);
  ctx.beginPath(); rr(ctx, -52, -104, 28, 72, 14); fs(ctx, T.cactus, 5.5);
  ctx.beginPath(); rr(ctx, 26, -126, 26, 86, 13); fs(ctx, T.cactus, 5.5);
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(28,16,48,0.3)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(-8, -138 + i * 28); ctx.lineTo(-8, -120 + i * 28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -138 + i * 28); ctx.lineTo(8, -120 + i * 28); ctx.stroke();
  }
  ctx.restore();
}

function matojo(ctx, x, yBase, s) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  ctx.lineWidth = 6; ctx.strokeStyle = T.seco; ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(i * 14, -38 - Math.abs(i) * 3); ctx.stroke();
  }
  ell(ctx, 0, -46, 42, 22, 'rgba(120,132,86,0.9)', 5);
  ctx.restore();
}

// ------------------------------------------------------------------- mar
// mar visto desde dentro, con rayos de luz
function rayosLuz(ctx, W, H, t) {
  ctx.save();
  ctx.globalAlpha = 0.16;
  for (let i = 0; i < 6; i++) {
    const x = (i * W) / 6 + Math.sin(t * 0.3 + i) * 24;
    ctx.beginPath();
    ctx.moveTo(x, -20); ctx.lineTo(x + 54, -20);
    ctx.lineTo(x + 150, H); ctx.lineTo(x + 20, H);
    ctx.closePath();
    ctx.fillStyle = '#eafaff'; ctx.fill();
  }
  ctx.restore();
}

function burbujas(ctx, W, H, t, n) {
  ctx.save();
  for (let i = 0; i < (n || 16); i++) {
    const ph = (t * 0.3 + i * 0.11) % 1;
    const x = (i * 131) % W + Math.sin(t + i) * 10;
    const y = H - ph * H * 0.9;
    ctx.globalAlpha = 0.5 * (1 - ph) + 0.18;
    ell(ctx, x, y, 5 + (i % 4) * 2.4, 5 + (i % 4) * 2.4, 'rgba(234,250,255,0.85)', 3);
  }
  ctx.restore();
}

// superficie de agua vista desde abajo
function superficie(ctx, W, y, t) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, y);
  for (let x = 0; x <= W; x += 18) {
    ctx.lineTo(x, y + Math.sin(x * 0.03 + t * 1.6) * 9);
  }
  ctx.lineTo(W, -40); ctx.lineTo(0, -40); ctx.closePath();
  ctx.fillStyle = 'rgba(180,240,252,0.5)'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(223,243,247,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, y);
  for (let x = 0; x <= W; x += 18) ctx.lineTo(x, y + Math.sin(x * 0.03 + t * 1.6) * 9);
  ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------- mapa de la bahía (cenital)
// k=0 bahía abierta al mar; k=1 salida cerrada por el sedimento
function bahiaCenital(ctx, W, H, k, t, opt = {}) {
  const yC = 640, hC = 160;           // canal
  ctx.fillStyle = T.tierra; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 3; ctx.strokeStyle = T.tierraOsc;
  for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(0, i * 84); ctx.lineTo(W, i * 84 - 30); ctx.stroke(); }
  ctx.restore();

  // mar abierto: toda la franja derecha
  ctx.beginPath();
  rr(ctx, 592, -20, W + 40 - 592, H + 40, 0);
  fs(ctx, T.marProf, 6);

  // la bahía
  ctx.beginPath();
  ctx.ellipse(286, yC, 224, 198, 0, 0, Math.PI * 2);
  fs(ctx, T.mar, 6);

  // el canal que las une
  ctx.beginPath(); rr(ctx, 470, yC - hC / 2, 140, hC, 14);
  fs(ctx, T.mar, 6);

  // el delta de sedimento, en abanico, que va tapando el canal
  if (k > 0.02) {
    ctx.save();
    ctx.beginPath(); rr(ctx, 466, yC - hC / 2 - 4, 150, hC + 8, 14); ctx.clip();
    ctx.beginPath();
    ctx.moveTo(540, yC - hC / 2 - 10);
    ctx.lineTo(540 - 150 * k, yC + hC / 2 + 10);
    ctx.lineTo(540 + 150 * k, yC + hC / 2 + 10);
    ctx.closePath();
    fs(ctx, T.polvo, 0);
    ctx.restore();
    // borde del delta
    ctx.save();
    ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(Math.max(470, 540 - 150 * k), yC + hC / 2);
    ctx.lineTo(540, yC - hC / 2 - 6);
    ctx.lineTo(Math.min(610, 540 + 150 * k), yC + hC / 2);
    ctx.stroke();
    ctx.restore();
  }
}

// el río que baja cargado de sedimento
function rioSedimento(ctx, x0, y0, x1, y1, t, s) {
  ctx.save();
  ctx.lineWidth = (s || 1) * 30; ctx.strokeStyle = T.polvo; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2 + 40, (y0 + y1) / 2, x1, y1);
  ctx.stroke();
  ctx.lineWidth = (s || 1) * 30 + 8; ctx.strokeStyle = OUT;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2 + 40, (y0 + y1) / 2, x1, y1);
  ctx.stroke();
  ctx.lineWidth = (s || 1) * 30; ctx.strokeStyle = T.polvo;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2 + 40, (y0 + y1) / 2, x1, y1);
  ctx.stroke();
  // granos arrastrados, siguiendo la curva real
  const cx = (x0 + x1) / 2 + 40, cy = (y0 + y1) / 2;
  for (let i = 0; i < 8; i++) {
    const u = (t * 0.45 + i * 0.125) % 1, v = 1 - u;
    const mx = v * v * x0 + 2 * v * u * cx + u * u * x1;
    const my = v * v * y0 + 2 * v * u * cy + u * u * y1;
    ell(ctx, mx, my, 6.5, 6.5, T.tierraSeca, 3);
  }
  ctx.restore();
}

// ----------------------------------------------------------- documentos
// hoja de mapa geológico
function hojaGeologica(ctx, x, y, s, t, titulo, sub) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.38)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
  ctx.beginPath(); rr(ctx, -180, -230, 360, 460, 12);
  fs(ctx, '#f4ecd8', 0);
  ctx.restore();
  ctx.beginPath(); rr(ctx, -180, -230, 360, 460, 12);
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
  // manchas de unidades geológicas
  const manchas = [
    [-96, -130, 72, 52, '#cfa45f'], [28, -150, 96, 60, '#9fc08a'],
    [-58, -34, 110, 66, '#7fb6c4'], [66, 20, 78, 52, '#d28a86'],
    [-104, 76, 86, 58, '#c2b07e'], [46, 128, 92, 54, '#9a8fc0'],
  ];
  for (const [mx, my, mw, mh, c] of manchas) {
    ctx.beginPath(); ell(ctx, mx, my, mw / 2, mh / 2, c, 4);
  }
  // el punto del arrecife
  const pulso = 1 + Math.sin(t * 3.4) * 0.14;
  ctx.save(); ctx.translate(-58, -34); ctx.scale(pulso, pulso);
  ell(ctx, 0, 0, 16, 16, '#d4493f', 5);
  ctx.restore();
  // cuadrícula
  ctx.save();
  ctx.beginPath(); rr(ctx, -180, -230, 360, 460, 12); ctx.clip();
  ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(28,16,48,0.2)';
  for (let gx = -180; gx <= 180; gx += 45) { ctx.beginPath(); ctx.moveTo(gx, -230); ctx.lineTo(gx, 230); ctx.stroke(); }
  for (let gy = -230; gy <= 230; gy += 45) { ctx.beginPath(); ctx.moveTo(-180, gy); ctx.lineTo(180, gy); ctx.stroke(); }
  ctx.restore();
  // cajetín
  ctx.beginPath(); rr(ctx, -180, 164, 360, 66, 0);
  fs(ctx, 'rgba(244,236,216,0.98)', 5);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#23306b'; ctx.font = '700 30px Poppins';
  ctx.fillText(titulo || 'HOJA DE JIMANÍ', 0, 186);
  ctx.fillStyle = '#5a4a3a'; ctx.font = '700 22px Poppins';
  ctx.fillText(sub || 'Servicio Geológico Nacional', 0, 214);
  ctx.restore();
}

// ficha de artículo académico
function fichaPaper(ctx, x, y, s, lineas, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = 420, h = 54 + lineas.length * 50;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.34)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.beginPath(); rr(ctx, -w / 2, -h / 2, w, h, 20);
  fs(ctx, opt.bg || 'rgba(246,240,226,0.97)', 0);
  ctx.restore();
  ctx.beginPath(); rr(ctx, -w / 2, -h / 2, w, h, 20);
  ctx.lineWidth = 5.5; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lineas.forEach((l, i) => {
    ctx.font = `700 ${i === 0 ? 32 : 26}px Poppins`;
    ctx.fillStyle = i === 0 ? '#23306b' : '#4a3d2e';
    ctx.fillText(l, 0, -h / 2 + 44 + i * 50);
  });
  ctx.restore();
}

// bota pisando el coral fósil
function bota(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // caña
  ctx.beginPath(); rr(ctx, -46, -96, 92, 80, 14); fs(ctx, '#8a5c34', 6);
  ctx.beginPath(); rr(ctx, -48, -100, 96, 20, 9); fs(ctx, '#6b4a2e', 6);
  // pie
  ctx.beginPath();
  ctx.moveTo(-46, -22);
  ctx.lineTo(44, -22);
  ctx.quadraticCurveTo(82, -12, 100, 8);
  ctx.lineTo(-52, 8);
  ctx.closePath();
  fs(ctx, '#7a5636', 6);
  // suela
  ctx.beginPath(); rr(ctx, -58, 6, 164, 24, 11); fs(ctx, '#2e2620', 6);
  ctx.fillStyle = '#52473d';
  for (let i = 0; i < 7; i++) { ctx.beginPath(); rr(ctx, -48 + i * 22, 11, 13, 15, 4); ctx.fill(); }
  // cordones
  ctx.lineWidth = 5.5; ctx.strokeStyle = '#efdcb4'; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-28, -76 + i * 17); ctx.lineTo(26, -70 + i * 17); ctx.stroke();
  }
  // polvo
  ctx.save();
  const pf = (t * 1.1) % 1;
  ctx.globalAlpha = 0.5 * (1 - pf);
  ell(ctx, -74 - pf * 26, 14 - pf * 16, 16 + pf * 12, 9 + pf * 6, T.polvo, 0);
  ell(ctx, 112 + pf * 24, 12 - pf * 14, 14 + pf * 10, 8 + pf * 5, T.polvo, 0);
  ctx.restore();
  ctx.restore();
}

module.exports = {
  T, grad, cieloDesierto, cieloSubmarino, solDuro, sueloSeco, polvillo,
  coralCuerno, coralCerebro, coralDedos, bloqueFosil,
  cactusSeco, matojo, rayosLuz, burbujas, superficie,
  bahiaCenital, rioSedimento, hojaGeologica, fichaPaper, bota,
};
