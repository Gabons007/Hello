'use strict';
// Escenarios y objetos para el dato de la Cofradia del Espiritu Santo
// de los Congos de Villa Mella. Ambiente de campo dominicano, sin caricatura.
const A = require('./art.js');
const { C, rr, fs, ell } = A;

const E = {
  nochePro: '#1a1140',
  nocheMed: '#2b1d5c',
  tierra: '#6b4b33',
  tierraClara: '#8a6442',
  tierraOsc: '#4a331f',
  verde: '#2f7a4f',
  verdeOsc: '#1d5436',
  tela: '#f1e7d2',
  telaSombra: '#d6c6a6',
  morado: '#7b3fe4',
  moradoOsc: '#4a1f96',
  cuero: '#c89155',
  cueroOsc: '#9a6a3a',
  madera: '#9a6a3f',
  maderaOsc: '#6f4a28',
  vela: '#ffd98a',
  llama: '#ffb547',
  blanco: '#ffffff',
};

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}

// ------------------------------------------------- fondos
function cieloNoche(ctx, W, H, t, opt = {}) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [
    [0, opt.top || '#140d33'], [0.45, opt.mid || '#241a56'], [1, opt.bot || '#3a2a63'],
  ]);
  ctx.fillRect(0, 0, W, H);
  // estrellas
  for (let i = 0; i < 46; i++) {
    const x = ((i * 137.5) % W), y = ((i * 211.3) % 560) + 20;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.1 + i));
    ctx.globalAlpha = tw * 0.75;
    ctx.beginPath(); ctx.arc(x, y, i % 7 === 0 ? 2.6 : 1.6, 0, Math.PI * 2);
    ctx.fillStyle = '#fff7e2'; ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function cieloTarde(ctx, W, H) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [
    [0, '#3d2a66'], [0.4, '#7b4a72'], [0.72, '#c9775c'], [1, '#e8a860'],
  ]);
  ctx.fillRect(0, 0, W, H);
}

function luna(ctx, x, y, r) {
  ctx.save();
  ctx.shadowColor = 'rgba(255,245,210,0.55)'; ctx.shadowBlur = 42;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#f6edc8'; ctx.fill();
  ctx.restore();
}

function loma(ctx, x, yBase, w, h, col) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, yBase);
  ctx.quadraticCurveTo(x - w * 0.22, yBase - h, x, yBase - h * 0.92);
  ctx.quadraticCurveTo(x + w * 0.26, yBase - h * 0.82, x + w / 2, yBase);
  ctx.closePath();
  ctx.fillStyle = col; ctx.fill();
}

function suelo(ctx, W, H, y, col, col2) {
  ctx.fillStyle = grad(ctx, 0, y, 0, H, [[0, col], [1, col2 || col]]);
  ctx.fillRect(0, y, W, H - y);
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y);
  ctx.lineWidth = 5; ctx.strokeStyle = A.OUT; ctx.stroke();
}

// mata de platano, tipica del patio dominicano
function platano(ctx, x, yBase, s, t, dark) {
  const sw = Math.sin(t * 0.8 + x) * 0.05;
  ctx.save(); ctx.translate(x, yBase); ctx.rotate(sw); ctx.scale(s, s);
  const col = dark ? '#16303a' : E.verde;
  const col2 = dark ? '#11262e' : E.verdeOsc;
  ctx.beginPath(); rr(ctx, -9, -150, 18, 150, 8); fs(ctx, dark ? '#13272f' : '#7d6a3e', dark ? 0 : 4);
  for (let i = 0; i < 6; i++) {
    const a = -1.9 + i * 0.62;
    ctx.save(); ctx.translate(0, -148); ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(70, -34, 150, -6);
    ctx.quadraticCurveTo(74, 18, 0, 14);
    ctx.closePath();
    fs(ctx, i % 2 ? col2 : col, dark ? 0 : 4);
    ctx.restore();
  }
  ctx.restore();
}

// bohio de tablas con techo de cana
function bohio(ctx, x, yBase, s, opt = {}) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  const w = 180, h = 112;
  if (opt.dark) {
    ctx.beginPath(); rr(ctx, -w / 2, -h, w, h, 6); fs(ctx, '#1b1540', 0);
    ctx.beginPath();
    ctx.moveTo(-w / 2 - 20, -h); ctx.lineTo(0, -h - 72); ctx.lineTo(w / 2 + 20, -h); ctx.closePath();
    fs(ctx, '#15103a', 0);
    ctx.restore(); return;
  }
  ell(ctx, 0, 4, w * 0.56, 12, 'rgba(28,16,48,0.22)', 0);
  // cuerpo de tablas
  ctx.beginPath(); rr(ctx, -w / 2, -h, w, h, 6); fs(ctx, opt.col || E.madera, 5);
  ctx.save();
  ctx.beginPath(); rr(ctx, -w / 2, -h, w, h, 6); ctx.clip();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(70,44,22,0.45)';
  for (let i = 1; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(-w / 2 + (w / 6) * i, -h); ctx.lineTo(-w / 2 + (w / 6) * i, 0); ctx.stroke();
  }
  ctx.restore();
  // techo de cana
  ctx.beginPath();
  ctx.moveTo(-w / 2 - 22, -h + 4); ctx.lineTo(0, -h - 74); ctx.lineTo(w / 2 + 22, -h + 4);
  ctx.closePath(); fs(ctx, '#9c8445', 5);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(-w / 2 - 22, -h + 4); ctx.lineTo(0, -h - 74); ctx.lineTo(w / 2 + 22, -h + 4); ctx.closePath(); ctx.clip();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(80,62,26,0.5)';
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 22, -h + 6); ctx.lineTo(i * 7, -h - 70); ctx.stroke(); }
  ctx.restore();
  // puerta y ventana
  ctx.beginPath(); rr(ctx, -26, -74, 52, 74, 4); fs(ctx, E.maderaOsc, 5);
  if (opt.luz) {
    ctx.beginPath(); rr(ctx, -22, -70, 44, 70, 3); fs(ctx, 'rgba(255,196,96,0.85)', 0);
  }
  ctx.beginPath(); rr(ctx, 42, -92, 40, 36, 4); fs(ctx, opt.luz ? '#ffcf7a' : '#3a2a4e', 5);
  ctx.restore();
}

// ------------------------------------------------- objetos del rito
// tumba de tierra con cruz de madera
function tumba(ctx, x, yBase, s, opt = {}) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  ell(ctx, 0, 6, 104, 20, 'rgba(28,16,48,0.25)', 0);
  // monticulo
  ctx.beginPath();
  ctx.moveTo(-96, 2);
  ctx.quadraticCurveTo(0, -56, 96, 2);
  ctx.closePath(); fs(ctx, E.tierra, 5);
  ctx.beginPath();
  ctx.moveTo(-96, 2); ctx.quadraticCurveTo(-20, -44, 20, -22); ctx.quadraticCurveTo(-30, -14, -96, 2);
  ctx.closePath(); fs(ctx, E.tierraClara, 0);
  // cruz
  ctx.beginPath(); rr(ctx, -9, -150, 18, 128, 5); fs(ctx, E.madera, 5);
  ctx.beginPath(); rr(ctx, -46, -118, 92, 17, 5); fs(ctx, E.madera, 5);
  if (opt.flores !== false) {
    for (const [fx, fc] of [[-54, '#e4575f'], [58, '#f0b53f'], [-24, '#ffffff']]) {
      ctx.beginPath(); ctx.arc(fx, -6, 9, 0, Math.PI * 2); fs(ctx, fc, 4);
      ctx.beginPath(); ctx.arc(fx, -6, 3.4, 0, Math.PI * 2); fs(ctx, '#fff0b8', 0);
    }
  }
  ctx.restore();
}

// tumulo: el armazon del velorio, telas y velas. muneco opcional encima
function tumulo(ctx, x, yBase, s, t, opt = {}) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  ell(ctx, 0, 8, 160, 26, 'rgba(28,16,48,0.3)', 0);

  // telon de fondo: pano colgado con una cruz, como en el velorio
  if (opt.telon !== false) {
    ctx.beginPath(); rr(ctx, -132, -330, 264, 300, 10); fs(ctx, '#2c1c56', 5);
    ctx.save();
    ctx.beginPath(); rr(ctx, -132, -330, 264, 300, 10); ctx.clip();
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(16,9,40,0.5)';
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 38, -330); ctx.lineTo(i * 34, -30); ctx.stroke(); }
    ctx.restore();
    // cruz de madera sobre el pano
    ctx.beginPath(); rr(ctx, -8, -300, 16, 110, 4); fs(ctx, E.madera, 4);
    ctx.beginPath(); rr(ctx, -40, -272, 80, 15, 4); fs(ctx, E.madera, 4);
    // festón superior
    ctx.beginPath();
    ctx.moveTo(-132, -330);
    for (let i = 0; i < 6; i++) ctx.quadraticCurveTo(-132 + 44 * i + 22, -306, -132 + 44 * (i + 1), -330);
    ctx.lineTo(132, -344); ctx.lineTo(-132, -344); ctx.closePath();
    fs(ctx, '#6d33d6', 4);
  }

  // base de madera
  ctx.beginPath(); rr(ctx, -138, -36, 276, 38, 8); fs(ctx, E.maderaOsc, 5);

  // tres gradas vestidas de tela, con el borde festoneado
  const niveles = [[118, 52], [92, 46], [62, 42]];
  let y = -36;
  for (let i = 0; i < niveles.length; i++) {
    const [w, h] = niveles[i];
    y -= h;
    ctx.beginPath(); rr(ctx, -w, y, w * 2, h + 10, 6);
    fs(ctx, i % 2 ? E.telaSombra : E.tela, 5);
    // pliegues verticales
    ctx.save();
    ctx.beginPath(); rr(ctx, -w, y, w * 2, h + 10, 6); ctx.clip();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(150,130,96,0.45)';
    for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(k * (w / 4.4), y); ctx.lineTo(k * (w / 4.4), y + h + 10); ctx.stroke(); }
    ctx.restore();
    // hem festoneado colgando del borde
    const n = Math.max(4, Math.round(w / 22));
    ctx.beginPath();
    ctx.moveTo(-w, y + h + 6);
    for (let k = 0; k < n; k++) {
      const x0 = -w + (2 * w / n) * k, x1 = -w + (2 * w / n) * (k + 1);
      ctx.quadraticCurveTo((x0 + x1) / 2, y + h + 24, x1, y + h + 6);
    }
    ctx.lineTo(w, y + h - 2); ctx.lineTo(-w, y + h - 2); ctx.closePath();
    fs(ctx, i % 2 ? '#e3d4b2' : '#cbb994', 4);
    // cinta morada
    ctx.beginPath(); rr(ctx, -w, y + 4, w * 2, 9, 4); fs(ctx, '#6d33d6', 0);
  }

  if (opt.velas !== false) { for (const vx of [-116, 116]) vela(ctx, vx, -42, 1.1, t); }

  if (opt.muneco) {
    const k = opt.munecoIn == null ? 1 : opt.munecoIn;
    const a = Math.max(0, Math.min(1, k * 3));
    ctx.save();
    ctx.translate(0, y - 8 + (1 - k) * -110);
    ctx.globalAlpha = a;
    muneco(ctx, 0, 0, 1.18);
    ctx.restore();
  }
  ctx.restore();
}

// muneco de trapo que representa al difunto
function muneco(ctx, x, yBase, s) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  // cuerpo
  ctx.beginPath(); rr(ctx, -26, -66, 52, 66, 14); fs(ctx, E.tela, 5);
  // brazos
  ctx.beginPath(); rr(ctx, -52, -58, 28, 15, 7); fs(ctx, E.tela, 5);
  ctx.beginPath(); rr(ctx, 24, -58, 28, 15, 7); fs(ctx, E.tela, 5);
  // cabeza
  ctx.beginPath(); ctx.arc(0, -84, 23, 0, Math.PI * 2); fs(ctx, '#e8dcc2', 5);
  // panuelo
  ctx.beginPath();
  ctx.moveTo(-24, -92); ctx.quadraticCurveTo(0, -112, 24, -92);
  ctx.quadraticCurveTo(0, -100, -24, -92); ctx.closePath(); fs(ctx, '#b63f5a', 4);
  // cara apenas sugerida, con respeto
  ctx.beginPath(); ctx.arc(-8, -86, 2.6, 0, Math.PI * 2); fs(ctx, A.OUT, 0);
  ctx.beginPath(); ctx.arc(8, -86, 2.6, 0, Math.PI * 2); fs(ctx, A.OUT, 0);
  // cinta en la cintura
  ctx.beginPath(); rr(ctx, -27, -34, 54, 10, 4); fs(ctx, '#6d33d6', 4);
  ctx.restore();
}

function vela(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); rr(ctx, -8, -44, 16, 44, 5); fs(ctx, '#fdf3dc', 4);
  const fl = 1 + Math.sin(t * 7 + x) * 0.14;
  ctx.save(); ctx.translate(0, -46); ctx.scale(1, fl);
  ctx.save();
  ctx.shadowColor = 'rgba(255,186,80,0.9)'; ctx.shadowBlur = 24;
  ctx.beginPath(); ctx.ellipse(0, -9, 7, 14, 0, 0, Math.PI * 2); fs(ctx, E.llama, 0);
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, -6, 3.4, 7, 0, 0, Math.PI * 2); fs(ctx, '#fff2c2', 0);
  ctx.restore();
  ctx.restore();
}

// tambor congo: largo, de cuero, se toca con las manos
function tamborCongo(ctx, x, yBase, s, t, opt = {}) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  const hit = opt.hit ? Math.max(0, Math.sin(t * (opt.rate || 7))) : 0;
  ell(ctx, 0, 4, 52, 13, 'rgba(28,16,48,0.28)', 0);
  // cuerpo conico de madera
  ctx.beginPath();
  ctx.moveTo(-46, -150); ctx.lineTo(46, -150);
  ctx.lineTo(30, 0); ctx.lineTo(-30, 0); ctx.closePath();
  fs(ctx, E.madera, 5);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-46, -150); ctx.lineTo(46, -150); ctx.lineTo(30, 0); ctx.lineTo(-30, 0); ctx.closePath();
  ctx.clip();
  ctx.fillStyle = 'rgba(80,50,24,0.35)';
  ctx.fillRect(6, -150, 46, 150);
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(96,62,30,0.5)';
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 18, -150); ctx.lineTo(i * 12, 0); ctx.stroke(); }
  ctx.restore();
  // aro y parche de cuero
  ctx.save(); ctx.translate(0, -150 + hit * 2.5);
  ell(ctx, 0, 0, 50, 16, E.cueroOsc, 5);
  ell(ctx, 0, -3, 43, 13, E.cuero, 4);
  ell(ctx, -10, -6, 20, 6, '#e8bd84', 0);
  ctx.restore();
  // cuerdas de tension
  ctx.lineWidth = 4; ctx.strokeStyle = E.cueroOsc; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(i * 17, -142); ctx.lineTo(i * 13, -78); ctx.stroke();
  }
  ctx.beginPath(); rr(ctx, -37, -84, 74, 11, 5); fs(ctx, E.cueroOsc, 0);
  ctx.restore();
}

// tocador: persona sentada o de pie tocando el congo
function tocador(ctx, o) {
  const { x, y, s = 1, t = 0 } = o;
  const rate = o.rate || 7;
  const golpe = Math.sin(t * rate);
  const piel = o.skin || C.skin[2];
  const sg = o.lado === 'izq' ? -1 : 1;
  ctx.save();
  // 1. la persona, detras: sus propias manos caen a la altura del parche
  A.person(ctx, {
    x, y, s, t,
    skin: piel,
    shirt: o.shirt || '#e8e2d2',
    pants: o.pants || '#4a3f66',
    shoe: '#5a4028',
    hair: '#17101f',
    hairStyle: o.hairStyle || 'curly',
    mood: o.mood || 'calm',
    pose: 'stand',
  });
  // 2. el tambor, delante, con el parche justo bajo las manos
  const dx = sg * 40 * s;
  tamborCongo(ctx, x + dx, y + 46 * s, s * 0.85, t, { hit: true, rate });
  // 3. las manos, encima del parche, marcando el golpe
  const ty = y + 46 * s - 150 * 0.85 * s;
  ell(ctx, x + dx - 26 * s, ty - 7 * s + golpe * 9 * s, 13 * s, 10 * s, piel, 4.5 * s);
  ell(ctx, x + dx + 24 * s, ty - 7 * s - golpe * 9 * s, 13 * s, 10 * s, piel, 4.5 * s);
  ctx.restore();
}

// paloma del Espiritu Santo
function paloma(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.6) * 6); ctx.scale(s, s);
  const ala = Math.sin(t * 3.4) * 0.35;
  ctx.save();
  ctx.shadowColor = 'rgba(255,245,210,0.75)'; ctx.shadowBlur = 30;
  // cuerpo
  ctx.beginPath(); ctx.ellipse(0, 0, 30, 20, -0.12, 0, Math.PI * 2); fs(ctx, '#fdfbf2', 5);
  ctx.restore();
  // cola
  ctx.beginPath(); ctx.moveTo(24, 2); ctx.lineTo(58, -8); ctx.lineTo(56, 12); ctx.closePath(); fs(ctx, '#f2ecdc', 5);
  // cabeza
  ctx.beginPath(); ctx.arc(-26, -12, 13, 0, Math.PI * 2); fs(ctx, '#fdfbf2', 5);
  ctx.beginPath(); ctx.moveTo(-38, -12); ctx.lineTo(-50, -8); ctx.lineTo(-38, -5); ctx.closePath(); fs(ctx, '#e8a33c', 0);
  ctx.beginPath(); ctx.arc(-29, -15, 2.6, 0, Math.PI * 2); fs(ctx, A.OUT, 0);
  // alas
  for (const sgn of [-1, 1]) {
    ctx.save(); ctx.rotate(sgn * ala * 0.5);
    ctx.beginPath();
    ctx.moveTo(-4, -6);
    ctx.quadraticCurveTo(6, -46 - sgn * 8, 36, -34 - sgn * 6);
    ctx.quadraticCurveTo(14, -12, -4, -6);
    ctx.closePath(); fs(ctx, sgn > 0 ? '#ffffff' : '#eee6d2', 5);
    ctx.restore();
  }
  ctx.restore();
}

// figura del difunto, translucida
function espiritu(ctx, o) {
  const { x, y, s = 1, t = 0 } = o;
  ctx.save();
  ctx.globalAlpha = o.alpha == null ? 0.55 : o.alpha;
  ctx.save();
  ctx.shadowColor = 'rgba(150,200,255,0.65)'; ctx.shadowBlur = 26;
  A.person(ctx, {
    x, y: y + Math.sin(t * 1.4) * 4, s, t,
    skin: '#bcd3ef', shirt: '#cfe0f5', pants: '#b7c9e6', shoe: '#aabdd8',
    hair: '#8fa8c9', hairStyle: o.hairStyle || 'short', mood: o.mood || 'calm', pose: 'stand',
  });
  ctx.restore();
  ctx.restore();
}

// cinta de anos pasando
function anosPasando(ctx, x, y, s, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const items = ['AÑO 1', 'AÑO 2', 'AÑO 3'];
  for (let i = 0; i < 3; i++) {
    const on = k > i * 0.3;
    const px = (i - 1) * 180;
    ctx.beginPath(); rr(ctx, px - 74, -36, 148, 72, 16);
    fs(ctx, on ? '#6d33d6' : 'rgba(40,26,76,0.85)', 5);
    ctx.fillStyle = on ? '#ffffff' : 'rgba(220,210,245,0.55)';
    ctx.font = '700 40px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(items[i], px, 2);
  }
  ctx.restore();
}

// tarjeta de fuente
function tarjetaFuente(ctx, x, y, w, lines, opt = {}) {
  ctx.save(); ctx.translate(x, y);
  const lh = 46, h = lines.length * lh + 44;
  ctx.beginPath(); rr(ctx, -w / 2, -h / 2, w, h, 20);
  fs(ctx, opt.bg || 'rgba(24,15,54,0.94)', 5);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < lines.length; i++) {
    const [txt, size, col] = lines[i];
    ctx.font = `700 ${size || 34}px Poppins`;
    ctx.fillStyle = col || '#ffffff';
    ctx.fillText(txt, 0, -h / 2 + 30 + i * lh + lh / 2 - 8);
  }
  ctx.restore();
}

// etiqueta de nombre, con una linea que apunta
function etiqueta(ctx, text, x, y, opt = {}) {
  ctx.save();
  const size = opt.size || 32;
  ctx.font = `700 ${size}px Poppins`;
  const tw = ctx.measureText(text).width;
  const w = tw + 38, h = size + 26;
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, h / 2);
  fs(ctx, opt.bg || '#1f1448', 4);
  ctx.fillStyle = opt.col || '#ffd84d';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  if (opt.to) {
    ctx.beginPath();
    ctx.moveTo(x, y + h / 2); ctx.lineTo(opt.to[0], opt.to[1]);
    ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(255,216,77,0.8)'; ctx.stroke();
    ctx.beginPath(); ctx.arc(opt.to[0], opt.to[1], 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd84d'; ctx.fill();
  }
  ctx.restore();
}

// mapa de la isla con la marca de Villa Mella
function islaConPin(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-230, 10);
  ctx.quadraticCurveTo(-180, -52, -70, -46);
  ctx.quadraticCurveTo(10, -72, 120, -44);
  ctx.quadraticCurveTo(206, -56, 236, -8);
  ctx.quadraticCurveTo(190, 46, 96, 40);
  ctx.quadraticCurveTo(10, 72, -86, 52);
  ctx.quadraticCurveTo(-186, 62, -230, 10);
  ctx.closePath();
  fs(ctx, '#4e9169', 5);
  // frontera con Haiti
  ctx.beginPath(); ctx.moveTo(-54, -48); ctx.lineTo(-40, 2); ctx.lineTo(-58, 54);
  ctx.lineWidth = 4; ctx.setLineDash([9, 8]); ctx.strokeStyle = 'rgba(20,12,34,0.6)'; ctx.stroke();
  ctx.setLineDash([]);
  // pin en la capital, costa sur
  const px = 86, py = 30;
  const bob = Math.sin(t * 3) * 4;
  ctx.save(); ctx.translate(px, py + bob);
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.quadraticCurveTo(-22, -22, -14, -40);
  ctx.quadraticCurveTo(-6, -58, 0, -58); ctx.quadraticCurveTo(6, -58, 14, -40);
  ctx.quadraticCurveTo(22, -22, 0, 0); ctx.closePath();
  fs(ctx, '#e04a4a', 5);
  ctx.beginPath(); ctx.arc(0, -40, 8, 0, Math.PI * 2); fs(ctx, '#fff2c2', 0);
  ctx.restore();
  ctx.restore();
}

function niebla(ctx, W, H, t, strength) {
  const s = strength == null ? 0.12 : strength;
  for (let i = 0; i < 3; i++) {
    const y = H * (0.52 + i * 0.13);
    const off = ((t * (7 + i * 4)) % (W + 400)) - 200;
    ctx.save();
    ctx.globalAlpha = s * (1 - i * 0.22);
    ctx.beginPath(); ctx.ellipse(off, y, 320, 48, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#cfc4ef'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(off - 420, y + 26, 280, 40, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#cfc4ef'; ctx.fill();
    ctx.restore();
  }
}

function luzAmbiente(ctx, W, H, x, y, r, col) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col || 'rgba(255,186,96,0.34)');
  g.addColorStop(1, 'rgba(255,186,96,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function vineta(ctx, W, H, amt) {
  const g = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.22, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(8,4,20,${amt == null ? 0.55 : amt})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

module.exports = {
  E, cieloNoche, cieloTarde, luna, loma, suelo, platano, bohio,
  tumba, tumulo, muneco, vela, tamborCongo, tocador, paloma, espiritu,
  anosPasando, tarjetaFuente, etiqueta, islaConPin, niebla, luzAmbiente, vineta,
};
