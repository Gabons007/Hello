'use strict';
// Objetos para el dato de Belie Belcan / San Miguel: altar de campo, ofrendas,
// velones, botellas, tabaco. Ambiente de fiesta de santo, con respeto: luz
// calida de velas, nada de estetica de miedo.
const A = require('./art.js');
const { C, rr, fs, ell } = A;

const B = {
  verde: '#2f8f58',
  verdeOsc: '#1c6038',
  rojo: '#c9402f',
  rojoOsc: '#8e2a1d',
  oro: '#d9a334',
  oroClaro: '#f0c35c',
  ron: '#b5751f',
  ronClaro: '#e0a84a',
  vidrio: 'rgba(222,236,240,0.55)',
  tela: '#f3e7cd',
  telaSombra: '#d8c7a4',
  madera: '#9a6a3f',
  maderaOsc: '#6b4727',
  llama: '#ffb547',
  marco: '#c99a4e',
  papel: '#f6efdd',
};

// ---------------------------------------------------------- mesa de altar
function mesaAltar(ctx, x, yBase, s, opt = {}) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  ell(ctx, 0, 6, 180, 16, 'rgba(28,16,48,0.3)', 0);
  // patas
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); rr(ctx, sgn * 128 - 11, -96, 22, 100, 7); fs(ctx, B.maderaOsc, 5);
  }
  // tablero
  ctx.beginPath(); rr(ctx, -162, -116, 324, 26, 9); fs(ctx, B.madera, 5);
  // mantel
  ctx.beginPath();
  ctx.moveTo(-170, -118); ctx.lineTo(170, -118); ctx.lineTo(160, -34);
  for (let i = 3; i >= -3; i--) ctx.quadraticCurveTo(i * 26 + 13, -22, i * 26, -32);
  ctx.lineTo(-160, -34); ctx.closePath();
  fs(ctx, opt.mantel || B.tela, 5);
  // franja de los colores del misterio
  if (opt.franja !== false) {
    ctx.save();
    ctx.beginPath(); rr(ctx, -168, -92, 336, 16, 4); ctx.clip();
    ctx.fillStyle = B.verde; ctx.fillRect(-168, -92, 168, 16);
    ctx.fillStyle = B.rojo; ctx.fillRect(0, -92, 168, 16);
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------------------------------- botella
function botella(ctx, x, yBase, s, opt = {}) {
  const dorado = opt.tipo !== 'blanco';
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  ell(ctx, 0, 2, 26, 7, 'rgba(28,16,48,0.25)', 0);
  // cuerpo
  ctx.beginPath();
  ctx.moveTo(-24, 0); ctx.lineTo(-24, -58);
  ctx.quadraticCurveTo(-24, -74, -9, -84);
  ctx.lineTo(-9, -112); ctx.lineTo(9, -112); ctx.lineTo(9, -84);
  ctx.quadraticCurveTo(24, -74, 24, -58); ctx.lineTo(24, 0); ctx.closePath();
  fs(ctx, dorado ? 'rgba(196,124,40,0.92)' : 'rgba(226,236,238,0.9)', 5);
  // liquido
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-20, -4); ctx.lineTo(-20, -56);
  ctx.quadraticCurveTo(-20, -70, -6, -80); ctx.lineTo(6, -80);
  ctx.quadraticCurveTo(20, -70, 20, -56); ctx.lineTo(20, -4); ctx.closePath();
  ctx.fillStyle = dorado ? B.ron : 'rgba(240,248,250,0.75)'; ctx.fill();
  ctx.restore();
  // brillo
  ctx.beginPath(); rr(ctx, -15, -52, 7, 36, 3.5); fs(ctx, 'rgba(255,255,255,0.4)', 0);
  // tapa y etiqueta
  ctx.beginPath(); rr(ctx, -11, -120, 22, 12, 4); fs(ctx, dorado ? B.oro : '#b9c4c8', 4);
  ctx.beginPath(); rr(ctx, -19, -44, 38, 26, 5); fs(ctx, B.papel, 4);
  ctx.beginPath(); rr(ctx, -13, -38, 26, 5, 2.5); fs(ctx, dorado ? B.oro : '#9aa6ab', 0);
  ctx.beginPath(); rr(ctx, -13, -29, 18, 4, 2); fs(ctx, 'rgba(28,16,48,0.35)', 0);
  ctx.restore();
}

// ----------------------------------------------------- velon en su vaso
function velon(ctx, x, yBase, s, t, col) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  ell(ctx, 0, 2, 20, 6, 'rgba(28,16,48,0.25)', 0);
  ctx.beginPath(); rr(ctx, -17, -62, 34, 62, 6); fs(ctx, col, 5);
  ctx.beginPath(); rr(ctx, -11, -54, 8, 38, 4); fs(ctx, 'rgba(255,255,255,0.3)', 0);
  // cera y llama
  ctx.beginPath(); ell(ctx, 0, -62, 17, 6, '#f6ecd2', 4);
  const fl = 1 + Math.sin(t * 7.4 + x * 0.1) * 0.15;
  ctx.save(); ctx.translate(0, -64); ctx.scale(1, fl);
  ctx.save(); ctx.shadowColor = 'rgba(255,186,80,0.95)'; ctx.shadowBlur = 26;
  ctx.beginPath(); ctx.ellipse(0, -11, 7.5, 15, 0, 0, Math.PI * 2); fs(ctx, B.llama, 0);
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, -8, 3.4, 7.5, 0, 0, Math.PI * 2); fs(ctx, '#fff3c6', 0);
  ctx.restore();
  ctx.restore();
}

// --------------------------------------------------------- tabaco y humo
function tabaco(ctx, x, y, s, t, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.rotate(opt.rot == null ? -0.12 : opt.rot);
  ctx.beginPath(); rr(ctx, -46, -11, 92, 22, 10); fs(ctx, '#7d4f2a', 5);
  ctx.beginPath(); rr(ctx, 22, -11, 24, 22, 9); fs(ctx, '#5e3a1e', 4);
  ctx.beginPath(); ell(ctx, -46, 0, 7, 10, '#e4a95c', 4);
  if (opt.brasa !== false) {
    ctx.save(); ctx.shadowColor = 'rgba(255,120,40,0.9)'; ctx.shadowBlur = 16;
    ctx.beginPath(); ell(ctx, -47, 0, 5, 8, '#ff7b32', 0); ctx.restore();
  }
  ctx.restore();
  if (opt.humo !== false) humo(ctx, -52, -14, 1, t);
  ctx.restore();
}

function humo(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 5; i++) {
    const k = ((t * 0.42 + i * 0.2) % 1);
    const yy = -k * 120;
    ctx.globalAlpha = 0.3 * (1 - k);
    ctx.beginPath();
    ctx.ellipse(Math.sin(k * 5 + i) * 18, yy, 14 + k * 20, 10 + k * 14, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#e8ddf5'; ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------- estampa de San Miguel
// Figura alada con espada en alto, de frente, serena. Sin caricatura.
function estampa(ctx, x, yBase, s, opt = {}) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  const w = 180, h = 236;
  // marco
  ctx.beginPath(); rr(ctx, -w / 2 - 10, -h - 10, w + 20, h + 20, 14); fs(ctx, B.marco, 5);
  ctx.beginPath(); rr(ctx, -w / 2, -h, w, h, 8); fs(ctx, '#2a1d52', 4);
  ctx.save();
  ctx.beginPath(); rr(ctx, -w / 2, -h, w, h, 8); ctx.clip();
  // resplandor
  const g = ctx.createRadialGradient(0, -h * 0.58, 6, 0, -h * 0.58, 130);
  g.addColorStop(0, 'rgba(255,221,140,0.75)'); g.addColorStop(1, 'rgba(255,221,140,0)');
  ctx.fillStyle = g; ctx.fillRect(-w / 2, -h, w, h);
  // alas
  for (const sgn of [-1, 1]) {
    ctx.save(); ctx.translate(sgn * 34, -h * 0.62); ctx.scale(sgn, 1);
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.quadraticCurveTo(54, 6, 62, -52);
    ctx.quadraticCurveTo(34, -30, 4, -24);
    ctx.closePath();
    fs(ctx, '#f4ead4', 4.5);
    ctx.restore();
  }
  // tunica
  ctx.beginPath();
  ctx.moveTo(-30, -16); ctx.lineTo(-16, -112); ctx.lineTo(16, -112); ctx.lineTo(30, -16);
  ctx.closePath(); fs(ctx, B.verde, 4.5);
  ctx.beginPath(); rr(ctx, -20, -108, 40, 16, 6); fs(ctx, B.rojo, 0);
  // brazo y espada en alto
  ctx.beginPath(); rr(ctx, 14, -126, 15, 44, 7); fs(ctx, C.skin[1], 4.5);
  ctx.save(); ctx.translate(24, -128); ctx.rotate(0.2);
  ctx.beginPath(); rr(ctx, -4, -64, 8, 64, 3); fs(ctx, '#dfe6ee', 4);
  ctx.beginPath(); rr(ctx, -16, -4, 32, 8, 4); fs(ctx, B.oro, 4);
  ctx.restore();
  // cabeza y halo
  ctx.beginPath(); ctx.arc(0, -134, 30, 0, Math.PI * 2);
  ctx.lineWidth = 5; ctx.strokeStyle = B.oroClaro; ctx.stroke();
  A.head(ctx, { x: 0, y: -132, s: 0.52, skin: C.skin[1], hair: '#3a2018', hairStyle: 'short', mood: 'calm' });
  ctx.restore();
  // chapita
  if (opt.pie !== false) {
    ctx.beginPath(); rr(ctx, -62, -26, 124, 24, 10); fs(ctx, B.papel, 4);
    ctx.font = '700 19px Poppins'; ctx.fillStyle = '#2a1d52';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(opt.texto || 'SAN MIGUEL', 0, -13);
  }
  ctx.restore();
}

// ------------------------------------------------------- marcas si / no
function cruzNo(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = 'rgba(224,74,74,0.8)'; ctx.shadowBlur = 18;
  ctx.lineWidth = 13; ctx.strokeStyle = '#e04a4a'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(30, 30);
  ctx.moveTo(30, -30); ctx.lineTo(-30, 30); ctx.stroke();
  ctx.restore(); ctx.restore();
}

function checkSi(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = 'rgba(70,200,120,0.8)'; ctx.shadowBlur = 18;
  ctx.lineWidth = 13; ctx.strokeStyle = '#4ec97d'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-32, 2); ctx.lineTo(-10, 26); ctx.lineTo(34, -28); ctx.stroke();
  ctx.restore(); ctx.restore();
}

// ------------------------------------------------------------ calendario
function calendario(ctx, x, yBase, s, dia, mes) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  const w = 210, h = 240;
  ctx.beginPath(); rr(ctx, -w / 2, -h, w, h, 16); fs(ctx, B.papel, 5);
  ctx.beginPath(); rr(ctx, -w / 2, -h, w, 58, 16); fs(ctx, B.rojo, 5);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 30px Poppins'; ctx.fillStyle = '#ffffff';
  ctx.fillText(mes, 0, -h + 30);
  ctx.font = '700 104px Poppins'; ctx.fillStyle = '#2a1d52';
  ctx.fillText(dia, 0, -h + 128);
  ctx.font = '700 22px Poppins'; ctx.fillStyle = '#6b5a8a';
  ctx.fillText('SAN MIGUEL', 0, -h + 196);
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); rr(ctx, sgn * 56 - 7, -h - 16, 14, 26, 7); fs(ctx, '#9aa2b1', 4);
  }
  ctx.restore();
}

// --------------------------------------------- periodico con una tachadura
function periodicoNo(ctx, x, yBase, s, t) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s); ctx.rotate(-0.05);
  const w = 250, h = 180;
  ctx.beginPath(); rr(ctx, -w / 2, -h, w, h, 8); fs(ctx, B.papel, 5);
  ctx.fillStyle = '#2a1d52'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 26px Poppins'; ctx.fillText('LA PRENSA', 0, -h + 28);
  ctx.fillStyle = '#9b93ad';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); rr(ctx, -w / 2 + 18, -h + 52 + i * 22, w - 36 - (i % 2) * 40, 10, 5); ctx.fill(); }
  ctx.restore();
  cruzNo(ctx, x, yBase - 90 * s, 1.5 * s);
}

// ------------------------------- puente del Atlantico: Africa -> la isla
function puenteAfrica(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // Africa, a la derecha
  ctx.beginPath();
  ctx.moveTo(150, -110); ctx.quadraticCurveTo(250, -120, 262, -40);
  ctx.quadraticCurveTo(238, 30, 196, 104); ctx.quadraticCurveTo(166, 60, 150, -10);
  ctx.quadraticCurveTo(136, -60, 150, -110); ctx.closePath();
  fs(ctx, '#4e9169', 5);
  // la isla, a la izquierda
  ctx.save(); ctx.translate(-152, -14); ctx.scale(0.72, 0.72);
  ctx.beginPath();
  ctx.moveTo(-230, 10);
  ctx.quadraticCurveTo(-180, -52, -70, -46);
  ctx.quadraticCurveTo(10, -72, 120, -44);
  ctx.quadraticCurveTo(206, -56, 236, -8);
  ctx.quadraticCurveTo(190, 46, 96, 40);
  ctx.quadraticCurveTo(10, 72, -86, 52);
  ctx.quadraticCurveTo(-186, 62, -230, 10);
  ctx.closePath(); fs(ctx, '#4e9169', 8);
  ctx.restore();
  // flecha
  const k = (t * 0.5) % 1;
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(255,216,77,0.9)'; ctx.setLineDash([16, 14]);
  ctx.lineDashOffset = -k * 60;
  ctx.beginPath(); ctx.moveTo(130, -12); ctx.quadraticCurveTo(-10, -96, -120, -26); ctx.stroke();
  ctx.setLineDash([]);
  ctx.save(); ctx.translate(-120, -26); ctx.rotate(2.5);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(24, -11); ctx.lineTo(24, 11); ctx.closePath();
  fs(ctx, '#ffd84d', 0); ctx.restore();
  ctx.restore();
}

// ----------------------------------------------- panel con marco (diagrama)
function panel(ctx, x, y, w, h, opt = {}) {
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 18);
  fs(ctx, opt.bg || 'rgba(26,17,58,0.9)', 5);
}

// ------------------------------------------------------------- vaso de ron
function vaso(ctx, x, yBase, s, nivel) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  ell(ctx, 0, 2, 22, 6, 'rgba(28,16,48,0.25)', 0);
  ctx.beginPath();
  ctx.moveTo(-20, 0); ctx.lineTo(-23, -56); ctx.lineTo(23, -56); ctx.lineTo(20, 0); ctx.closePath();
  fs(ctx, B.vidrio, 5);
  const n = nivel == null ? 0.6 : nivel;
  if (n > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-20, 0); ctx.lineTo(-23, -56); ctx.lineTo(23, -56); ctx.lineTo(20, 0); ctx.closePath();
    ctx.clip();
    ctx.fillStyle = B.ron; ctx.fillRect(-24, -56 * n, 48, 56 * n + 2);
    ctx.restore();
  }
  ctx.restore();
}

// chorro de ron cayendo
function chorro(ctx, x, y0, y1, w) {
  ctx.beginPath(); rr(ctx, x - w / 2, y0, w, y1 - y0, w / 2);
  fs(ctx, B.ronClaro, 0);
}

module.exports = {
  B, mesaAltar, botella, velon, tabaco, humo, estampa, cruzNo, checkSi,
  calendario, periodicoNo, puenteAfrica, panel, vaso, chorro,
};
