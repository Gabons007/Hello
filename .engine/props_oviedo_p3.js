'use strict';
// EL ESPÍRITU DE OVIEDO — PARTE 3
// Objetos propios: la pala, el hoyo en el patio, la tierra removida, las
// baldosas rojas del piso enterrado, el corte del patio sobre el pueblo viejo,
// la mudanza del pueblo hacia el oeste, el recorte de prensa del ciclón y
// Mercedes descalza agarrada a la verja.
const A = require('./art.js');
const P = require('./props.js');
const O = require('./props_oviedo.js');
const { C, rr, fs, ell, OUT } = A;

// ---------------------------------------------------------------- la pala
function pala(ctx, x, y, s, ang = 0, opt = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  // mango de madera
  ctx.beginPath(); rr(ctx, -7 * s, -150 * s, 14 * s, 150 * s, 7 * s);
  fs(ctx, opt.mango || '#9a6d3e', 4.5 * s);
  // agarradera en T
  ctx.beginPath(); rr(ctx, -26 * s, -166 * s, 52 * s, 20 * s, 9 * s);
  fs(ctx, opt.mango || '#9a6d3e', 4.5 * s);
  // hoja de metal
  ctx.beginPath();
  ctx.moveTo(-26 * s, 0);
  ctx.lineTo(26 * s, 0);
  ctx.lineTo(22 * s, 46 * s);
  ctx.quadraticCurveTo(0, 62 * s, -22 * s, 46 * s);
  ctx.closePath();
  fs(ctx, opt.hoja || '#aab0bd', 5 * s);
  // brillo
  ctx.save(); ctx.globalAlpha = 0.5;
  ctx.beginPath(); rr(ctx, -14 * s, 8 * s, 9 * s, 30 * s, 4 * s);
  fs(ctx, '#e3e8f0', 0);
  ctx.restore();
  ctx.restore();
}

// --------------------------------------------- el hoyo, visto desde fuera
// yBase = línea de suelo del patio. Devuelve el centro del hoyo.
function hoyoPatio(ctx, x, yBase, s, k, opt = {}) {
  const rx = (opt.rx || 120) * s, ry = (opt.ry || 34) * s;
  const prof = (opt.prof || 58) * s * (0.35 + 0.65 * k);
  // montón de tierra al lado
  if (opt.monton !== false) {
    ctx.beginPath();
    ctx.moveTo(x + rx * 0.72, yBase + 4 * s);
    ctx.quadraticCurveTo(x + rx * 1.25, yBase - 52 * s * k - 10 * s, x + rx * 1.85, yBase + 4 * s);
    ctx.closePath();
    fs(ctx, '#3a2a28', 5 * s);
    ctx.save(); ctx.globalAlpha = 0.5;
    for (let i = 0; i < 6; i++) {
      ell(ctx, x + rx * (0.9 + (i % 3) * 0.3), yBase - 8 * s - (i % 2) * 16 * s,
          5 * s, 4 * s, '#58413c', 0);
    }
    ctx.restore();
  }
  // boca del hoyo
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, yBase, rx, ry, 0, 0, Math.PI * 2);
  fs(ctx, '#261b22', 5 * s);
  // pared interior iluminada por arriba
  ctx.beginPath();
  ctx.ellipse(x, yBase, rx * 0.96, ry * 0.92, 0, Math.PI * 0.08, Math.PI * 0.92);
  ctx.lineTo(x - rx * 0.9, yBase + prof * 0.2);
  fs(ctx, '#3b2b28', 0);
  ctx.restore();
  // tierra desprendida en el borde
  ctx.save(); ctx.globalAlpha = 0.85;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.15 + i * 0.1);
    ell(ctx, x + Math.cos(a) * rx * 1.02, yBase + Math.sin(a) * ry * 0.5,
        6 * s, 4 * s, '#44322e', 0);
  }
  ctx.restore();
  return { x, y: yBase };
}

// ------------------------------- Yoel de rodillas cavando / limpiando
// pose: 'cava' (pala en alto) o 'limpia' (mano en el suelo)
function yoelCavando(ctx, o) {
  const s = o.s || 1, t = o.t || 0, x = o.x, y = o.y;
  const pose = o.pose || 'cava';
  const vai = pose === 'cava' ? Math.sin(t * 3.1) : 0;
  ell(ctx, x, y + 5 * s, 62 * s, 14 * s, 'rgba(28,16,48,0.26)', 0);
  ctx.save();
  // piernas dobladas (de rodillas)
  ctx.beginPath(); rr(ctx, x - 42 * s, y - 42 * s, 84 * s, 44 * s, 16 * s);
  fs(ctx, O.T.caqui, 5 * s);
  // torso inclinado hacia el hoyo
  ctx.save();
  ctx.translate(x, y - 42 * s);
  ctx.rotate(-0.34 + vai * 0.12);
  ctx.beginPath(); rr(ctx, -36 * s, -104 * s, 72 * s, 112 * s, 22 * s);
  fs(ctx, O.T.celeste, 5 * s);
  // mochila en la espalda
  ctx.beginPath(); rr(ctx, 24 * s, -92 * s, 30 * s, 58 * s, 10 * s);
  fs(ctx, '#2f6b4f', 5 * s);
  // brazo que trabaja
  ctx.save();
  ctx.translate(-26 * s, -74 * s);
  ctx.rotate(pose === 'cava' ? 0.95 + vai * 0.45 : 1.62);
  ctx.beginPath(); rr(ctx, -10 * s, -6 * s, 20 * s, 74 * s, 10 * s);
  fs(ctx, O.T.celeste, 5 * s);
  ell(ctx, 0, 74 * s, 12 * s, 12 * s, C.skin[2], 4.5 * s);
  ctx.restore();
  // cabeza
  A.head(ctx, {
    x: -6 * s, y: -132 * s, s, skin: C.skin[2], hair: C.hair[0],
    hairStyle: 'curly', mood: o.mood || 'worry',
  });
  ctx.restore();
  ctx.restore();
  if (pose === 'cava') {
    pala(ctx, x - 78 * s, y - 86 * s, s * 0.82, -0.5 + vai * 0.3);
  }
}

// ------------------------------------------- las baldosas rojas del piso
// Vista cenital dentro del hoyo: el piso de una casa, con sus juntas.
function baldosasRojas(ctx, cx, cy, s, k, opt = {}) {
  const cols = opt.cols || 4, rows = opt.rows || 3, lado = (opt.lado || 78) * s;
  const w = cols * lado, h = rows * lado;
  ctx.save();
  ctx.translate(cx, cy);
  if (opt.ang) ctx.rotate(opt.ang);
  // tierra de alrededor
  ctx.beginPath(); rr(ctx, -w / 2 - 34 * s, -h / 2 - 30 * s, w + 68 * s, h + 60 * s, 16 * s);
  fs(ctx, '#33252a', 0);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const limpia = (r * cols + c) / (rows * cols) < k;
      const px = -w / 2 + c * lado, py = -h / 2 + r * lado;
      ctx.beginPath(); rr(ctx, px + 3 * s, py + 3 * s, lado - 6 * s, lado - 6 * s, 4 * s);
      fs(ctx, limpia ? (opt.col || '#b5462f') : '#5a4036', 4.5 * s);
      if (limpia) {
        ctx.save(); ctx.globalAlpha = 0.45;
        ctx.beginPath(); rr(ctx, px + 10 * s, py + 10 * s, lado * 0.32, lado * 0.16, 3 * s);
        fs(ctx, '#d9745a', 0);
        ctx.restore();
      }
    }
  }
  // restos de tierra por encima de lo aún sin limpiar
  ctx.save(); ctx.globalAlpha = 0.9;
  for (let i = 0; i < 14; i++) {
    const px = -w / 2 + ((i * 53) % w), py = -h / 2 + ((i * 97) % h);
    if ((px + w / 2) / w > k) ell(ctx, px, py, 9 * s, 6 * s, '#3d2c28', 0);
  }
  ctx.restore();
  ctx.restore();
}

// ------------------------- corte vertical: el liceo encima del pueblo viejo
// Arriba el patio y la verja; abajo, enterradas, las paredes y el piso de las
// casas de 1966.
function corteBajoElPatio(ctx, W, H, y, t, k) {
  // cemento del patio y verja asomando
  ctx.beginPath(); rr(ctx, 0, y, W, 40, 0); fs(ctx, '#4a4266', 0);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 3;
  for (let i = 1; i < 7; i++) { ctx.beginPath(); ctx.moveTo(i * W / 7, y); ctx.lineTo(i * W / 7, y + 40); ctx.stroke(); }
  ctx.restore();
  O.verjaTubos(ctx, 60, W - 60, y, { h: 74, col: '#4a4166' });
  // tierra
  ctx.fillStyle = P.grad(ctx, 0, y + 40, 0, H, [[0, '#3a2a28'], [1, '#20181f']]);
  ctx.fillRect(0, y + 40, W, H - y - 40);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(0, y + 58 + i * 74);
    ctx.bezierCurveTo(W * 0.3, y + 44 + i * 74, W * 0.7, y + 74 + i * 74, W, y + 58 + i * 74);
    ctx.stroke();
  }
  ctx.restore();
  // el pueblo enterrado: dos casas en planta, con su piso rojo
  const ky = ease01(k);
  if (ky > 0.01) {
    ctx.save(); ctx.globalAlpha = ky;
    const baseY = y + 256;
    for (const [cx, cw] of [[W * 0.29, 256], [W * 0.76, 212]]) {
      // piso de baldosas rojas, que es lo que Yoel acaba de tocar
      ctx.beginPath(); rr(ctx, cx - cw / 2, baseY, cw, 34, 4);
      fs(ctx, '#9e3f2c', 4.5);
      ctx.save(); ctx.globalAlpha = ky * 0.55;
      ctx.strokeStyle = '#32231f'; ctx.lineWidth = 3;
      for (let i = 1; i < 6; i++) {
        ctx.beginPath(); ctx.moveTo(cx - cw / 2 + i * cw / 6, baseY);
        ctx.lineTo(cx - cw / 2 + i * cw / 6, baseY + 34); ctx.stroke();
      }
      ctx.restore();
      // muñones de pared, partidos a distinta altura
      const alt = [74, 46, 60];
      for (let i = 0; i < 3; i++) {
        const px = cx - cw / 2 + i * (cw / 2) - 13;
        ctx.beginPath(); rr(ctx, px, baseY - alt[i], 26, alt[i] + 6, 4);
        fs(ctx, '#8d8070', 4.5);
      }
      // una plancha de zinc caída encima
      ctx.save();
      ctx.translate(cx + cw * 0.10, baseY - 20); ctx.rotate(-0.34);
      ctx.beginPath(); rr(ctx, -54, -8, 108, 16, 4);
      fs(ctx, '#6d757d', 4.5);
      ctx.restore();
      // resplandor tenue
      ctx.save();
      ctx.globalAlpha = ky * (0.24 + Math.sin(t * 1.9) * 0.09);
      ctx.shadowColor = 'rgba(255,216,77,0.8)'; ctx.shadowBlur = 42;
      ctx.beginPath(); rr(ctx, cx - cw / 2, baseY - 4, cw, 38, 5);
      fs(ctx, 'rgba(255,216,77,0.20)', 0);
      ctx.restore();
    }
    ctx.restore();
  }
}
function ease01(x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); }

// ---------------------------------- la mudanza del pueblo hacia el oeste
// Dos emplazamientos y la flecha: donde estaba (pegado a la laguna) y donde
// se levantó de nuevo.
function mudanzaAlOeste(ctx, cx, cy, s, k) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  // agua de la laguna a la derecha
  ctx.beginPath();
  ctx.moveTo(150, -120);
  ctx.bezierCurveTo(210, -70, 214, 40, 146, 116);
  ctx.lineTo(280, 116); ctx.lineTo(280, -120);
  ctx.closePath();
  fs(ctx, '#2b6f86', 5);
  ctx.save(); ctx.globalAlpha = 0.55;
  ctx.strokeStyle = '#8fd0e8'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(176 + i * 26, -56 + i * 52);
    ctx.quadraticCurveTo(196 + i * 26, -46 + i * 52, 216 + i * 26, -56 + i * 52);
    ctx.stroke();
  }
  ctx.restore();
  // tierra
  ctx.save(); ctx.globalAlpha = 0.9;
  ctx.beginPath(); rr(ctx, -280, 80, 430, 40, 0); fs(ctx, '#46344f', 0);
  ctx.restore();
  // emplazamiento viejo: casas tachadas, junto al agua
  ctx.save(); ctx.globalAlpha = 0.55;
  for (let i = 0; i < 3; i++) P.woodHouse(ctx, 42 + i * 46, 86, 0.42, { col: '#6b5748' });
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = '#d4493f'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(18, 14); ctx.lineTo(150, 84); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150, 14); ctx.lineTo(18, 84); ctx.stroke();
  ctx.restore();
  // emplazamiento nuevo, más al oeste
  const kk = ease01(k);
  ctx.save(); ctx.globalAlpha = kk;
  for (let i = 0; i < 3; i++) P.woodHouse(ctx, -236 + i * 50, 86, 0.46, { col: '#cdbf9c' });
  ctx.restore();
  // flecha de la mudanza
  ctx.save(); ctx.globalAlpha = kk;
  ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-10, -38); ctx.lineTo(-160, -38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-160, -38); ctx.lineTo(-136, -56); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-160, -38); ctx.lineTo(-136, -20); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// ------------------------------------------ recorte de prensa de la época
function recortePrensa(ctx, cx, cy, s, lineas, opt = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(opt.ang == null ? -0.035 : opt.ang);
  const w = (opt.w || 520) * s, h = (opt.h || 300) * s;
  ctx.beginPath(); rr(ctx, -w / 2, -h / 2, w, h, 8 * s);
  fs(ctx, '#ece3ce', 5 * s);
  // cabecera
  ctx.beginPath(); rr(ctx, -w / 2 + 16 * s, -h / 2 + 14 * s, w - 32 * s, 40 * s, 4 * s);
  fs(ctx, '#2e2545', 0);
  ctx.fillStyle = '#ece3ce';
  ctx.font = `700 ${24 * s}px Poppins`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(opt.cabecera || 'LA PRENSA DE 1966', 0, -h / 2 + 34 * s);
  // titular a varias líneas
  ctx.fillStyle = '#1c1030';
  const size = (opt.size || 30) * s;
  ctx.font = `700 ${size}px Poppins`;
  lineas.forEach((l, i) => {
    ctx.fillText(l, 0, -h / 2 + 86 * s + i * (size + 10 * s));
  });
  // renglones de texto simulado
  ctx.save(); ctx.globalAlpha = 0.33;
  ctx.strokeStyle = '#6b6378'; ctx.lineWidth = 4 * s;
  const y0 = -h / 2 + 96 * s + lineas.length * (size + 10 * s);
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 34 * s, y0 + i * 20 * s);
    ctx.lineTo(w / 2 - (i === 3 ? 140 * s : 34 * s), y0 + i * 20 * s);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

// ------------------------- Mercedes descalza, agarrada a los barrotes
// Se dibuja tras la verja: primero ella, después los barrotes por delante.
function mercedesEnLaVerja(ctx, x, yBase, s, t, opt = {}) {
  // bata larga en vez de pantalón
  ell(ctx, x, yBase + 4 * s, 48 * s, 12 * s, 'rgba(28,16,48,0.26)', 0);
  const ty = yBase - 210 * s;
  // cuerpo: bata de una pieza
  ctx.beginPath();
  ctx.moveTo(x - 38 * s, ty + 4 * s);
  ctx.lineTo(x + 38 * s, ty + 4 * s);
  ctx.lineTo(x + 52 * s, yBase - 6 * s);
  ctx.lineTo(x - 52 * s, yBase - 6 * s);
  ctx.closePath();
  fs(ctx, '#8e5f86', 5 * s);
  // flores de la bata
  ctx.save(); ctx.globalAlpha = 0.85;
  for (let i = 0; i < 8; i++) {
    ell(ctx, x - 30 * s + (i % 4) * 20 * s, ty + 40 * s + Math.floor(i / 4) * 52 * s,
        6 * s, 6 * s, 'rgba(255,236,190,0.9)', 0);
  }
  ctx.restore();
  // pies descalzos
  for (const sgn of [-1, 1]) {
    ell(ctx, x + sgn * 19 * s, yBase - 4 * s, 15 * s, 9 * s, C.skin[2], 4.5 * s);
  }
  // brazos levantados, agarrando los barrotes
  for (const sgn of [-1, 1]) {
    ctx.save();
    ctx.translate(x + sgn * 34 * s, ty + 22 * s);
    ctx.rotate(-sgn * 0.62);
    ctx.beginPath(); rr(ctx, -10 * s, -68 * s, 20 * s, 74 * s, 10 * s);
    fs(ctx, '#8e5f86', 5 * s);
    ell(ctx, 0, -72 * s, 12 * s, 12 * s, C.skin[2], 4.5 * s);
    ctx.restore();
  }
  // cabeza con pelo cano y gesto de fiebre
  A.head(ctx, {
    x, y: ty - 34 * s, s, skin: C.skin[2], hair: '#d8d2cc',
    hairStyle: 'bob', mood: opt.mood || 'worry',
  });
  // calor de la fiebre
  if (opt.fiebre !== false) {
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.5 + i / 3) % 1;
      ctx.save(); ctx.globalAlpha = (1 - ph) * 0.5;
      const yv = ty - 78 * s - ph * 46 * s;
      ctx.beginPath();
      ctx.moveTo(x - 22 * s + i * 22 * s, yv);
      ctx.quadraticCurveTo(x - 10 * s + i * 22 * s, yv - 16 * s, x - 22 * s + i * 22 * s, yv - 32 * s);
      ctx.lineWidth = 5 * s; ctx.strokeStyle = '#ff9a5a'; ctx.lineCap = 'round'; ctx.stroke();
      ctx.restore();
    }
  }
}

// ---------------------------------- ondas de sonido que salen del suelo
function ondasDelSuelo(ctx, x, y, t, k, col) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = k;
  for (let i = 0; i < 3; i++) {
    const ph = ((t * 0.85 + i / 3) % 1);
    ctx.save();
    ctx.globalAlpha = k * (1 - ph) * 0.85;
    ctx.strokeStyle = col || '#ffd84d';
    ctx.lineWidth = 6 - ph * 2.5;
    ctx.beginPath();
    ctx.ellipse(x, y, 70 + ph * 190, 22 + ph * 62, 0, Math.PI * 1.04, Math.PI * 1.96);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------- reloj de pueblo marcando las siete
function relojSiete(ctx, x, y, s, t) {
  ell(ctx, x, y, 78 * s, 78 * s, '#efe6cd', 6 * s);
  ell(ctx, x, y, 66 * s, 66 * s, '#f7f1e2', 0);
  ctx.save();
  ctx.strokeStyle = OUT; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.sin(a) * 54 * s, y - Math.cos(a) * 54 * s);
    ctx.lineTo(x + Math.sin(a) * 46 * s, y - Math.cos(a) * 46 * s);
    ctx.stroke();
  }
  // las siete en punto
  ctx.lineWidth = 7 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 30 * s, y + 20 * s); ctx.stroke();
  ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 46 * s); ctx.stroke();
  // segundero que corre
  ctx.save();
  ctx.strokeStyle = '#d4493f'; ctx.lineWidth = 3.5 * s;
  const a = (t * 0.8) % (Math.PI * 2);
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(a) * 42 * s, y - Math.cos(a) * 42 * s); ctx.stroke();
  ctx.restore();
  ell(ctx, x, y, 6 * s, 6 * s, OUT, 0);
  ctx.restore();
}

module.exports = {
  pala, hoyoPatio, yoelCavando, baldosasRojas, corteBajoElPatio,
  mudanzaAlOeste, recortePrensa, mercedesEnLaVerja, ondasDelSuelo, relojSiete,
};
