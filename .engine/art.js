'use strict';
const OUT = '#1c1030';

const C = {
  out: OUT,
  skin: ['#d99a68', '#c07c4c', '#9c5f35', '#7d4a28'],
  hair: ['#241326', '#3a2018', '#140c1c'],
  white: '#ffffff',
  cream: '#f3e6cd',
  sand: '#e6d1a4',
  sandDark: '#c9ae7e',
  seaDeep: '#12576b',
  sea: '#1b7f96',
  seaLight: '#35a7bd',
  foam: '#dff3f7',
  wood: '#b2794a',
  woodDark: '#8a5a32',
  woodLight: '#cf9a66',
  palm: '#2f8a58',
  palmDark: '#1f6440',
  trunk: '#8a6a44',
  red: '#d4493f',
  yellow: '#ffd84d',
  purple: '#7b3fe4',
  purpleDark: '#4a1f96',
  stone: '#9aa2b1',
  night: '#241a44',
};

function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function fs(ctx, fill, lw) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.stroke(); }
}

function ell(ctx, x, y, rx, ry, fill, lw) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  fs(ctx, fill, lw);
}

// ---------- faces ----------
function eyes(ctx, x, y, s, mood) {
  const dx = 11 * s, ry = 10 * s, rx = 9 * s;
  for (const sgn of [-1, 1]) {
    const ex = x + sgn * dx;
    if (mood === 'closed' || mood === 'sad2') {
      ctx.beginPath();
      ctx.arc(ex, y, 8 * s, Math.PI * 1.05, Math.PI * 1.95);
      ctx.lineWidth = 3.2 * s; ctx.strokeStyle = OUT; ctx.lineCap = 'round'; ctx.stroke();
      continue;
    }
    let w = rx, h = ry;
    if (mood === 'shock' || mood === 'fear') { w = rx * 1.2; h = ry * 1.35; }
    ell(ctx, ex, y, w, h, '#ffffff', 3 * s);
    let px = 0, py = 0;
    if (mood === 'fear') py = -2.5 * s;
    if (mood === 'look') px = sgn * 2 * s;
    if (mood === 'down') py = 3 * s;
    ell(ctx, ex + px, y + py, 4.6 * s, 4.8 * s, OUT, 0);
  }
}

function brows(ctx, x, y, s, mood) {
  ctx.lineWidth = 4.4 * s; ctx.strokeStyle = OUT; ctx.lineCap = 'round';
  for (const sgn of [-1, 1]) {
    const ex = x + sgn * 11 * s;
    let a = 0, up = 0;
    if (mood === 'shock' || mood === 'fear') up = -4 * s;
    if (mood === 'sad' || mood === 'sad2') { a = sgn * 0.3; up = -1 * s; }
    if (mood === 'angry') a = -sgn * 0.3;
    ctx.save();
    ctx.translate(ex, y - 15 * s + up);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(-7 * s, 0); ctx.lineTo(7 * s, 0);
    ctx.stroke();
    ctx.restore();
  }
}

function mouth(ctx, x, y, s, mood) {
  ctx.lineWidth = 3.4 * s; ctx.strokeStyle = OUT; ctx.lineCap = 'round';
  if (mood === 'shock' || mood === 'fear') {
    ell(ctx, x, y + 2 * s, 6.5 * s, 9 * s, OUT, 0);
  } else if (mood === 'smile') {
    ctx.beginPath(); ctx.arc(x, y - 4 * s, 10 * s, 0.22 * Math.PI, 0.78 * Math.PI); ctx.stroke();
  } else if (mood === 'sad' || mood === 'sad2') {
    ctx.beginPath(); ctx.arc(x, y + 10 * s, 9 * s, 1.22 * Math.PI, 1.78 * Math.PI); ctx.stroke();
  } else if (mood === 'talk') {
    ell(ctx, x, y + 1 * s, 7 * s, 6 * s, OUT, 0);
  } else {
    ctx.beginPath(); ctx.moveTo(x - 8 * s, y); ctx.lineTo(x + 8 * s, y); ctx.stroke();
  }
}

// head with simple hair styles
function head(ctx, o) {
  const { x, y, s = 1 } = o;
  const skin = o.skin || C.skin[1];
  const hair = o.hair || C.hair[0];
  const mood = o.mood || 'calm';
  const style = o.hairStyle || 'short';

  // hair back mass
  if (style === 'long' || style === 'bob') {
    ctx.beginPath();
    rr(ctx, x - 36 * s, y - 40 * s, 72 * s, (style === 'long' ? 108 : 86) * s, 30 * s);
    fs(ctx, hair, 5 * s);
  }
  // face
  ctx.beginPath();
  rr(ctx, x - 31 * s, y - 36 * s, 62 * s, 76 * s, 24 * s);
  fs(ctx, skin, 5 * s);
  // ears
  ell(ctx, x - 32 * s, y + 4 * s, 7 * s, 10 * s, skin, 4.5 * s);
  ell(ctx, x + 32 * s, y + 4 * s, 7 * s, 10 * s, skin, 4.5 * s);
  // hair front
  ctx.save();
  ctx.beginPath();
  rr(ctx, x - 31 * s, y - 36 * s, 62 * s, 76 * s, 24 * s);
  ctx.clip();
  ctx.beginPath();
  if (style === 'bald') { /* none */ }
  else if (style === 'curly') {
    for (let i = -3; i <= 3; i++) ctx.ellipse(x + i * 11 * s, y - 32 * s + Math.abs(i) * 2 * s, 11 * s, 12 * s, 0, 0, Math.PI * 2);
    fs(ctx, hair, 0);
  } else {
    rr(ctx, x - 34 * s, y - 42 * s, 68 * s, 30 * s, 14 * s);
    fs(ctx, hair, 0);
  }
  ctx.restore();
  // hat
  if (o.hat === 'straw') {
    ctx.beginPath(); ell(ctx, x, y - 36 * s, 50 * s, 9 * s, '#e3c278', 5 * s);
    ctx.beginPath(); rr(ctx, x - 24 * s, y - 60 * s, 48 * s, 28 * s, 12 * s); fs(ctx, '#e3c278', 5 * s);
    ctx.beginPath(); rr(ctx, x - 24 * s, y - 46 * s, 48 * s, 8 * s, 4 * s); fs(ctx, '#b4853e', 0);
  }
  brows(ctx, x, y - 6 * s, s, mood);
  eyes(ctx, x, y - 2 * s, s, mood);
  // nose
  ctx.lineWidth = 3.2 * s; ctx.strokeStyle = OUT; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y + 6 * s); ctx.lineTo(x - 4 * s, y + 13 * s); ctx.lineTo(x + 2 * s, y + 13 * s); ctx.stroke();
  mouth(ctx, x, y + 25 * s, s, mood);
}

// full standing/running person
function person(ctx, o) {
  const { x, y, s = 1 } = o;           // y = feet line
  const skin = o.skin || C.skin[1];
  const shirt = o.shirt || '#4a7fb5';
  const pants = o.pants || '#3d4f6b';
  const pose = o.pose || 'stand';
  const t = o.t || 0;
  const hs = 58 * s;                    // head height offset
  const torsoH = 92 * s, torsoW = 74 * s;
  const legH = 86 * s;
  const ty = y - legH - torsoH;         // torso top

  const bob = pose === 'run' ? Math.abs(Math.sin(t * 10)) * -9 * s : 0;
  ctx.save();
  if (o.flip) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
  if (pose === 'run') { ctx.translate(x, y); ctx.rotate(-0.09); ctx.translate(-x, -y + bob); }

  // shadow
  ell(ctx, x, y + 4 * s, 46 * s, 11 * s, 'rgba(28,16,48,0.22)', 0);

  // legs
  const swing = pose === 'run' ? Math.sin(t * 10) * 0.78 : (pose === 'walk' ? Math.sin(t * 4) * 0.3 : 0);
  for (const sgn of [-1, 1]) {
    ctx.save();
    ctx.translate(x + sgn * 17 * s, y - legH);
    ctx.rotate(sgn * swing);
    ctx.beginPath(); rr(ctx, -13 * s, 0, 26 * s, legH, 12 * s); fs(ctx, pants, 5 * s);
    ell(ctx, 0, legH + 2 * s, 16 * s, 9 * s, o.shoe || '#6b4a30', 4.5 * s);
    ctx.restore();
  }
  // torso
  ctx.beginPath(); rr(ctx, x - torsoW / 2, ty, torsoW, torsoH + 14 * s, 22 * s); fs(ctx, shirt, 5 * s);

  // arms
  const aSw = pose === 'run' ? 0 : (pose === 'point' ? 0 : Math.sin(t * 2) * 0.08);
  for (const sgn of [-1, 1]) {
    ctx.save();
    ctx.translate(x + sgn * (torsoW / 2 - 4 * s), ty + 18 * s);
    let rot = sgn * (0.12 + aSw * sgn);
    if (pose === 'run') rot = sgn * (0.2 + Math.sin(t * 10 + (sgn > 0 ? 0 : Math.PI)) * 0.72);
    if (pose === 'up') rot = -sgn * 2.75;
    if (pose === 'point' && sgn === 1) rot = 1.45;
    if (pose === 'shrug') rot = sgn * 0.52;
    ctx.rotate(rot);
    ctx.beginPath(); rr(ctx, -11 * s, -6 * s, 22 * s, 80 * s, 11 * s); fs(ctx, shirt, 5 * s);
    ell(ctx, 0, 80 * s, 12 * s, 12 * s, skin, 4.5 * s);
    ctx.restore();
  }
  ctx.restore();

  head(ctx, { x, y: ty - hs + 30 * s + (pose === 'run' ? bob - 6 * s : 0), s, skin, hair: o.hair, mood: o.mood, hairStyle: o.hairStyle, hat: o.hat });
}

module.exports = { C, rr, fs, ell, head, person, eyes, mouth, OUT };
