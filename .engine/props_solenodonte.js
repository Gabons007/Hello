'use strict';
// Props del vídeo "datos curiosos" del solenodonte (Solenodon paradoxus).
// Plano 2D vectorial, contorno #1c1030, espacio de diseño 720x1280.
const A = require('./art.js');
const { rr, fs, ell, OUT } = A;

const T = {
  noche1: '#1a1336',
  noche2: '#2b1f52',
  noche3: '#3b2a63',
  hoja: '#2f6b4a',
  hojaOsc: '#1f4a34',
  hojaClara: '#438a5e',
  tierra: '#3a2a22',
  tierraOsc: '#271c17',
  pelo: '#7a5c42',
  peloOsc: '#56402e',
  peloClaro: '#9b7a58',
  piel: '#d9a089',
  pielOsc: '#b07a63',
  diente: '#fdf6e4',
  veneno: '#b7e84f',
  venenoOsc: '#7fae27',
  roca: '#58506b',
  rocaOsc: '#3d3650',
  papel: '#f6f0e2',
  amar: '#ffd84d',
  morado: '#6d33d6',
};

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

// ------------------------------------------------------------- fondos
function cieloNoche(ctx, W, H, opt = {}) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [
    [0, opt.top || T.noche1],
    [0.52, opt.mid || T.noche2],
    [1, opt.bot || T.noche3],
  ]);
  ctx.fillRect(0, 0, W, H);
}

function estrellas(ctx, W, yMax, t, n) {
  for (let i = 0; i < (n || 46); i++) {
    const x = (i * 149 + 37) % W;
    const y = ((i * 97 + 23) % Math.max(1, Math.round(yMax)));
    const tw = 0.42 + 0.58 * Math.abs(Math.sin(t * 1.6 + i * 1.3));
    ctx.fillStyle = `rgba(232,238,255,${0.3 + tw * 0.55})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.4 + (i % 3) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function luna(ctx, x, y, r) {
  ctx.save();
  ctx.shadowColor = 'rgba(240,244,255,0.75)'; ctx.shadowBlur = 42;
  ell(ctx, x, y, r, r, '#f2f0e0', 0);
  ctx.restore();
  ell(ctx, x - r * 0.3, y - r * 0.2, r * 0.17, r * 0.17, 'rgba(190,190,205,0.5)', 0);
  ell(ctx, x + r * 0.22, y + r * 0.26, r * 0.12, r * 0.12, 'rgba(190,190,205,0.45)', 0);
}

// suelo de bosque, con hojarasca
function suelo(ctx, W, H, y, opt = {}) {
  ctx.beginPath();
  ctx.moveTo(-10, y + 14);
  ctx.quadraticCurveTo(W * 0.3, y - 10, W * 0.62, y + 6);
  ctx.quadraticCurveTo(W * 0.85, y + 16, W + 10, y - 2);
  ctx.lineTo(W + 10, H + 10); ctx.lineTo(-10, H + 10);
  ctx.closePath();
  fs(ctx, opt.col || T.tierra, 5);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-10, y + 14);
  ctx.quadraticCurveTo(W * 0.3, y - 10, W * 0.62, y + 6);
  ctx.quadraticCurveTo(W * 0.85, y + 16, W + 10, y - 2);
  ctx.lineTo(W + 10, H + 10); ctx.lineTo(-10, H + 10);
  ctx.closePath(); ctx.clip();
  for (let i = 0; i < 16; i++) {
    const hx = (i * 131 + 40) % W;
    const hy = y + 30 + ((i * 83) % Math.max(1, Math.round(H - y - 30)));
    ctx.save(); ctx.translate(hx, hy); ctx.rotate((i % 5) * 0.4);
    ell(ctx, 0, 0, 16, 7, i % 2 ? T.hojaOsc : T.tierraOsc, 0);
    ctx.restore();
  }
  ctx.restore();
}

// mogote de Los Haitises: cerro calizo redondeado
function mogote(ctx, x, yBase, w, h, col) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, yBase);
  ctx.quadraticCurveTo(x - w * 0.46, yBase - h * 0.84, x - w * 0.16, yBase - h * 0.97);
  ctx.quadraticCurveTo(x + w * 0.1, yBase - h * 1.04, x + w * 0.3, yBase - h * 0.82);
  ctx.quadraticCurveTo(x + w * 0.47, yBase - h * 0.5, x + w / 2, yBase);
  ctx.closePath();
  fs(ctx, col || T.roca, 5);
}

function helecho(ctx, x, yBase, s, col) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.34);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-8, -46, 2, -86);
    ctx.quadraticCurveTo(14, -48, 0, 0);
    fs(ctx, col || T.hoja, 4);
    ctx.restore();
  }
  ctx.restore();
}

function arbolNoche(ctx, x, yBase, s, col) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  ctx.beginPath(); rr(ctx, -13, -150, 26, 152, 8); fs(ctx, '#3b2a21', 5);
  for (const [dx, dy, r] of [[-44, -176, 46], [38, -186, 42], [-6, -216, 50]]) {
    ell(ctx, dx, dy, r, r * 0.82, col || T.hojaOsc, 5);
  }
  ctx.restore();
}

// ------------------------------------------------------- el solenodonte
// Vista de perfil. Hocico muy largo, ojos diminutos, cola desnuda.
// opt.boca: 'abierta' muestra los dientes; opt.flip mira a la izquierda.
function solenodonte(ctx, x, yBase, s, t, opt = {}) {
  const resp = Math.sin(t * 2.2) * 1.6;
  const paso = opt.anda ? Math.sin(t * 7) : 0;
  ctx.save();
  ctx.translate(x, yBase);
  if (opt.flip) ctx.scale(-1, 1);
  ctx.scale(s, s);

  // sombra
  ell(ctx, 6, 2, 72, 12, 'rgba(12,6,26,0.3)', 0);

  // cola larga y desnuda
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(52, -40);
  ctx.quadraticCurveTo(108, -34 + paso * 5, 134, -62 + paso * 7);
  ctx.lineWidth = 13; ctx.strokeStyle = OUT; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(52, -40);
  ctx.quadraticCurveTo(108, -34 + paso * 5, 134, -62 + paso * 7);
  ctx.lineWidth = 7; ctx.strokeStyle = T.pielOsc; ctx.stroke();
  ctx.restore();

  // patas traseras y delanteras, con garras
  for (const [px, flipP] of [[36, 1], [-18, 1]]) {
    const sw = paso * (flipP > 0 ? 6 : -6);
    ctx.save(); ctx.translate(px + sw, -34);
    ctx.beginPath(); rr(ctx, -9, 0, 18, 34, 8); fs(ctx, T.peloOsc, 5);
    // garras
    ctx.lineWidth = 3.4; ctx.strokeStyle = OUT; ctx.lineCap = 'round';
    for (const g of [-6, 0, 6]) {
      ctx.beginPath(); ctx.moveTo(g, 32); ctx.lineTo(g - 2, 40); ctx.stroke();
    }
    ctx.restore();
  }

  // cuerpo rechoncho
  ctx.beginPath();
  rr(ctx, -34, -96 + resp, 92, 64, 30);
  fs(ctx, T.pelo, 5.5);
  // pelaje: mechones
  ctx.save();
  ctx.beginPath(); rr(ctx, -34, -96 + resp, 92, 64, 30); ctx.clip();
  ctx.strokeStyle = T.peloOsc; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const bx = -26 + i * 13;
    ctx.beginPath();
    ctx.moveTo(bx, -88 + resp); ctx.lineTo(bx + 7, -62 + resp);
    ctx.stroke();
  }
  ctx.restore();

  // cabeza en cuña
  ctx.beginPath();
  ctx.moveTo(-30, -92 + resp);
  ctx.quadraticCurveTo(-58, -90 + resp, -66, -70 + resp);
  ctx.quadraticCurveTo(-70, -54 + resp, -50, -44 + resp);
  ctx.quadraticCurveTo(-30, -38 + resp, -18, -50 + resp);
  ctx.closePath();
  fs(ctx, T.peloClaro, 5.5);

  // HOCICO larguísimo, el rasgo que lo identifica
  const bo = opt.boca === 'abierta' ? 1 : 0;
  ctx.save();
  ctx.translate(-62, -58 + resp);
  ctx.rotate(0.12);
  ctx.beginPath();
  rr(ctx, -46, -9, 50, 19, 9);
  fs(ctx, T.piel, 5);
  // naricilla
  ell(ctx, -46, 0, 7, 6, T.pielOsc, 4.5);
  // bigotes
  ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineCap = 'round';
  for (const a of [-0.5, -0.14, 0.22]) {
    ctx.beginPath(); ctx.moveTo(-42, 0);
    ctx.lineTo(-42 - Math.cos(a) * 34, Math.sin(a) * 34);
    ctx.stroke();
  }
  if (bo) {
    // mandíbula abierta con los incisivos
    ctx.beginPath();
    ctx.moveTo(-40, 8); ctx.quadraticCurveTo(-18, 30, 4, 20);
    ctx.lineTo(4, 10); ctx.closePath();
    fs(ctx, T.pielOsc, 5);
    ctx.fillStyle = T.diente;
    for (const dx of [-30, -22, -14]) {
      ctx.beginPath();
      ctx.moveTo(dx, 14); ctx.lineTo(dx + 5, 14); ctx.lineTo(dx + 2.5, 25);
      ctx.closePath(); fs(ctx, T.diente, 2.6);
    }
  }
  ctx.restore();

  // ojo diminuto
  ell(ctx, -42, -70 + resp, 4.6, 4.6, OUT, 0);
  ell(ctx, -43.4, -71.4 + resp, 1.6, 1.6, '#ffffff', 0);
  // orejita
  ell(ctx, -22, -86 + resp, 10, 12, T.pielOsc, 4.5);

  ctx.restore();
}

// primer plano del hocico abierto, para enseñar el diente
// opt.marcado: resalta el segundo incisivo inferior
function hocicoClose(ctx, x, y, s, t, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);

  // morro superior
  ctx.beginPath();
  ctx.moveTo(-170, -40);
  ctx.quadraticCurveTo(-40, -96, 120, -62);
  ctx.quadraticCurveTo(170, -50, 176, -18);
  ctx.quadraticCurveTo(40, -6, -170, -8);
  ctx.closePath();
  fs(ctx, T.piel, 6);

  // interior oscuro de la boca
  ctx.beginPath();
  ctx.moveTo(-168, -6);
  ctx.quadraticCurveTo(0, 26, 174, -16);
  ctx.quadraticCurveTo(60, 76, -150, 42);
  ctx.closePath();
  fs(ctx, '#45202c', 6);

  // mandíbula inferior
  ctx.beginPath();
  ctx.moveTo(-158, 40);
  ctx.quadraticCurveTo(20, 84, 170, 22);
  ctx.quadraticCurveTo(176, 72, 120, 100);
  ctx.quadraticCurveTo(-40, 134, -164, 86);
  ctx.closePath();
  fs(ctx, T.pielOsc, 6);

  // incisivos de abajo: el segundo es el del surco
  const pos = [[-96, 1], [-44, 2], [8, 3], [58, 4]];
  for (const [dx, idx] of pos) {
    const esElBueno = opt.marcado && idx === 2;
    const h = esElBueno ? 62 : 44;
    ctx.save();
    ctx.translate(dx, 44);
    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.quadraticCurveTo(-13, -h * 0.6, -4, -h);
    ctx.quadraticCurveTo(7, -h * 0.6, 15, 0);
    ctx.closePath();
    fs(ctx, T.diente, 5);
    if (esElBueno) {
      // el surco por donde baja la saliva
      ctx.beginPath();
      ctx.moveTo(-4, -h + 6); ctx.lineTo(-1, -6);
      ctx.lineWidth = 6; ctx.strokeStyle = T.venenoOsc; ctx.lineCap = 'round'; ctx.stroke();
      const prog = (t * 0.8) % 1;
      ell(ctx, -3 + prog * 2, -h + 10 + prog * (h - 18), 6, 7, T.veneno, 3);
    }
    ctx.restore();
  }

  // dientes de arriba
  for (const dx of [-120, -70, -20, 30, 80]) {
    ctx.save(); ctx.translate(dx, -10);
    ctx.beginPath();
    ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.lineTo(0, 34);
    ctx.closePath(); fs(ctx, T.diente, 4.5);
    ctx.restore();
  }
  ctx.restore();
}

// esquema grande del diente con el surco, estilo lámina
function dienteSurco(ctx, x, y, s, t, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // diente
  ctx.beginPath();
  ctx.moveTo(-54, 120);
  ctx.quadraticCurveTo(-62, -40, -16, -150);
  ctx.quadraticCurveTo(26, -42, 54, 120);
  ctx.quadraticCurveTo(0, 146, -54, 120);
  ctx.closePath();
  fs(ctx, T.diente, 7);

  // el canal tallado
  ctx.beginPath();
  ctx.moveTo(-16, -138);
  ctx.quadraticCurveTo(-4, -30, 2, 104);
  ctx.lineWidth = 19; ctx.strokeStyle = 'rgba(120,96,70,0.5)'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.lineWidth = 11; ctx.strokeStyle = T.venenoOsc; ctx.stroke();

  // la gota bajando por el surco
  const prog = Math.min(1, ((t * 0.55) % 1.25));
  const gy = -132 + prog * 232;
  const gx = -16 + prog * 17;
  ctx.save();
  ctx.shadowColor = 'rgba(183,232,79,0.8)'; ctx.shadowBlur = 20;
  ell(ctx, gx, gy, 13, 15, T.veneno, 4.5);
  ctx.restore();

  if (opt.flecha) {
    ctx.lineWidth = 6; ctx.strokeStyle = T.amar; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(120, -70); ctx.lineTo(42, -34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(42, -34); ctx.lineTo(62, -36);
    ctx.moveTo(42, -34); ctx.lineTo(54, -18); ctx.stroke();
  }
  ctx.restore();
}

// colmillo de serpiente tachado ("no va en un colmillo")
function colmilloTachado(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-26, -70);
  ctx.quadraticCurveTo(-16, 10, 10, 66);
  ctx.quadraticCurveTo(24, 6, 24, -70);
  ctx.closePath();
  fs(ctx, T.diente, 6);
  ctx.lineWidth = 11; ctx.strokeStyle = T.pielOsc; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-54, -86); ctx.lineTo(52, 80); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(52, -86); ctx.lineTo(-54, 80); ctx.stroke();
  ctx.lineWidth = 7; ctx.strokeStyle = T.morado;
  ctx.beginPath(); ctx.moveTo(-54, -86); ctx.lineTo(52, 80); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(52, -86); ctx.lineTo(-54, 80); ctx.stroke();
  ctx.restore();
}

// lagarto; opt.quieto lo deja paralizado
function lagarto(ctx, x, yBase, s, t, opt = {}) {
  const w = opt.quieto ? 0 : Math.sin(t * 6);
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  if (opt.flip) ctx.scale(-1, 1);
  if (opt.quieto) { ctx.rotate(0.22); }
  ell(ctx, 0, 2, 44, 7, 'rgba(12,6,26,0.26)', 0);
  // cola
  ctx.beginPath();
  ctx.moveTo(26, -16);
  ctx.quadraticCurveTo(66, -10 + w * 6, 92, -24 + w * 10);
  ctx.lineWidth = 11; ctx.strokeStyle = OUT; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(26, -16);
  ctx.quadraticCurveTo(66, -10 + w * 6, 92, -24 + w * 10);
  ctx.lineWidth = 6; ctx.strokeStyle = '#5f9e4a'; ctx.stroke();
  // patas
  for (const px of [-18, 20]) {
    for (const sgn of [-1, 1]) {
      ctx.save(); ctx.translate(px, -14); ctx.rotate(sgn * 0.5 + (opt.quieto ? 0.3 : 0));
      ctx.beginPath(); rr(ctx, -5, 0, 10, 20, 5); fs(ctx, '#4e8a3c', 4);
      ctx.restore();
    }
  }
  // cuerpo
  ctx.beginPath(); rr(ctx, -30, -40, 60, 28, 14); fs(ctx, '#5f9e4a', 5);
  // cabeza
  ctx.beginPath(); rr(ctx, -56, -40, 30, 22, 10); fs(ctx, '#6cb153', 5);
  if (opt.quieto) {
    ctx.lineWidth = 3.4; ctx.strokeStyle = OUT; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-50, -32); ctx.lineTo(-42, -26);
    ctx.moveTo(-42, -32); ctx.lineTo(-50, -26); ctx.stroke();
  } else {
    ell(ctx, -46, -30, 4, 4, OUT, 0);
  }
  ctx.restore();
}

function dinoSilueta(ctx, x, yBase, s, col) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-150, 0);
  ctx.quadraticCurveTo(-120, -26, -92, -30);
  ctx.quadraticCurveTo(-60, -86, -6, -96);
  ctx.quadraticCurveTo(44, -104, 60, -150);
  ctx.quadraticCurveTo(70, -196, 104, -212);
  ctx.quadraticCurveTo(136, -224, 150, -206);
  ctx.quadraticCurveTo(122, -198, 104, -176);
  ctx.quadraticCurveTo(92, -150, 96, -118);
  ctx.quadraticCurveTo(100, -64, 50, -34);
  ctx.quadraticCurveTo(66, -16, 62, 0);
  ctx.lineTo(34, 0);
  ctx.quadraticCurveTo(32, -18, 18, -26);
  ctx.lineTo(-40, -22);
  ctx.quadraticCurveTo(-52, -10, -56, 0);
  ctx.closePath();
  fs(ctx, col || 'rgba(26,16,48,0.86)', 0);
  ctx.restore();
}

// hoja de cuaderno de escuela, con el nombre escrito
function cuaderno(ctx, x, y, s, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(opt.rot || -0.03); ctx.scale(s, s);
  const w = 420, h = 300;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  ctx.beginPath(); rr(ctx, -w / 2, -h / 2, w, h, 16); fs(ctx, T.papel, 0);
  ctx.restore();
  ctx.beginPath(); rr(ctx, -w / 2, -h / 2, w, h, 16);
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
  // renglones
  ctx.strokeStyle = 'rgba(90,120,170,0.45)'; ctx.lineWidth = 2.6;
  for (let i = 1; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(-w / 2 + 26, -h / 2 + i * 40); ctx.lineTo(w / 2 - 22, -h / 2 + i * 40); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(205,80,80,0.6)';
  ctx.beginPath(); ctx.moveTo(-w / 2 + 52, -h / 2 + 8); ctx.lineTo(-w / 2 + 52, h / 2 - 8); ctx.stroke();
  // anillas
  for (let i = 0; i < 5; i++) ell(ctx, -w / 2 + 22, -h / 2 + 36 + i * 56, 7, 7, '#9aa2b1', 3.5);
  ctx.restore();
}

// tarjeta de la fuente, estilo lámina científica
function ficha(ctx, x, y, w, lines, opt = {}) {
  const h = 52 + lines.length * 48;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 7;
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 20);
  fs(ctx, opt.bg || 'rgba(246,240,226,0.97)', 0);
  ctx.restore();
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 20);
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => {
    ctx.font = `700 ${i === 0 ? 36 : 30}px Poppins`;
    ctx.fillStyle = i === 0 ? T.morado : '#2a1d4a';
    ctx.fillText(l, x, y - h / 2 + 44 + i * 48);
  });
}

// línea de tiempo: hoy a la derecha, 70 millones de años a la izquierda
function lineaTiempo(ctx, x0, x1, y, opt = {}) {
  ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  for (const [px, lab, col] of opt.marcas || []) {
    ell(ctx, px, y, 13, 13, col || T.amar, 5);
  }
}

function luciernagas(ctx, W, H, t, n) {
  for (let i = 0; i < (n || 14); i++) {
    const x = (i * 157 + Math.sin(t * 0.7 + i) * 60 + 60) % W;
    const y = 260 + ((i * 113) % 460) + Math.cos(t * 0.9 + i * 2) * 26;
    const a = 0.3 + 0.7 * Math.abs(Math.sin(t * 2.2 + i * 1.7));
    ctx.save();
    ctx.shadowColor = `rgba(255,228,120,${a})`; ctx.shadowBlur = 16;
    ell(ctx, x, y, 3.6, 3.6, `rgba(255,236,150,${a})`, 0);
    ctx.restore();
  }
}

module.exports = {
  T, grad, cieloNoche, estrellas, luna, suelo, mogote, helecho, arbolNoche,
  solenodonte, hocicoClose, dienteSurco, colmilloTachado, lagarto, dinoSilueta,
  cuaderno, ficha, lineaTiempo, luciernagas,
};
