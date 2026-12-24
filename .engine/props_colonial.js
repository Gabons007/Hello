'use strict';
// Decorados de la saga de leyendas: Zona Colonial de Santo Domingo,
// calle Las Damas y Panteón Nacional. Mismo lenguaje plano que props.js.
const { C, rr, fs, ell, OUT } = require('./art.js');
const P = require('./props.js');

const STONE = '#3a2d63';
const STONE2 = '#2e2450';
const STONE3 = '#473a74';
const FLOOR = '#2a2049';
const FLOOR2 = '#352a5c';
const GOLD = '#e8c06a';

// ---------------------------------------------------------------- fondos
function nocheInterior(ctx, W, H) {
  ctx.fillStyle = P.grad(ctx, 0, 0, 0, H, [[0, '#191134'], [0.55, '#241a46'], [1, '#160f2e']]);
  ctx.fillRect(0, 0, W, H);
}

function nocheCalle(ctx, W, H) {
  ctx.fillStyle = P.grad(ctx, 0, 0, 0, H, [[0, '#120c2b'], [0.5, '#1e1540'], [1, '#2a1f4e']]);
  ctx.fillRect(0, 0, W, H);
}

function diaCalido(ctx, W, H) {
  ctx.fillStyle = P.grad(ctx, 0, 0, 0, H, [[0, '#4e86c4'], [0.5, '#9ac4e4'], [1, '#f0dcb4']]);
  ctx.fillRect(0, 0, W, H);
}

// bóveda de cañón con nervios, al fondo de los interiores
function boveda(ctx, W, yBase, opt = {}) {
  const cx = W / 2;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-40, yBase);
  ctx.quadraticCurveTo(cx, -220, W + 40, yBase);
  ctx.lineTo(W + 40, -60); ctx.lineTo(-40, -60); ctx.closePath();
  fs(ctx, opt.col || STONE2, 0);
  ctx.beginPath();
  ctx.moveTo(-40, yBase);
  ctx.quadraticCurveTo(cx, -220, W + 40, yBase);
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
  // nervios
  ctx.lineWidth = 3; ctx.strokeStyle = opt.rib || 'rgba(140,120,200,0.33)';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 150, yBase);
    ctx.quadraticCurveTo(cx + i * 46, -140, cx, -200);
    ctx.stroke();
  }
  ctx.restore();
}

// suelo en perspectiva con rejilla
function sueloRejilla(ctx, W, H, y, t, opt = {}) {
  ctx.beginPath(); ctx.rect(0, y, W, H - y);
  fs(ctx, opt.col || FLOOR, 0);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, y, W, H - y); ctx.clip();
  ctx.strokeStyle = opt.line || 'rgba(150,130,215,0.22)'; ctx.lineWidth = 2.5;
  const cx = W / 2;
  for (let i = -9; i <= 9; i++) {
    ctx.beginPath(); ctx.moveTo(cx + i * 36, y); ctx.lineTo(cx + i * 300, H + 40); ctx.stroke();
  }
  for (let k = 1; k < 9; k++) {
    const yy = y + Math.pow(k / 9, 2.1) * (H - y) * 1.5;
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
  }
  ctx.restore();
}

// adoquines de la calle colonial
function adoquines(ctx, W, H, y) {
  ctx.beginPath(); ctx.rect(0, y, W, H - y); fs(ctx, '#392c5e', 0);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, y, W, H - y); ctx.clip();
  for (let r = 0; r < 14; r++) {
    const yy = y + Math.pow(r / 13, 1.9) * (H - y) * 1.35;
    const hh = 8 + r * 5;
    const off = (r % 2) * 40;
    for (let c = -2; c < 12; c++) {
      ctx.beginPath();
      rr(ctx, c * (74 + r * 5) + off - 60, yy, 66 + r * 5, hh, 7);
      fs(ctx, r % 2 ? '#3b2d60' : '#342852', 2);
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- piezas
function columna(ctx, x, yTop, yBase, w, opt = {}) {
  ctx.beginPath(); rr(ctx, x - w / 2, yTop, w, yBase - yTop, 4);
  fs(ctx, opt.col || STONE3, 5);
  // estrías
  ctx.strokeStyle = 'rgba(20,12,40,0.3)'; ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * w * 0.26, yTop + 12); ctx.lineTo(x + i * w * 0.26, yBase - 10); ctx.stroke();
  }
  // capitel y basa
  ctx.beginPath(); rr(ctx, x - w * 0.78, yTop - 22, w * 1.56, 26, 6); fs(ctx, opt.cap || '#574781', 5);
  ctx.beginPath(); rr(ctx, x - w * 0.72, yBase - 6, w * 1.44, 22, 6); fs(ctx, opt.cap || '#574781', 5);
}

// puerta doble de madera con dos hojas; open 0..1
function puertaDoble(ctx, x, yBase, w, h, open, opt = {}) {
  const hw = w / 2;
  // hueco oscuro detrás
  ctx.beginPath(); rr(ctx, x - hw, yBase - h, w, h, 10);
  fs(ctx, opt.hueco || '#0d0820', 0);
  if (open > 0.02) {
    const g = ctx.createLinearGradient(x, yBase - h, x, yBase);
    g.addColorStop(0, `rgba(255,228,160,${0.55 * open})`);
    g.addColorStop(1, `rgba(255,205,120,${0.12 * open})`);
    ctx.fillStyle = g; ctx.fill();
  }
  for (const sgn of [-1, 1]) {
    const k = 1 - open * 0.86;
    ctx.save();
    ctx.translate(x + sgn * hw, yBase);
    ctx.scale(k, 1);
    ctx.beginPath(); rr(ctx, sgn < 0 ? 0 : -hw, -h, hw, h, 8);
    fs(ctx, opt.wood || '#a9763f', 6);
    ctx.strokeStyle = 'rgba(40,22,10,0.45)'; ctx.lineWidth = 4;
    for (let i = 1; i < 4; i++) {
      const px = (sgn < 0 ? 0 : -hw) + hw * i / 4;
      ctx.beginPath(); ctx.moveTo(px, -h + 12); ctx.lineTo(px, -12); ctx.stroke();
    }
    ctx.restore();
  }
  // marco
  ctx.beginPath(); rr(ctx, x - hw - 12, yBase - h - 12, w + 24, h + 12, 10);
  ctx.lineWidth = 7; ctx.strokeStyle = opt.marco || '#5d4c88'; ctx.stroke();
}

// lápida de pared con nombre opcional
function lapida(ctx, x, y, w, h, opt = {}) {
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 10);
  fs(ctx, opt.col || '#514278', 5);
  ctx.beginPath(); rr(ctx, x - w / 2 + 9, y - h / 2 + 9, w - 18, h - 18, 7);
  fs(ctx, opt.inner || '#5b4b86', 0);
  // cruz
  ctx.strokeStyle = 'rgba(232,214,255,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - h / 2 + 20); ctx.lineTo(x, y - h / 2 + 44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 12, y - h / 2 + 31); ctx.lineTo(x + 12, y - h / 2 + 31); ctx.stroke();
  if (opt.name) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lines = opt.name.split('\n');
    const sz = opt.size || 21;
    ctx.font = `700 ${sz}px Poppins`;
    lines.forEach((ln, i) => {
      ctx.fillStyle = opt.fg || '#f4ecff';
      ctx.fillText(ln, x, y + 2 + (i - (lines.length - 1) / 2) * (sz + 6));
    });
  } else {
    ctx.strokeStyle = 'rgba(232,214,255,0.35)'; ctx.lineWidth = 4;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x - w * 0.27, y + 6 + i * 18); ctx.lineTo(x + w * 0.27, y + 6 + i * 18); ctx.stroke();
    }
  }
  if (opt.glow) {
    ctx.save();
    ctx.shadowColor = 'rgba(255,216,77,0.9)'; ctx.shadowBlur = 26;
    ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 10);
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,216,77,0.95)'; ctx.stroke();
    ctx.restore();
  }
}

// llama eterna sobre pebetero; k 0..1 intensidad
function llama(ctx, x, yBase, s, t, k) {
  k = k == null ? 1 : k;
  // pebetero
  ctx.beginPath(); rr(ctx, x - 26 * s, yBase - 26 * s, 52 * s, 30 * s, 8 * s); fs(ctx, '#6b5a2f', 5 * s);
  ctx.beginPath(); rr(ctx, x - 13 * s, yBase - 2 * s, 26 * s, 16 * s, 6 * s); fs(ctx, '#55471f', 5 * s);
  if (k <= 0.02) return;
  const fl = (1 + Math.sin(t * 9) * 0.1) * k;
  ctx.save();
  ctx.shadowColor = `rgba(255,190,80,${0.85 * k})`; ctx.shadowBlur = 50 * k;
  ctx.beginPath();
  ctx.moveTo(x, yBase - 30 * s - 72 * s * fl);
  ctx.quadraticCurveTo(x + 24 * s, yBase - 48 * s, x + 13 * s, yBase - 26 * s);
  ctx.quadraticCurveTo(x, yBase - 18 * s, x - 13 * s, yBase - 26 * s);
  ctx.quadraticCurveTo(x - 24 * s, yBase - 48 * s, x, yBase - 30 * s - 72 * s * fl);
  fs(ctx, `rgba(255,186,68,${0.95 * k})`, 0);
  ctx.beginPath();
  ctx.moveTo(x, yBase - 30 * s - 40 * s * fl);
  ctx.quadraticCurveTo(x + 12 * s, yBase - 42 * s, x, yBase - 24 * s);
  ctx.quadraticCurveTo(x - 12 * s, yBase - 42 * s, x, yBase - 30 * s - 40 * s * fl);
  fs(ctx, `rgba(255,243,190,${0.95 * k})`, 0);
  ctx.restore();
}

// lámpara colgante del techo; k 0..1
function lampara(ctx, x, yTop, s, t, k) {
  k = k == null ? 1 : k;
  ctx.strokeStyle = '#4a3c72'; ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.moveTo(x, yTop); ctx.lineTo(x, yTop + 110 * s); ctx.stroke();
  ctx.save();
  if (k > 0.02) { ctx.shadowColor = `rgba(255,214,120,${0.9 * k})`; ctx.shadowBlur = 60 * k; }
  ctx.beginPath();
  ctx.moveTo(x - 58 * s, yTop + 190 * s);
  ctx.lineTo(x - 26 * s, yTop + 112 * s);
  ctx.lineTo(x + 26 * s, yTop + 112 * s);
  ctx.lineTo(x + 58 * s, yTop + 190 * s);
  ctx.closePath();
  fs(ctx, k > 0.02 ? `rgba(255,208,112,${0.35 + 0.5 * k})` : '#4a3c72', 5 * s);
  ctx.restore();
  if (k > 0.02) {
    const g = ctx.createRadialGradient(x, yTop + 190 * s, 10, x, yTop + 190 * s, 420 * s);
    g.addColorStop(0, `rgba(255,214,130,${0.3 * k})`);
    g.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, yTop + 190 * s, 420 * s, 0, Math.PI * 2); ctx.fill();
  }
}

// fachada neoclásica del Panteón: frontón y columnas
function fachadaPanteon(ctx, x, yBase, s, opt = {}) {
  const w = 440 * s, h = 300 * s;
  ctx.save(); ctx.translate(x, yBase);
  // cuerpo
  ctx.beginPath(); rr(ctx, -w / 2, -h, w, h, 6); fs(ctx, opt.col || '#4b3c76', 6);
  // frontón
  ctx.beginPath();
  ctx.moveTo(-w / 2 - 16 * s, -h);
  ctx.lineTo(0, -h - 96 * s);
  ctx.lineTo(w / 2 + 16 * s, -h);
  ctx.closePath();
  fs(ctx, opt.ped || '#574781', 6);
  // cornisa
  ctx.beginPath(); rr(ctx, -w / 2 - 18 * s, -h - 10 * s, w + 36 * s, 20 * s, 5); fs(ctx, '#63518f', 5);
  // columnas
  for (let i = -2; i <= 2; i++) columna(ctx, i * 92 * s, -h + 24 * s, -4, 40 * s, { col: opt.colCol || '#5d4c8c' });
  // puerta
  ctx.restore();
  puertaDoble(ctx, x, yBase, 118 * s, 170 * s, opt.open || 0, { wood: '#a9763f' });
  // escalones
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    rr(ctx, x - (240 + i * 26) * s, yBase + i * 18 * s, (480 + i * 52) * s, 20 * s, 4);
    fs(ctx, i % 2 ? '#4a3b73' : '#54457f', 4);
  }
}

// fachada de restaurante con verja a medio bajar; down 0..1
function restaurante(ctx, x, yBase, s, down, opt = {}) {
  const w = 300 * s, h = 250 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 8); fs(ctx, opt.col || '#4a3771', 6);
  // toldo
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 14 * s, yBase - h + 44 * s);
  ctx.lineTo(x + w / 2 + 14 * s, yBase - h + 44 * s);
  ctx.lineTo(x + w / 2, yBase - h + 6 * s);
  ctx.lineTo(x - w / 2, yBase - h + 6 * s);
  ctx.closePath(); fs(ctx, '#b5453f', 5);
  // hueco
  const hx = x - w / 2 + 28 * s, hy = yBase - h + 70 * s, hw = w - 56 * s, hh = h - 86 * s;
  ctx.beginPath(); rr(ctx, hx, hy, hw, hh, 6); fs(ctx, '#19102f', 5);
  // verja
  const vh = hh * down;
  ctx.save();
  ctx.beginPath(); ctx.rect(hx, hy, hw, vh); ctx.clip();
  ctx.beginPath(); ctx.rect(hx, hy, hw, vh); fs(ctx, '#6d6080', 0);
  ctx.strokeStyle = 'rgba(25,16,47,0.6)'; ctx.lineWidth = 3;
  for (let yy = hy + 8 * s; yy < hy + vh; yy += 13 * s) {
    ctx.beginPath(); ctx.moveTo(hx, yy); ctx.lineTo(hx + hw, yy); ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath(); rr(ctx, hx, hy, hw, hh, 6); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke();
}

// casa colonial genérica de la calle
function casaColonial(ctx, x, yBase, s, opt = {}) {
  const w = 220 * s, h = (opt.h || 300) * s;
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 6);
  fs(ctx, opt.col || '#3b2d63', 6);
  // balcón
  ctx.beginPath(); rr(ctx, x - w * 0.36, yBase - h * 0.62, w * 0.72, 46 * s, 5);
  fs(ctx, '#2a2049', 5);
  ctx.strokeStyle = 'rgba(190,170,240,0.35)'; ctx.lineWidth = 3;
  for (let i = 1; i < 6; i++) {
    const px = x - w * 0.36 + w * 0.72 * i / 6;
    ctx.beginPath(); ctx.moveTo(px, yBase - h * 0.62 + 6 * s); ctx.lineTo(px, yBase - h * 0.62 + 40 * s); ctx.stroke();
  }
  // ventanas
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); rr(ctx, x + sgn * w * 0.2 - 26 * s, yBase - h * 0.32, 52 * s, 72 * s, 6);
    fs(ctx, opt.win || '#211845', 4);
  }
}

// farol de pared
function farol(ctx, x, y, s, t, k) {
  k = k == null ? 1 : k;
  ctx.strokeStyle = '#4a3c72'; ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.moveTo(x, y - 34 * s); ctx.lineTo(x, y - 10 * s); ctx.stroke();
  ctx.save();
  if (k > 0.02) { ctx.shadowColor = `rgba(255,206,110,${0.85 * k})`; ctx.shadowBlur = 36 * k; }
  ctx.beginPath(); rr(ctx, x - 17 * s, y - 10 * s, 34 * s, 42 * s, 7 * s);
  fs(ctx, k > 0.02 ? `rgba(255,208,120,${0.4 + 0.5 * k})` : '#3c3060', 4.5 * s);
  ctx.restore();
  if (k > 0.02) {
    const flick = 0.85 + Math.sin(t * 7) * 0.12;
    const g = ctx.createRadialGradient(x, y + 10 * s, 4, x, y + 10 * s, 200 * s);
    g.addColorStop(0, `rgba(255,206,120,${0.26 * k * flick})`);
    g.addColorStop(1, 'rgba(255,206,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y + 10 * s, 200 * s, 0, Math.PI * 2); ctx.fill();
  }
}

// la novia: de espaldas (back) o de frente
function novia(ctx, o) {
  const { x, y, s = 1 } = o;
  const back = !!o.back;
  const t = o.t || 0;
  const sway = Math.sin(t * 1.4) * 2 * s;
  ctx.save(); ctx.translate(sway, 0);
  ell(ctx, x, y + 4 * s, 54 * s, 12 * s, 'rgba(28,16,48,0.22)', 0);
  // falda
  ctx.beginPath();
  ctx.moveTo(x - 24 * s, y - 196 * s);
  ctx.quadraticCurveTo(x - 76 * s, y - 70 * s, x - 70 * s, y);
  ctx.lineTo(x + 70 * s, y);
  ctx.quadraticCurveTo(x + 76 * s, y - 70 * s, x + 24 * s, y - 196 * s);
  ctx.closePath();
  fs(ctx, o.dress || '#ded8ec', 5 * s);
  // pliegues
  ctx.strokeStyle = 'rgba(120,108,160,0.4)'; ctx.lineWidth = 3 * s;
  for (const dx of [-32, 0, 32]) {
    ctx.beginPath(); ctx.moveTo(x + dx * s * 0.5, y - 170 * s); ctx.lineTo(x + dx * s, y - 14 * s); ctx.stroke();
  }
  // torso
  ctx.beginPath(); rr(ctx, x - 30 * s, y - 262 * s, 60 * s, 76 * s, 18 * s);
  fs(ctx, o.dress || '#ded8ec', 5 * s);
  // cabeza
  const hy = y - 300 * s;
  if (back) {
    ctx.beginPath(); rr(ctx, x - 27 * s, hy - 30 * s, 54 * s, 66 * s, 22 * s);
    fs(ctx, '#2b1f3e', 5 * s);
  } else {
    ctx.beginPath(); rr(ctx, x - 27 * s, hy - 30 * s, 54 * s, 66 * s, 22 * s);
    fs(ctx, o.skin || '#e6dfd4', 5 * s);
    // ojos grandes, vacíos
    for (const sgn of [-1, 1]) {
      ell(ctx, x + sgn * 11 * s, hy - 2 * s, 9 * s, 10 * s, '#ffffff', 3.5 * s);
      ell(ctx, x + sgn * 11 * s, hy - 2 * s, 4.2 * s, 4.8 * s, OUT, 0);
    }
    ctx.lineWidth = 3 * s; ctx.strokeStyle = OUT; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, hy + 8 * s); ctx.lineTo(x - 4 * s, hy + 14 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 9 * s, hy + 24 * s); ctx.lineTo(x + 9 * s, hy + 24 * s); ctx.stroke();
  }
  // velo
  ctx.save();
  ctx.globalAlpha = 0.82;
  ctx.beginPath();
  ctx.moveTo(x - 34 * s, hy - 26 * s);
  ctx.quadraticCurveTo(x - 62 * s, y - 150 * s, x - 44 * s, y - 92 * s);
  ctx.lineTo(x + 44 * s, y - 92 * s);
  ctx.quadraticCurveTo(x + 62 * s, y - 150 * s, x + 34 * s, hy - 26 * s);
  ctx.quadraticCurveTo(x, hy - 50 * s, x - 34 * s, hy - 26 * s);
  ctx.closePath();
  fs(ctx, 'rgba(246,244,255,0.72)', 4 * s);
  ctx.restore();
  ctx.restore();
}

// el dueño del restaurante: bigote, camisa azul, delantal
function dueno(ctx, o) {
  const A = require('./art.js');
  A.person(ctx, Object.assign({
    skin: C.skin[2], shirt: '#3f6fa8', pants: '#2f3b57', shoe: '#4a3426',
    hairStyle: 'short', hair: '#1d1322',
  }, o));
  // delantal
  const s = o.s || 1, x = o.x, y = o.y;
  if (o.pose === 'run') return;
  const ty = y - 86 * s - 92 * s;
  ctx.beginPath(); rr(ctx, x - 30 * s, ty + 36 * s, 60 * s, 74 * s, 8 * s);
  fs(ctx, '#e8e2d2', 4.5 * s);
  // bigote
  const hy = ty - 58 * s + 30 * s;
  ctx.beginPath(); rr(ctx, x - 15 * s, hy + 17 * s, 30 * s, 8 * s, 4 * s);
  fs(ctx, '#1d1322', 0);
}

// retrato con marco (para el dato documentado)
function retrato(ctx, x, y, s, opt = {}) {
  const w = 230 * s, h = 270 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 12 * s);
  fs(ctx, opt.frame || '#b89150', 6);
  ctx.beginPath(); rr(ctx, x - w / 2 + 14 * s, y - h / 2 + 14 * s, w - 28 * s, h - 28 * s, 8 * s);
  fs(ctx, opt.bg || '#efe6cd', 5);
  ctx.save();
  ctx.beginPath(); rr(ctx, x - w / 2 + 14 * s, y - h / 2 + 14 * s, w - 28 * s, h - 28 * s, 8 * s);
  ctx.clip();
  // busto
  ctx.beginPath();
  ctx.moveTo(x - 72 * s, y + h / 2);
  ctx.quadraticCurveTo(x - 66 * s, y + 24 * s, x, y + 18 * s);
  ctx.quadraticCurveTo(x + 66 * s, y + 24 * s, x + 72 * s, y + h / 2);
  ctx.closePath(); fs(ctx, opt.cloth || '#5a4330', 5);
  // cara
  ctx.beginPath(); rr(ctx, x - 36 * s, y - 72 * s, 72 * s, 88 * s, 26 * s);
  fs(ctx, opt.skin || C.skin[0], 5);
  // pelo recogido
  ctx.beginPath(); rr(ctx, x - 40 * s, y - 80 * s, 80 * s, 34 * s, 16 * s); fs(ctx, '#2d1c2e', 0);
  ell(ctx, x, y - 92 * s, 17 * s, 15 * s, '#2d1c2e', 5);
  for (const sgn of [-1, 1]) {
    ell(ctx, x + sgn * 13 * s, y - 36 * s, 9 * s, 10 * s, '#ffffff', 3.5);
    ell(ctx, x + sgn * 13 * s, y - 36 * s, 4.4 * s, 5 * s, OUT, 0);
  }
  ctx.lineWidth = 3 * s; ctx.strokeStyle = OUT; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 11 * s, y - 6 * s); ctx.lineTo(x + 11 * s, y - 6 * s); ctx.stroke();
  ctx.restore();
}

// tarjeta de opción A/B ya votada
function tarjetaOpcion(ctx, x, y, w, letra, texto, opt = {}) {
  const h = 92;
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 18);
  fs(ctx, opt.bg || 'rgba(22,14,44,0.94)', 4);
  ctx.beginPath(); rr(ctx, x - w / 2 + 14, y - 28, 56, 56, 14);
  fs(ctx, opt.badge || '#d4493f', 0);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 36px Poppins'; ctx.fillStyle = '#ffffff';
  ctx.fillText(letra, x - w / 2 + 42, y + 1);
  ctx.textAlign = 'left';
  ctx.font = `700 ${opt.size || 28}px Poppins`;
  ctx.fillStyle = opt.fg || '#ffffff';
  ctx.fillText(texto, x - w / 2 + 86, y + 1);
  ctx.textAlign = 'center';
}

// rayos de luz desde una puerta abierta
function hazLuz(ctx, x, yTop, yBase, w, k) {
  if (k <= 0.01) return;
  ctx.save();
  const g = ctx.createLinearGradient(x, yTop, x, yBase + 180);
  g.addColorStop(0, `rgba(255,228,168,${0.5 * k})`);
  g.addColorStop(1, 'rgba(255,228,168,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, yTop); ctx.lineTo(x + w / 2, yTop);
  ctx.lineTo(x + w * 1.8, yBase + 180); ctx.lineTo(x - w * 1.8, yBase + 180);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------- piezas de la parte 4
// bandera dominicana: cuartel azul/rojo con cruz blanca
function bandera(ctx, x, y, s, t, opt = {}) {
  const w = 300 * s, h = 200 * s;
  const wave = (i) => Math.sin(t * 2.2 + i * 0.5) * 7 * s;
  ctx.save(); ctx.translate(x - w / 2, y - h / 2);
  // mastil
  ctx.beginPath(); rr(ctx, -16 * s, -26 * s, 12 * s, h + 90 * s, 6 * s); fs(ctx, '#6b5433', 5 * s);
  const quad = [['#2b3f8c', 0, 0], ['#c8372d', 1, 0], ['#c8372d', 0, 1], ['#2b3f8c', 1, 1]];
  for (const [col, cx, cy] of quad) {
    ctx.beginPath();
    ctx.moveTo(cx * w / 2, cy * h / 2 + wave(cx * 2));
    ctx.lineTo(cx * w / 2 + w / 2, cy * h / 2 + wave(cx * 2 + 1));
    ctx.lineTo(cx * w / 2 + w / 2, cy * h / 2 + h / 2 + wave(cx * 2 + 1));
    ctx.lineTo(cx * w / 2, cy * h / 2 + h / 2 + wave(cx * 2));
    ctx.closePath(); fs(ctx, col, 0);
  }
  // cruz blanca
  ctx.beginPath();
  ctx.moveTo(0, h / 2 - 15 * s + wave(0)); ctx.lineTo(w, h / 2 - 15 * s + wave(2));
  ctx.lineTo(w, h / 2 + 15 * s + wave(2)); ctx.lineTo(0, h / 2 + 15 * s + wave(0));
  ctx.closePath(); fs(ctx, '#ffffff', 0);
  ctx.beginPath(); rr(ctx, w / 2 - 15 * s, wave(1) - 2 * s, 30 * s, h + 4 * s, 0); fs(ctx, '#ffffff', 0);
  // contorno
  ctx.beginPath();
  ctx.moveTo(0, wave(0)); ctx.lineTo(w, wave(2)); ctx.lineTo(w, h + wave(2)); ctx.lineTo(0, h + wave(0));
  ctx.closePath(); ctx.lineWidth = 5 * s; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.restore();
  if (opt.aguja) {
    // aguja e hilo, para la escena de coserla
    ctx.strokeStyle = '#e8e2d2'; ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.1, y + h * 0.1);
    ctx.quadraticCurveTo(x + w * 0.34, y + h * 0.28, x + w * 0.52, y + h * 0.06);
    ctx.stroke();
  }
}

// barrilito de polvora con mecha
function polvora(ctx, x, yBase, s, opt = {}) {
  const w = 86 * s, h = 96 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 16 * s); fs(ctx, opt.col || '#4e3a22', 5 * s);
  ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 6 * s;
  for (const yy of [yBase - h * 0.72, yBase - h * 0.3]) {
    ctx.beginPath(); ctx.moveTo(x - w / 2 + 3 * s, yy); ctx.lineTo(x + w / 2 - 3 * s, yy); ctx.stroke();
  }
  ctx.strokeStyle = OUT; ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(x, yBase - h);
  ctx.quadraticCurveTo(x + 18 * s, yBase - h - 26 * s, x + 4 * s, yBase - h - 42 * s);
  ctx.stroke();
}

// reloj de pared con hora concreta
function reloj(ctx, x, y, s, hh, mm) {
  ell(ctx, x, y, 72 * s, 72 * s, '#efe6cd', 6 * s);
  ell(ctx, x, y, 60 * s, 60 * s, '#f7f1e2', 0);
  ctx.strokeStyle = OUT; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(x + Math.sin(a) * 52 * s, y - Math.cos(a) * 52 * s);
    ctx.lineTo(x + Math.sin(a) * 44 * s, y - Math.cos(a) * 44 * s);
    ctx.stroke();
  }
  const ah = (hh % 12 + mm / 60) * Math.PI / 6, am = mm * Math.PI / 30;
  ctx.lineWidth = 7 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ah) * 30 * s, y - Math.cos(ah) * 30 * s); ctx.stroke();
  ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(am) * 44 * s, y - Math.cos(am) * 44 * s); ctx.stroke();
  ell(ctx, x, y, 6 * s, 6 * s, OUT, 0);
}

// bocadillo de dialogo, con la punta hacia quien habla
function bocadillo(ctx, x, y, w, lines, opt = {}) {
  const sz = opt.size || 28;
  const h = 40 + lines.length * (sz + 12);
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 22);
  fs(ctx, opt.bg || '#f4f0ff', 5);
  // punta
  const px = opt.px == null ? x : opt.px;
  ctx.beginPath();
  ctx.moveTo(px - 18, y + h / 2 - 3);
  ctx.lineTo(px + 2, y + h / 2 + 30);
  ctx.lineTo(px + 20, y + h / 2 - 3);
  ctx.closePath(); fs(ctx, opt.bg || '#f4f0ff', 5);
  ctx.beginPath(); rr(ctx, x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 8, 20); fs(ctx, opt.bg || '#f4f0ff', 0);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((ln, i) => {
    ctx.font = `700 ${sz}px Poppins`;
    ctx.fillStyle = opt.fg || '#241a44';
    ctx.fillText(ln, x, y - h / 2 + 28 + i * (sz + 12));
  });
}

// documento con sello: sentencia, decreto
function documento(ctx, x, y, s, opt = {}) {
  const w = 230 * s, h = 300 * s;
  ctx.save(); ctx.translate(x, y); ctx.rotate(opt.rot || -0.04); ctx.translate(-x, -y);
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 10 * s); fs(ctx, '#efe6cd', 5 * s);
  ctx.strokeStyle = 'rgba(60,46,30,0.45)'; ctx.lineWidth = 4 * s;
  for (let i = 0; i < 7; i++) {
    const yy = y - h / 2 + 46 * s + i * 24 * s;
    const ww = (i % 3 === 2 ? 0.46 : 0.68) * w;
    ctx.beginPath(); ctx.moveTo(x - w * 0.34, yy); ctx.lineTo(x - w * 0.34 + ww, yy); ctx.stroke();
  }
  if (opt.title) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `700 ${22 * s}px Poppins`; ctx.fillStyle = '#3a2d1c';
    ctx.fillText(opt.title, x, y - h / 2 + 26 * s);
  }
  ell(ctx, x + w * 0.22, y + h * 0.32, 30 * s, 30 * s, '#c8372d', 5 * s);
  ctx.restore();
}

// retrato masculino de epoca, para Pedro Santana
function retratoHombre(ctx, x, y, s, opt = {}) {
  const w = 230 * s, h = 270 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 12 * s); fs(ctx, opt.frame || '#8e7b55', 6);
  ctx.beginPath(); rr(ctx, x - w / 2 + 14 * s, y - h / 2 + 14 * s, w - 28 * s, h - 28 * s, 8 * s);
  fs(ctx, opt.bg || '#ded3bb', 5);
  ctx.save();
  ctx.beginPath(); rr(ctx, x - w / 2 + 14 * s, y - h / 2 + 14 * s, w - 28 * s, h - 28 * s, 8 * s); ctx.clip();
  // casaca militar
  ctx.beginPath();
  ctx.moveTo(x - 76 * s, y + h / 2);
  ctx.quadraticCurveTo(x - 68 * s, y + 22 * s, x, y + 16 * s);
  ctx.quadraticCurveTo(x + 68 * s, y + 22 * s, x + 76 * s, y + h / 2);
  ctx.closePath(); fs(ctx, '#2f3b63', 5);
  for (const dy of [34, 56, 78]) ell(ctx, x, y + dy * s, 5 * s, 5 * s, '#d6b864', 0);
  // cara
  ctx.beginPath(); rr(ctx, x - 36 * s, y - 74 * s, 72 * s, 88 * s, 24 * s); fs(ctx, opt.skin || C.skin[1], 5);
  ctx.beginPath(); rr(ctx, x - 40 * s, y - 84 * s, 80 * s, 30 * s, 14 * s); fs(ctx, '#2a2024', 0);
  for (const sgn of [-1, 1]) {
    ell(ctx, x + sgn * 13 * s, y - 38 * s, 9 * s, 10 * s, '#ffffff', 3.5);
    ell(ctx, x + sgn * 13 * s, y - 38 * s, 4.4 * s, 5 * s, OUT, 0);
  }
  ctx.beginPath(); rr(ctx, x - 17 * s, y - 12 * s, 34 * s, 9 * s, 4 * s); fs(ctx, '#2a2024', 0);
  ctx.restore();
}

// par de tarjetas enfrentadas: el trato
function dosCartas(ctx, x, y, w, izq, der, opt = {}) {
  const cw = (w - 40) / 2, h = opt.h || 210;
  const draw = (cx, lines, col, tag) => {
    ctx.beginPath(); rr(ctx, cx - cw / 2, y - h / 2, cw, h, 20);
    fs(ctx, 'rgba(18,11,36,0.95)', 4);
    ctx.beginPath(); rr(ctx, cx - cw / 2, y - h / 2, cw, 48, 20);
    fs(ctx, col, 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 24px Poppins'; ctx.fillStyle = '#ffffff';
    ctx.fillText(tag, cx, y - h / 2 + 25);
    lines.forEach((ln, i) => {
      ctx.font = `700 ${ln.size || 26}px Poppins`;
      ctx.fillStyle = ln.col || '#ffffff';
      ctx.fillText(ln.t, cx, y - h / 2 + 92 + i * 38);
    });
  };
  draw(x - cw / 2 - 20, izq.lines, izq.col || '#4f7a46', izq.tag);
  draw(x + cw / 2 + 20, der.lines, der.col || '#8c3a34', der.tag);
}

module.exports = {
  STONE, STONE2, STONE3, FLOOR, GOLD,
  nocheInterior, nocheCalle, diaCalido, boveda, sueloRejilla, adoquines,
  columna, puertaDoble, lapida, llama, lampara, fachadaPanteon, restaurante,
  casaColonial, farol, novia, dueno, retrato, tarjetaOpcion, hazLuz,
  bandera, polvora, reloj, bocadillo, documento, retratoHombre, dosCartas,
};
