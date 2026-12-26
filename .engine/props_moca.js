'use strict';
// Piezas propias de la saga "Andrea, la de Moca": cementerio de pueblo del
// Cibao, tumbas de losa, cruces de madera, entierro y niña protagonista.
const A = require('./art.js');
const { C, rr, fs, ell, head, person, OUT } = A;

// ---------------------------------------------------------------- cielos
function atardecerCementerio(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a1b4e');
  g.addColorStop(0.42, '#5b3566');
  g.addColorStop(0.72, '#a1565c');
  g.addColorStop(1, '#d08a5a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function nocheCementerio(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#120a28');
  g.addColorStop(0.55, '#24164a');
  g.addColorStop(1, '#3a2560');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function diaNublado(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#4a3b76');
  g.addColorStop(0.5, '#7b6aa3');
  g.addColorStop(1, '#a89bc4');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

// --------------------------------------------------------- suelo de tierra
function tierra(ctx, W, H, y, opt = {}) {
  ctx.fillStyle = opt.col || '#6b4a3a';
  ctx.fillRect(0, y, W, H - y);
  // franja de hierba rala arriba del todo
  ctx.fillStyle = opt.grass || '#4e6340';
  ctx.fillRect(0, y, W, 16);
  ctx.strokeStyle = OUT; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  // matitas
  ctx.strokeStyle = opt.grass2 || '#3e5234'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = (i * 97 + 31) % W;
    const yy = y + 22 + ((i * 53) % (H - y - 40));
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x - 5, yy - 13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 6, yy - 10); ctx.stroke();
  }
}

// ------------------------------------------------------- cruz de madera
// Cruz clavada en tierra. estado: 'buena' | 'vieja' | 'falta'
function cruzMadera(ctx, x, yBase, s, opt = {}) {
  const estado = opt.estado || 'buena';
  if (estado === 'falta') {
    // hueco abierto en la tierra, con el borde removido
    ell(ctx, x, yBase - 2 * s, 26 * s, 11 * s, '#4a2f24', 4.5 * s);
    ell(ctx, x, yBase - 5 * s, 17 * s, 7 * s, '#160d15', 3.5 * s);
    ell(ctx, x, yBase - 6 * s, 10 * s, 3.5 * s, '#07040a', 0);
    // astillas de la cruz arrancada
    ctx.strokeStyle = '#7a6248'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 9 * s, yBase - 9 * s); ctx.lineTo(x - 14 * s, yBase - 22 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 7 * s, yBase - 9 * s); ctx.lineTo(x + 12 * s, yBase - 19 * s); ctx.stroke();
    return;
  }
  const col = estado === 'vieja' ? '#7a6248' : (opt.col || '#b2794a');
  const colD = estado === 'vieja' ? '#5d4a36' : '#8a5a32';
  const h = 112 * s, w = 24 * s, bw = 88 * s, bh = 20 * s;
  ctx.save();
  if (opt.rot == null && estado === 'vieja') opt = Object.assign({}, opt, { rot: -0.05 });
  if (opt.rot) { ctx.translate(x, yBase); ctx.rotate(opt.rot); ctx.translate(-x, -yBase); }
  // sombra en la tierra
  ell(ctx, x, yBase + 3 * s, 26 * s, 8 * s, 'rgba(28,16,48,0.3)', 0);
  // palo vertical
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 5 * s); fs(ctx, col, 4.5 * s);
  // travesaño
  ctx.beginPath(); rr(ctx, x - bw / 2, yBase - h + 26 * s, bw, bh, 6 * s); fs(ctx, col, 5 * s);
  // veta
  ctx.strokeStyle = colD; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, yBase - h + 58 * s); ctx.lineTo(x, yBase - 16 * s); ctx.stroke();
  if (estado === 'vieja') {
    // grietas y moho
    ctx.strokeStyle = 'rgba(58,78,48,0.6)'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(x - bw / 2 + 6 * s, yBase - h + 32 * s); ctx.lineTo(x - bw / 2 + 18 * s, yBase - h + 42 * s); ctx.stroke();
  }
  if (opt.placaVacia) {
    const py = yBase - h + 72 * s;
    ctx.beginPath(); rr(ctx, x - 44 * s, py - 14 * s, 88 * s, 28 * s, 5 * s);
    fs(ctx, '#d8d2c6', 4.5 * s);
    // la plaquita está en blanco: no hay nombre que leer
    ctx.strokeStyle = 'rgba(70,86,56,0.45)'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 28 * s, py + 2 * s); ctx.lineTo(x + 10 * s, py - 2 * s); ctx.stroke();
  }
  if (opt.nombre) {
    const py = yBase - h + 72 * s, sz = Math.round(17 * s);
    ctx.save();
    ctx.font = `700 ${sz}px Poppins`;
    const pw = ctx.measureText(opt.nombre).width + 20 * s;
    ctx.beginPath(); rr(ctx, x - pw / 2, py - 14 * s, pw, 28 * s, 5 * s);
    fs(ctx, '#e8e4dc', 4.5 * s);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = opt.nombreCol || '#2a1c3c';
    ctx.fillText(opt.nombre, x, py + 1);
    ctx.restore();
  }
  if (opt.glow) {
    ctx.save();
    ctx.shadowColor = 'rgba(255,216,77,0.85)'; ctx.shadowBlur = 30;
    ctx.beginPath(); rr(ctx, x - bw / 2 - 6 * s, yBase - h - 6 * s, bw + 12 * s, h + 12 * s, 14 * s);
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,216,77,0.7)'; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------------------------------- tumba
// Losa baja con su cruz. opt: cruz('buena'|'vieja'|'falta'), flores, nombre,
// sucia (sin pintar), glow
function tumba(ctx, x, yBase, s, opt = {}) {
  const w = 150 * s, h = 46 * s;
  const sucia = opt.sucia;
  // losa
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 8 * s);
  fs(ctx, sucia ? '#8d8f86' : (opt.col || '#e8e4dc'), 5 * s);
  // canto superior
  ctx.beginPath(); rr(ctx, x - w / 2 + 8 * s, yBase - h + 7 * s, w - 16 * s, 12 * s, 5 * s);
  fs(ctx, sucia ? '#7a7c72' : '#cfc9bd', 0);
  if (sucia) {
    ctx.fillStyle = 'rgba(70,86,56,0.5)';
    ctx.beginPath(); rr(ctx, x - w / 2 + 12 * s, yBase - 16 * s, 44 * s, 11 * s, 5 * s); ctx.fill();
    ctx.beginPath(); rr(ctx, x + 18 * s, yBase - 26 * s, 36 * s, 9 * s, 4 * s); ctx.fill();
  }
  if (opt.cruz !== 'ninguna') {
    cruzMadera(ctx, x, yBase - h + 4 * s, s, {
      estado: opt.cruz || 'buena', nombre: opt.nombre, glow: opt.glowCruz,
    });
  }
  if (opt.flores) ramo(ctx, x + 56 * s, yBase - h + 6 * s, s * 0.9);
  if (opt.glow) {
    ctx.save();
    ctx.shadowColor = 'rgba(255,216,77,0.85)'; ctx.shadowBlur = 26;
    ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 8 * s);
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,216,77,0.9)'; ctx.stroke();
    ctx.restore();
  }
}

// --------------------------------------------------------------- ramo
function ramo(ctx, x, yBase, s) {
  ctx.strokeStyle = '#3e6b42'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  for (const d of [-1, 0, 1]) {
    ctx.beginPath(); ctx.moveTo(x, yBase); ctx.lineTo(x + d * 13 * s, yBase - 30 * s); ctx.stroke();
  }
  const cols = ['#e2566b', '#ffd84d', '#e8f0f6'];
  for (let i = 0; i < 3; i++) {
    const fx = x + (i - 1) * 13 * s, fy = yBase - 34 * s;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ell(ctx, fx + Math.cos(a) * 8 * s, fy + Math.sin(a) * 8 * s, 6.5 * s, 6.5 * s, cols[i], 3 * s);
    }
    ell(ctx, fx, fy, 5 * s, 5 * s, '#ffd84d', 3 * s);
  }
}

// ------------------------------------------------------ cubeta y brocha
function cubeta(ctx, x, yBase, s, opt = {}) {
  ctx.beginPath();
  ctx.moveTo(x - 26 * s, yBase - 44 * s); ctx.lineTo(x + 26 * s, yBase - 44 * s);
  ctx.lineTo(x + 20 * s, yBase); ctx.lineTo(x - 20 * s, yBase);
  ctx.closePath(); fs(ctx, opt.col || '#3f7fc4', 5 * s);
  ell(ctx, x, yBase - 44 * s, 26 * s, 8 * s, opt.agua || '#8fd0e8', 4.5 * s);
  // asa
  ctx.strokeStyle = OUT; ctx.lineWidth = 4.5 * s;
  ctx.beginPath(); ctx.arc(x, yBase - 46 * s, 27 * s, Math.PI, 0); ctx.stroke();
}

function brocha(ctx, x, yBase, s, rot) {
  ctx.save(); ctx.translate(x, yBase); ctx.rotate(rot || -0.5);
  ctx.beginPath(); rr(ctx, -7 * s, -62 * s, 14 * s, 44 * s, 6 * s); fs(ctx, '#b2794a', 4.5 * s);
  ctx.beginPath(); rr(ctx, -15 * s, -22 * s, 30 * s, 12 * s, 4 * s); fs(ctx, '#9aa2b1', 4 * s);
  ctx.beginPath(); rr(ctx, -15 * s, -12 * s, 30 * s, 24 * s, 4 * s); fs(ctx, '#e8e4dc', 4.5 * s);
  ctx.restore();
}

// ------------------------------------------------------------- Andrea
// Niña de diez años: más baja, vestido oscuro, dos moños.
function andrea(ctx, o) {
  const { x, y } = o;
  const s = (o.s || 1) * 0.72;
  const t = o.t || 0;
  ctx.save();
  if (o.flip) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
  const legH = 78 * s, torsoH = 88 * s;
  const ty = y - legH - torsoH;
  ell(ctx, x, y + 4 * s, 42 * s, 10 * s, 'rgba(28,16,48,0.25)', 0);
  // piernas
  const swing = o.pose === 'walk' ? Math.sin(t * 4) * 0.3 : 0;
  for (const sgn of [-1, 1]) {
    ctx.save();
    ctx.translate(x + sgn * 15 * s, y - legH);
    ctx.rotate(sgn * swing);
    ctx.beginPath(); rr(ctx, -11 * s, 0, 22 * s, legH, 10 * s); fs(ctx, '#6a5a7e', 5 * s);
    ell(ctx, 0, legH + 2 * s, 14 * s, 8 * s, '#4a3550', 4.5 * s);
    ctx.restore();
  }
  // vestido acampanado
  ctx.beginPath();
  ctx.moveTo(x - 32 * s, ty);
  ctx.lineTo(x + 32 * s, ty);
  ctx.lineTo(x + 48 * s, ty + torsoH + 16 * s);
  ctx.lineTo(x - 48 * s, ty + torsoH + 16 * s);
  ctx.closePath(); fs(ctx, o.vestido || '#3d3157', 5 * s);
  // cuello
  ctx.beginPath(); rr(ctx, x - 20 * s, ty - 2 * s, 40 * s, 14 * s, 6 * s); fs(ctx, '#d9d2e6', 0);
  // brazos
  for (const sgn of [-1, 1]) {
    ctx.save();
    ctx.translate(x + sgn * 30 * s, ty + 16 * s);
    let rot = sgn * 0.14;
    if (o.pose === 'alcanza' && sgn === 1) rot = 1.62;
    if (o.pose === 'alcanza' && sgn === -1) rot = -0.2;
    if (o.pose === 'alcanzaIzq' && sgn === -1) rot = -1.62;
    if (o.pose === 'alcanzaIzq' && sgn === 1) rot = 0.2;
    if (o.pose === 'abajo') rot = sgn * 0.05;
    ctx.rotate(rot);
    ctx.beginPath(); rr(ctx, -9 * s, -6 * s, 18 * s, 70 * s, 9 * s); fs(ctx, o.vestido || '#3d3157', 5 * s);
    ell(ctx, 0, 70 * s, 10.5 * s, 10.5 * s, o.skin || C.skin[1], 4.5 * s);
    ctx.restore();
  }
  ctx.restore();
  // cabeza con dos moños
  const hx = x, hy = ty - 58 * s + 30 * s;
  ell(ctx, hx - 36 * s, hy - 26 * s, 15 * s, 15 * s, o.hair || '#241326', 5 * s);
  ell(ctx, hx + 36 * s, hy - 26 * s, 15 * s, 15 * s, o.hair || '#241326', 5 * s);
  head(ctx, { x: hx, y: hy, s, skin: o.skin || C.skin[1], hair: o.hair || '#241326', mood: o.mood || 'calm' });
}

// --------------------------------------------------------------- el papá
function papa(ctx, o) {
  person(ctx, Object.assign({
    shirt: '#2f3a52', pants: '#22283a', skin: C.skin[2],
    hair: '#241326', shoe: '#2d2130',
  }, o));
}

// --------------------------------------------- corrillo de dolientes
// Siluetas de espaldas, de luto, alrededor de la fosa.
function dolientes(ctx, xs, yBase, s, t) {
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i];
    const ss = s * (0.9 + ((i * 37) % 20) / 100);
    const h = 170 * ss;
    ell(ctx, x, yBase + 3 * ss, 34 * ss, 9 * ss, 'rgba(28,16,48,0.3)', 0);
    // cuerpo
    ctx.beginPath();
    rr(ctx, x - 32 * ss, yBase - h + 56 * ss, 64 * ss, h - 56 * ss, 24 * ss);
    fs(ctx, i % 2 ? '#2a2140' : '#342a4c', 5 * ss);
    // cabeza de espaldas (sin cara)
    ell(ctx, x, yBase - h + 28 * ss, 27 * ss, 30 * ss, i % 3 === 0 ? C.skin[3] : C.skin[2], 5 * ss);
    // pelo / pañuelo
    ctx.beginPath(); rr(ctx, x - 27 * ss, yBase - h + 2 * ss, 54 * ss, 34 * ss, 16 * ss);
    fs(ctx, i % 2 ? '#1a1024' : '#2e2038', 0);
    // leve balanceo de rezo
    void t;
  }
}

// ----------------------------------------------------- ataúd y fosa
function fosa(ctx, x, yBase, s, opt = {}) {
  const w = 220 * s, h = 54 * s;
  // montón de tierra al lado
  ctx.beginPath();
  ctx.moveTo(x + w / 2 + 6 * s, yBase);
  ctx.quadraticCurveTo(x + w / 2 + 62 * s, yBase - 52 * s, x + w / 2 + 122 * s, yBase);
  ctx.closePath(); fs(ctx, '#55392c', 5 * s);
  // hueco
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 8 * s); fs(ctx, '#1a1018', 5 * s);
  ctx.beginPath(); rr(ctx, x - w / 2 + 10 * s, yBase - h + 9 * s, w - 20 * s, h - 16 * s, 5 * s);
  fs(ctx, '#0d0710', 0);
  if (opt.ataud) {
    ctx.beginPath();
    rr(ctx, x - w / 2 + 16 * s, yBase - h - 4 * s, w - 32 * s, 30 * s, 6 * s);
    fs(ctx, '#8a5a32', 5 * s);
    ctx.strokeStyle = '#5f3c20'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(x - 40 * s, yBase - h - 4 * s); ctx.lineTo(x - 40 * s, yBase - h + 26 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 40 * s, yBase - h - 4 * s); ctx.lineTo(x + 40 * s, yBase - h + 26 * s); ctx.stroke();
    // cruz de metal en la tapa
    ctx.strokeStyle = '#e3c278'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, yBase - h + 1 * s); ctx.lineTo(x, yBase - h + 21 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 11 * s, yBase - h + 11 * s); ctx.lineTo(x + 11 * s, yBase - h + 11 * s); ctx.stroke();
  }
}

// ----------------------------------------------- verja y árbol del campo
function verjaCementerio(ctx, W, yBase, opt = {}) {
  const top = yBase - (opt.h || 120);
  ctx.strokeStyle = opt.col || '#4b3f6b'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let x = 20; x < W; x += 34) {
    ctx.beginPath(); ctx.moveTo(x, yBase); ctx.lineTo(x, top + 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, top + 8); ctx.lineTo(x - 7, top + 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, top + 8); ctx.lineTo(x + 7, top + 22); ctx.stroke();
  }
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(0, top + 36); ctx.lineTo(W, top + 36); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, yBase - 24); ctx.lineTo(W, yBase - 24); ctx.stroke();
}

function arbolSeco(ctx, x, yBase, s, opt = {}) {
  const col = opt.col || '#3a2a46';
  ctx.strokeStyle = col; ctx.lineWidth = 16 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, yBase); ctx.lineTo(x - 6 * s, yBase - 150 * s); ctx.stroke();
  ctx.lineWidth = 9 * s;
  const ramas = [[-6, -150, -70, -210], [-6, -150, 62, -196], [-4, -110, -58, -148], [-5, -124, 54, -150]];
  for (const [x0, y0, x1, y1] of ramas) {
    ctx.beginPath(); ctx.moveTo(x + x0 * s, yBase + y0 * s); ctx.lineTo(x + x1 * s, yBase + y1 * s); ctx.stroke();
  }
  ctx.lineWidth = 5 * s;
  for (const [x0, y0, x1, y1] of [[-70, -210, -104, -244], [62, -196, 96, -232], [-58, -148, -92, -166]]) {
    ctx.beginPath(); ctx.moveTo(x + x0 * s, yBase + y0 * s); ctx.lineTo(x + x1 * s, yBase + y1 * s); ctx.stroke();
  }
}

// casita de campo del Cibao, al fondo
function casaCampo(ctx, x, yBase, s, opt = {}) {
  const w = 150 * s, h = 92 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 6 * s);
  fs(ctx, opt.col || '#6f5f93', 5 * s);
  // techo de zinc a dos aguas
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 14 * s, yBase - h);
  ctx.lineTo(x, yBase - h - 44 * s);
  ctx.lineTo(x + w / 2 + 14 * s, yBase - h);
  ctx.closePath(); fs(ctx, opt.techo || '#8c4a4a', 5 * s);
  // ventana encendida
  ctx.beginPath(); rr(ctx, x - 22 * s, yBase - h + 24 * s, 44 * s, 36 * s, 5 * s);
  fs(ctx, opt.luz || '#ffd84d', 4.5 * s);
}

// ------------------------------------------------- mapa de la isla + Moca
function islaMoca(ctx, x, y, s, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-196, -6);
  ctx.quadraticCurveTo(-176, -40, -132, -34);
  ctx.quadraticCurveTo(-96, -56, -40, -44);
  ctx.quadraticCurveTo(10, -62, 62, -44);
  ctx.quadraticCurveTo(128, -56, 182, -18);
  ctx.quadraticCurveTo(206, 4, 176, 24);
  ctx.quadraticCurveTo(140, 40, 92, 30);
  ctx.quadraticCurveTo(44, 56, -6, 38);
  ctx.quadraticCurveTo(-62, 60, -118, 40);
  ctx.quadraticCurveTo(-168, 44, -186, 22);
  ctx.quadraticCurveTo(-204, 8, -196, -6);
  ctx.closePath();
  fs(ctx, opt.col || '#4b3f6b', 5);
  // frontera con Haití
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 3.5;
  ctx.setLineDash([9, 8]);
  ctx.beginPath(); ctx.moveTo(-86, -46); ctx.lineTo(-70, 46); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  if (opt.pin) {
    const px = x + 58 * s, py = y - 26 * s;
    ctx.save();
    ctx.shadowColor = 'rgba(255,216,77,0.9)'; ctx.shadowBlur = 20;
    ell(ctx, px, py, 11 * s, 11 * s, '#ffd84d', 4);
    ctx.restore();
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.font = `700 ${Math.round(30 * s)}px Poppins`;
    ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
    ctx.strokeText(opt.pin, px, py - 20 * s);
    ctx.fillStyle = '#ffffff'; ctx.fillText(opt.pin, px, py - 20 * s);
  }
}

// ------------------------------------------------- tarjeta de dato real
function fichaDato(ctx, x, y, w, lineas, opt = {}) {
  const sz = opt.size || 30;
  const h = lineas.length * (sz + 14) + 36;
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 18);
  fs(ctx, opt.bg || 'rgba(20,12,40,0.93)', 4);
  // filo de color a la izquierda
  ctx.beginPath(); rr(ctx, x - w / 2 + 6, y - h / 2 + 10, 8, h - 20, 4);
  fs(ctx, opt.acento || '#ffd84d', 0);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${sz}px Poppins`;
  lineas.forEach((ln, i) => {
    ctx.fillStyle = i === 0 ? (opt.acento || '#ffd84d') : '#ffffff';
    ctx.fillText(ln, x - w / 2 + 28, y - h / 2 + 26 + i * (sz + 14));
  });
  ctx.textAlign = 'center';
}

// ------------------------------------------- velas / velones del cementerio
function velon(ctx, x, yBase, s, t, k) {
  ctx.beginPath(); rr(ctx, x - 13 * s, yBase - 40 * s, 26 * s, 40 * s, 5 * s);
  fs(ctx, '#e8e4dc', 4.5 * s);
  const fl = 1 + Math.sin(t * 9 + x) * 0.16;
  ctx.save();
  ctx.shadowColor = `rgba(255,196,84,${0.8 * (k == null ? 1 : k)})`; ctx.shadowBlur = 26;
  ctx.beginPath();
  ctx.ellipse(x, yBase - 50 * s, 7 * s, 13 * s * fl, 0, 0, Math.PI * 2);
  fs(ctx, '#ffd84d', 0);
  ctx.restore();
}

// ------------------------------------- recorte de prensa con varias lineas
function recortePrensa(ctx, x, y, s, rot, cabecera, titular) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
  const w = 440 * s, h = 300 * s;
  ctx.beginPath(); rr(ctx, -w / 2, -h / 2, w, h, 10 * s);
  fs(ctx, '#f2ead6', 5.5 * s);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // cabecera
  ctx.fillStyle = '#8c3a34';
  ctx.font = `700 ${Math.round(26 * s)}px Poppins`;
  ctx.fillText(cabecera, 0, -h / 2 + 34 * s);
  ctx.strokeStyle = 'rgba(28,16,48,0.5)'; ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 24 * s, -h / 2 + 56 * s);
  ctx.lineTo(w / 2 - 24 * s, -h / 2 + 56 * s); ctx.stroke();
  // titular, ajustado al ancho
  const lineas = titular.split('\n');
  let sz = Math.round(34 * s);
  ctx.font = `700 ${sz}px Poppins`;
  while (lineas.some((l) => ctx.measureText(l).width > w - 48 * s) && sz > 10) {
    sz -= 1; ctx.font = `700 ${sz}px Poppins`;
  }
  ctx.fillStyle = OUT;
  lineas.forEach((l, i) => ctx.fillText(l, 0, -h / 2 + 96 * s + i * (sz + 8 * s)));
  // columnas de texto fingido
  ctx.strokeStyle = 'rgba(28,16,48,0.3)'; ctx.lineWidth = 3 * s;
  const y0 = -h / 2 + 96 * s + lineas.length * (sz + 8 * s) + 18 * s;
  for (let i = 0; i < 7; i++) {
    const yy = y0 + i * 17 * s;
    if (yy > h / 2 - 20 * s) break;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 28 * s, yy);
    ctx.lineTo(w / 2 - 28 * s - (i % 3) * 40 * s, yy);
    ctx.stroke();
  }
  ctx.restore();
}

module.exports = {
  atardecerCementerio, nocheCementerio, diaNublado, tierra,
  cruzMadera, tumba, ramo, cubeta, brocha,
  andrea, papa, dolientes, fosa,
  verjaCementerio, arbolSeco, casaCampo, islaMoca, fichaDato, velon,
  recortePrensa,
};
