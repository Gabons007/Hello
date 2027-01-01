'use strict';
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs0 = require('fs');
const { SHOTS, W, H } = require(process.env.SCENES || './escenas.js');
const A = require('./art.js');
const P = require('./props.js');

GlobalFonts.registerFromPath('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 'Poppins');

const ALIGN = JSON.parse(fs0.readFileSync(process.argv[2], 'utf8'));
const OUTW = 1080, OUTH = 1920, FPS = 30, SCALE = 1.5;
const DUR = ALIGN.dur;
const NFRAMES = Math.round(DUR * FPS);
const CHIP = process.argv[3] || 'DATO REAL';

// ---- build subtitle groups (never crossing a spoken segment) ----
const meas = createCanvas(10, 10).getContext('2d');
const SUB_SIZE = 60, SUB_MAX_W = 600, SUB_Y = 1000;

const groups = [];
let wi = 0;
for (const seg of ALIGN.segs) {
  const n = seg.txt.split(/\s+/).length;
  const segWords = ALIGN.words.slice(wi, wi + n);
  wi += n;
  let cur = [];
  const flush = () => { if (cur.length) { groups.push(cur); cur = []; } };
  for (const w of segWords) {
    const trial = [...cur, w];
    meas.font = `700 ${SUB_SIZE}px Poppins`;
    const width = trial.map(x => meas.measureText(x.w).width).reduce((a, b) => a + b, 0)
                + (trial.length - 1) * 22;
    if (cur.length >= 4 || (cur.length && width > SUB_MAX_W)) { flush(); cur = [w]; }
    else cur = trial;
  }
  flush();
}
for (const g of groups) { g.s = g[0].s; g.e = g[g.length - 1].e; }

function activeGroup(t) {
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    const next = groups[i + 1];
    const end = next ? Math.min(g.e + 0.35, next.s) : g.e + 0.35;
    if (t >= g.s - 0.06 && t < end) return g;
  }
  return null;
}

function drawSubs(ctx, t) {
  const g = activeGroup(t);
  if (!g) return;
  let size = SUB_SIZE;
  ctx.font = `700 ${size}px Poppins`;
  let widths = g.map(x => ctx.measureText(x.w).width);
  let total = widths.reduce((a, b) => a + b, 0) + (g.length - 1) * 22;
  while (total > 640 && size > 36) {
    size -= 2;
    ctx.font = `700 ${size}px Poppins`;
    widths = g.map(x => ctx.measureText(x.w).width);
    total = widths.reduce((a, b) => a + b, 0) + (g.length - 1) * 22;
  }
  let x = W / 2 - total / 2;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  for (let i = 0; i < g.length; i++) {
    const w = g[i];
    const active = t >= w.s && t < w.e;
    const age = t - w.s;
    const bounce = active && age < 0.16 ? 1 + 0.11 * Math.sin((age / 0.16) * Math.PI) : 1;
    ctx.save();
    ctx.translate(x + widths[i] / 2, SUB_Y);
    ctx.scale(bounce, bounce);
    ctx.lineWidth = size * 0.26; ctx.strokeStyle = A.OUT; ctx.lineJoin = 'round';
    ctx.font = `700 ${size}px Poppins`;
    ctx.textAlign = 'center';
    ctx.strokeText(w.w, 0, 0);
    ctx.fillStyle = active ? '#ffd84d' : '#ffffff';
    ctx.fillText(w.w, 0, 0);
    ctx.restore();
    x += widths[i] + 22;
  }
}

function drawChip(ctx, t, text) {
  if (!text) return;
  const CHIP = text;
  const size = 34;
  ctx.font = `700 ${size}px Poppins`;
  const tw = ctx.measureText(CHIP).width;
  const w = tw + 58, h = 62, x = W / 2 - w / 2, y = 70;
  ctx.save();
  ctx.shadowColor = 'rgba(123,63,228,0.75)'; ctx.shadowBlur = 22;
  ctx.beginPath(); A.rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = '#6d33d6'; ctx.fill();
  ctx.restore();
  ctx.beginPath(); A.rr(ctx, x, y, w, h, h / 2);
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(205,180,255,0.9)'; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${size}px Poppins`;
  ctx.fillText(CHIP, W / 2, y + h / 2 + 1);
}

const canvas = createCanvas(OUTW, OUTH);
const ctx = canvas.getContext('2d');

const ONLY = process.argv[4] ? process.argv[4].split(',').map(Number) : null;

const F0 = process.env.FRAME_FROM ? parseInt(process.env.FRAME_FROM) : 0;
const F1 = process.env.FRAME_TO ? Math.min(parseInt(process.env.FRAME_TO), NFRAMES) : NFRAMES;
for (let f = F0; f < F1; f++) {
  const t = f / FPS;
  if (ONLY && !ONLY.some(x => Math.abs(t - x) < 1 / FPS / 1.5)) continue;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, OUTW, OUTH);
  ctx.scale(SCALE, SCALE);

  const shot = SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  ctx.save();
  shot.f(ctx, t, t - shot.a, Math.min(shot.b, DUR) - shot.a);
  ctx.restore();

  // short cross-fade in from black at each cut
  const since = t - shot.a;
  if (since < 0.14 && !shot.corte) {
    ctx.fillStyle = `rgba(12,6,26,${(1 - since / 0.14) * 0.55})`;
    ctx.fillRect(0, 0, W, H);
  }

  drawChip(ctx, t, shot.chip === undefined ? CHIP : shot.chip);
  drawSubs(ctx, t);
  ctx.restore();

  if (ONLY) {
    fs0.writeFileSync(`${process.env.FRAMEDIR || '/tmp'}/chk_${t.toFixed(1)}.png`, canvas.toBuffer('image/png'));
  } else {
    const img = ctx.getImageData(0, 0, OUTW, OUTH);
    let off = 0;
    const buf = Buffer.from(img.data.buffer, img.data.byteOffset, img.data.byteLength);
    while (off < buf.length) off += fs0.writeSync(1, buf, off, buf.length - off);
  }
}
if (!ONLY) process.stderr.write(`frames ${F0}-${F1} de ${NFRAMES} dur=${DUR.toFixed(2)}\n`);
