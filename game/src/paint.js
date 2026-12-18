// paint.js - every pixel of the lantern table: night river backdrop,
// sidebar ledger, both hands, the three lanes, cards, portraits, banners,
// title / win / loss screens, and particle flourishes.

import { SUITS, SUIT_ORDER, LANES, FOES } from './cards.js';
import { laneTotal, cardPower } from './engine.js';

export const W = 1280;
export const H = 720;
export const LAYOUT = {
  sidebarW: 208,
  laneX: [224, 566, 908],
  laneW: 328,
  laneY: 198,
  laneH: 256,
  foeHandY: 58,
  foeCardW: 96,
  foeCardH: 130,
  handY: 526,
  cardW: 140,
  cardH: 178,
  endTurn: { x: 1096, y: 458, w: 160, h: 50 },
  startBtn: { x: 490, y: 560, w: 300, h: 62 },
  nextBtn: { x: 490, y: 500, w: 300, h: 58 },
};

const INK = '#f4ead2';
const DIM = '#a9b4d6';
const GOLD = '#ffd166';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color = INK, align = 'left', weight = '700', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wrap(ctx, str, x, y, maxW, size, color, lineH) {
  ctx.font = `600 ${size}px Arial, sans-serif`;
  const words = str.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxW && line) {
      text(ctx, line, x, yy, size, color, 'center', '600', 'Arial, sans-serif');
      line = word;
      yy += lineH;
    } else line = trial;
  }
  if (line) text(ctx, line, x, yy, size, color, 'center', '600', 'Arial, sans-serif');
  return yy;
}

// ---- backdrop: moonlit river, string lanterns, far shore ----
export function paintBackdrop(ctx, now) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0a1230');
  sky.addColorStop(0.55, '#14264f');
  sky.addColorStop(1, '#0b3a4a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // stars
  ctx.fillStyle = 'rgba(255,244,214,0.8)';
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173) % W;
    const sy = (i * 97) % 300;
    const tw = 0.5 + 0.5 * Math.sin(now / 700 + i * 1.7);
    ctx.globalAlpha = 0.25 + tw * 0.55;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // moon
  const moon = ctx.createRadialGradient(1150, 74, 8, 1150, 74, 90);
  moon.addColorStop(0, 'rgba(255,240,200,0.95)');
  moon.addColorStop(0.35, 'rgba(255,226,160,0.35)');
  moon.addColorStop(1, 'rgba(255,226,160,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(1040, 0, 240, 190);
  ctx.fillStyle = '#ffefc4';
  ctx.beginPath(); ctx.arc(1150, 74, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(210,190,140,0.5)';
  ctx.beginPath(); ctx.arc(1138, 64, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1162, 86, 5, 0, Math.PI * 2); ctx.fill();
  // far shore hills
  ctx.fillStyle = '#0d1d3d';
  ctx.beginPath();
  ctx.moveTo(0, 210);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 190 + Math.sin(x / 170) * 26);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  // river sheen
  ctx.fillStyle = 'rgba(47,183,255,0.10)';
  for (let i = 0; i < 26; i++) {
    const y = 470 + i * 10;
    const wob = Math.sin(now / 900 + i * 2.1) * 30;
    ctx.fillRect(240 + ((i * 211) % 900) + wob, y, 60 + (i % 4) * 22, 3);
  }
  // string lanterns across the top
  for (let s = 0; s < 3; s++) {
    const y0 = 6 + s * 4;
    ctx.strokeStyle = 'rgba(20,16,40,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(200 + s * 350, y0);
    ctx.quadraticCurveTo(375 + s * 350, y0 + 56, 550 + s * 350, y0);
    ctx.stroke();
    for (let i = 1; i < 6; i++) {
      const t = i / 6;
      const x = 200 + s * 350 + t * 350;
      const y = y0 + Math.sin(t * Math.PI) * 42;
      const hue = ['#ff7a2f', '#ffd166', '#2fe0b0', '#2fb7ff', '#b78cff'][(i + s) % 5];
      const glow = ctx.createRadialGradient(x, y + 14, 2, x, y + 14, 30);
      glow.addColorStop(0, hue + 'cc');
      glow.addColorStop(1, hue + '00');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 30, y - 16, 60, 60);
      ctx.fillStyle = hue;
      rr(ctx, x - 9, y + 4, 18, 22, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      rr(ctx, x - 4, y + 8, 8, 14, 4); ctx.fill();
    }
  }
}

// ---- suit glyphs, told apart by shape as well as colour ----
export function suitGlyph(ctx, suit, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  const s = size;
  if (suit === 'ember') { // flame
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.75, -s * 0.25, s * 0.62, s * 0.55, 0, s * 0.9);
    ctx.bezierCurveTo(-s * 0.62, s * 0.55, -s * 0.75, -s * 0.25, 0, -s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.25);
    ctx.bezierCurveTo(s * 0.38, s * 0.2, s * 0.3, s * 0.6, 0, s * 0.82);
    ctx.bezierCurveTo(-s * 0.3, s * 0.6, -s * 0.38, s * 0.2, 0, -s * 0.25);
    ctx.fill();
  } else if (suit === 'tide') { // droplet
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.8, s * 0.1, s * 0.72, s * 0.62, 0, s * 0.88);
    ctx.bezierCurveTo(-s * 0.72, s * 0.62, -s * 0.8, s * 0.1, 0, -s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.arc(-s * 0.24, s * 0.3, s * 0.17, 0, Math.PI * 2); ctx.fill();
  } else if (suit === 'gale') { // feather swirl
    ctx.lineWidth = s * 0.34;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.72, Math.PI * 0.15, Math.PI * 1.55);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s * 0.12, s * 0.05, s * 0.34, Math.PI * 1.1, Math.PI * 2.5);
    ctx.stroke();
  } else { // stone peak
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, s * 0.85);
    ctx.lineTo(-s * 0.25, -s * 0.55);
    ctx.lineTo(s * 0.18, -s * 0.05);
    ctx.lineTo(s * 0.5, -s * 0.95);
    ctx.lineTo(s * 0.95, s * 0.85);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(s * 0.5, -s * 0.95);
    ctx.lineTo(s * 0.68, -s * 0.5);
    ctx.lineTo(s * 0.5, -s * 0.62);
    ctx.lineTo(s * 0.34, -s * 0.5);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// ---- one card, big power, big suit, cost gem, name and rule ----
export function paintCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  const lift = opts.lift || 0;
  y -= lift;
  ctx.save();
  if (opts.angle) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(opts.angle);
    ctx.translate(-w / 2, -h / 2);
    x = 0; y = 0;
  }
  // shadow + body
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, x + 4, y + 7, w, h, 14); ctx.fill();
  const body = ctx.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, suit.deep);
  body.addColorStop(0.55, '#1b2447');
  body.addColorStop(1, '#101735');
  ctx.fillStyle = body;
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.lineWidth = opts.selected ? 5 : 3;
  ctx.strokeStyle = opts.selected ? GOLD : suit.color;
  rr(ctx, x + 2, y + 2, w - 4, h - 4, 12); ctx.stroke();
  if (opts.dim) { ctx.fillStyle = 'rgba(6,8,20,0.55)'; rr(ctx, x, y, w, h, 14); ctx.fill(); }
  // art window
  const artH = h * 0.44;
  const art = ctx.createRadialGradient(x + w / 2, y + 18 + artH / 2, 6, x + w / 2, y + 18 + artH / 2, w * 0.62);
  art.addColorStop(0, suit.color + 'dd');
  art.addColorStop(1, suit.deep + '22');
  ctx.fillStyle = art;
  rr(ctx, x + 8, y + 8, w - 16, artH, 10); ctx.fill();
  suitGlyph(ctx, card.suit, x + w / 2, y + 12 + artH / 2, Math.min(w, h) * 0.27, '#ffffff');
  // power badge, huge
  const pr = w * 0.21;
  ctx.fillStyle = '#0d1330';
  ctx.beginPath(); ctx.arc(x + pr + 4, y + pr + 4, pr, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = GOLD;
  ctx.beginPath(); ctx.arc(x + pr + 4, y + pr + 4, pr, 0, Math.PI * 2); ctx.stroke();
  const shownPower = opts.effective != null ? opts.effective : card.power;
  text(ctx, String(shownPower), x + pr + 4, y + pr + 6, pr * 1.25, shownPower > card.power ? '#7dff9a' : '#ffffff', 'center', '900', 'Arial, sans-serif');
  if (shownPower !== card.power) {
    text(ctx, `(${card.power})`, x + pr + 4, y + pr * 2 + 14, 13, DIM, 'center', '700', 'Arial, sans-serif');
  }
  // cost gem
  const cr = w * 0.16;
  ctx.save();
  ctx.translate(x + w - cr - 6, y + cr + 6);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = opts.unaffordable ? '#5a2432' : '#2fb7ff';
  rr(ctx, -cr, -cr, cr * 2, cr * 2, 5); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#dff4ff'; ctx.stroke();
  ctx.restore();
  text(ctx, String(card.cost), x + w - cr - 6, y + cr + 8, cr * 1.35, '#ffffff', 'center', '900', 'Arial, sans-serif');
  // name + suit line
  let nameSize = w > 120 ? 17 : 13.5;
  ctx.font = `800 ${nameSize}px Arial, sans-serif`;
  while (ctx.measureText(card.name.toUpperCase()).width > w - 14 && nameSize > 9) {
    nameSize -= 0.5;
    ctx.font = `800 ${nameSize}px Arial, sans-serif`;
  }
  text(ctx, card.name.toUpperCase(), x + w / 2, y + artH + 26, nameSize, INK, 'center', '800', 'Arial, sans-serif');
  text(ctx, `${suit.name} - ${card.kind.toUpperCase()}`, x + w / 2, y + artH + 46, 12, suit.color, 'center', '800', 'Arial, sans-serif');
  if (h > 150) wrap(ctx, card.text, x + w / 2, y + artH + 68, w - 22, 13, DIM, 16);
  ctx.restore();
}

export function paintCardBack(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, x + 4, y + 7, w, h, 14); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#2a1b52');
  g.addColorStop(1, '#12244f');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = GOLD;
  rr(ctx, x + 3, y + 3, w - 6, h - 6, 11); ctx.stroke();
  // lantern emblem
  const cx = x + w / 2, cy = y + h / 2;
  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.5);
  glow.addColorStop(0, 'rgba(255,209,102,0.85)');
  glow.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = GOLD;
  rr(ctx, cx - w * 0.16, cy - h * 0.2, w * 0.32, h * 0.4, 12); ctx.fill();
  ctx.fillStyle = '#fff6dd';
  rr(ctx, cx - w * 0.08, cy - h * 0.13, w * 0.16, h * 0.26, 8); ctx.fill();
  text(ctx, 'LANTERNFALL', cx, y + h - 18, 11, GOLD, 'center', '800', 'Arial, sans-serif');
}

// ---- keeper portraits, drawn from shapes ----
export function paintPortrait(ctx, foe, x, y, r, now) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  const bg = ctx.createLinearGradient(x, y - r, x, y + r);
  bg.addColorStop(0, '#26356b');
  bg.addColorStop(1, '#101735');
  ctx.fillStyle = bg;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  const bob = Math.sin(now / 600) * 2;
  if (foe.kind === 'gull') {
    ctx.fillStyle = '#f4f6fb';
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.28 + bob, r * 0.62, r * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.28, y - r * 0.3 + bob, r * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.moveTo(x + r * 0.6, y - r * 0.34 + bob);
    ctx.lineTo(x + r * 1.05, y - r * 0.18 + bob);
    ctx.lineTo(x + r * 0.58, y - r * 0.08 + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#16203f';
    ctx.beginPath(); ctx.arc(x + r * 0.38, y - r * 0.38 + bob, r * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9d4ea'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x - r * 0.1, y + r * 0.3 + bob, r * 0.38, 0.3, 2.4); ctx.stroke();
    // stolen lantern on a string
    ctx.strokeStyle = '#0d1330'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + r * 0.85, y - r * 0.05 + bob); ctx.lineTo(x + r * 0.8, y + r * 0.4 + bob); ctx.stroke();
    ctx.fillStyle = GOLD;
    rr(ctx, x + r * 0.64, y + r * 0.4 + bob, r * 0.32, r * 0.4, 7); ctx.fill();
  } else if (foe.kind === 'you') {
    // the lantern bearer: gold hood, determined grin, lantern in hand
    ctx.fillStyle = '#7a4a08';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.78, y + r);
    ctx.quadraticCurveTo(x - r * 0.72, y - r * 0.6, x, y - r * 0.85);
    ctx.quadraticCurveTo(x + r * 0.72, y - r * 0.6, x + r * 0.78, y + r);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2c79b';
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.15 + bob, r * 0.4, r * 0.48, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2410';
    ctx.beginPath(); ctx.arc(x, y - r * 0.55 + bob, r * 0.46, Math.PI, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x - r * 0.15, y - r * 0.18 + bob, r * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.15, y - r * 0.18 + bob, r * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a4b3a'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(x, y + r * 0.04 + bob, r * 0.16, 0.2, Math.PI - 0.2); ctx.stroke();
    const glow = ctx.createRadialGradient(x + r * 0.62, y + r * 0.5, 2, x + r * 0.62, y + r * 0.5, r * 0.55);
    glow.addColorStop(0, 'rgba(255,209,102,0.9)');
    glow.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, r, r);
    ctx.fillStyle = GOLD;
    rr(ctx, x + r * 0.48, y + r * 0.34 + bob, r * 0.3, r * 0.38, 7); ctx.fill();
    ctx.fillStyle = '#fff6dd';
    rr(ctx, x + r * 0.56, y + r * 0.42 + bob, r * 0.14, r * 0.22, 5); ctx.fill();
  } else if (foe.kind === 'sister') {
    ctx.fillStyle = '#0e4d6e';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.75, y + r);
    ctx.quadraticCurveTo(x - r * 0.7, y - r * 0.55, x, y - r * 0.8);
    ctx.quadraticCurveTo(x + r * 0.7, y - r * 0.55, x + r * 0.75, y + r);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2d5bd';
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.18 + bob, r * 0.38, r * 0.46, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#123a56';
    ctx.beginPath(); ctx.arc(x, y - r * 0.52 + bob, r * 0.44, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16203f';
    ctx.beginPath(); ctx.arc(x - r * 0.15, y - r * 0.2 + bob, r * 0.055, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.15, y - r * 0.2 + bob, r * 0.055, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a4b3a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y + r * 0.02 + bob, r * 0.14, 0.25, Math.PI - 0.25); ctx.stroke();
    suitGlyph(ctx, 'tide', x, y + r * 0.55, r * 0.3, '#7fdcff');
    // pearl circlet
    ctx.fillStyle = '#ffffff';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.arc(x + i * r * 0.17, y - r * 0.58 + Math.abs(i) * 3 + bob, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // moth wings
    for (const sideSign of [-1, 1]) {
      ctx.fillStyle = 'rgba(183,140,255,0.75)';
      ctx.beginPath();
      ctx.ellipse(x + sideSign * r * 0.55, y - r * 0.28 + bob, r * 0.52, r * 0.3, sideSign * -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,209,102,0.8)';
      ctx.beginPath(); ctx.arc(x + sideSign * r * 0.68, y - r * 0.36 + bob, r * 0.13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(120,80,220,0.7)';
      ctx.beginPath();
      ctx.ellipse(x + sideSign * r * 0.48, y + r * 0.3 + bob, r * 0.4, r * 0.24, sideSign * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#2c1b4d';
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.15 + bob, r * 0.34, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e9dcff';
    ctx.beginPath(); ctx.arc(x, y - r * 0.42 + bob, r * 0.34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241243';
    ctx.beginPath(); ctx.arc(x - r * 0.13, y - r * 0.46 + bob, r * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.13, y - r * 0.46 + bob, r * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#241243'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y - r * 0.3 + bob, r * 0.13, 0.3, Math.PI - 0.3); ctx.stroke();
    ctx.strokeStyle = '#e9dcff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const sideSign of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + sideSign * r * 0.12, y - r * 0.72 + bob);
      ctx.quadraticCurveTo(x + sideSign * r * 0.5, y - r * 1.0 + bob, x + sideSign * r * 0.72, y - r * 0.8 + bob);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.lineWidth = 4;
  ctx.strokeStyle = foe.hue;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
}

function lifeBar(ctx, x, y, w, who, color) {
  ctx.fillStyle = 'rgba(5,8,20,0.75)';
  rr(ctx, x, y, w, 22, 11); ctx.fill();
  const frac = Math.max(0, who.life / who.maxLife);
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, color);
  g.addColorStop(1, '#ffe29a');
  ctx.fillStyle = g;
  if (frac > 0) { rr(ctx, x + 2, y + 2, Math.max(18, (w - 4) * frac), 18, 9); ctx.fill(); }
  text(ctx, `♥ ${who.life} / ${who.maxLife}`, x + w / 2 + 1, y + 13, 16, 'rgba(10,10,30,0.85)', 'center', '900', 'Arial, sans-serif');
  text(ctx, `♥ ${who.life} / ${who.maxLife}`, x + w / 2, y + 12, 16, '#ffffff', 'center', '900', 'Arial, sans-serif');
  if (who.shield > 0) {
    ctx.fillStyle = '#2fb7ff';
    rr(ctx, x + w + 8, y, 64, 22, 11); ctx.fill();
    text(ctx, `⛨ ${who.shield}`, x + w + 40, y + 12, 15, '#06263d', 'center', '900', 'Arial, sans-serif');
  }
}

function button(ctx, rect, label, active = true, sub = '') {
  const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  if (active) { g.addColorStop(0, '#ffb703'); g.addColorStop(1, '#fb8500'); }
  else { g.addColorStop(0, '#3a4470'); g.addColorStop(1, '#232c52'); }
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  rr(ctx, rect.x + 3, rect.y + 5, rect.w, rect.h, 14); ctx.fill();
  ctx.fillStyle = g;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 14); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = active ? '#fff3d6' : '#5a6aa8';
  rr(ctx, rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4, 12); ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 - (sub ? 9 : 0), 24, active ? '#3a1c00' : DIM, 'center', '900', 'Arial, sans-serif');
  if (sub) text(ctx, sub, rect.x + rect.w / 2, rect.y + rect.h / 2 + 17, 13, active ? '#6b3400' : DIM, 'center', '700', 'Arial, sans-serif');
}

// ---- sidebar ledger ----
function paintSidebar(ctx, state, now) {
  ctx.fillStyle = 'rgba(8,12,30,0.88)';
  ctx.fillRect(0, 0, LAYOUT.sidebarW, H);
  ctx.fillStyle = GOLD;
  ctx.fillRect(LAYOUT.sidebarW - 3, 0, 3, H);
  text(ctx, 'LANTERN', 104, 34, 30, GOLD, 'center', '900');
  text(ctx, 'FALL DUEL', 104, 66, 30, INK, 'center', '900');
  text(ctx, 'three lanes - four suits', 104, 92, 12.5, DIM, 'center', '700', 'Arial, sans-serif');
  // foe ladder
  FOES.forEach((foe, i) => {
    const y = 128 + i * 62;
    const current = i === state.foeIndex;
    ctx.fillStyle = current ? 'rgba(255,209,102,0.16)' : 'rgba(255,255,255,0.05)';
    rr(ctx, 12, y - 26, 184, 54, 12); ctx.fill();
    if (current) { ctx.lineWidth = 2; ctx.strokeStyle = GOLD; rr(ctx, 12, y - 26, 184, 54, 12); ctx.stroke(); }
    paintPortrait(ctx, foe, 42, y, 22, now);
    text(ctx, foe.name, 72, y - 9, 13.5, i < state.foeIndex ? '#7dff9a' : INK, 'left', '800', 'Arial, sans-serif');
    text(ctx, i < state.foeIndex ? 'lantern won ✓' : `♥ ${foe.life} - keeper ${i + 1} of 3`, 72, y + 11, 12, DIM, 'left', '700', 'Arial, sans-serif');
  });
  text(ctx, `ROUND ${state.round}`, 104, 332, 22, INK, 'center', '900');
  text(ctx, `SCORE ${state.score}`, 104, 360, 18, GOLD, 'center', '900', 'Arial, sans-serif');
  // clash cycle
  text(ctx, 'CLASH CYCLE  +2', 104, 386, 13, DIM, 'center', '800', 'Arial, sans-serif');
  const cx = 104, cy = 448, rad = 32;
  SUIT_ORDER.forEach((suit, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 2;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    ctx.fillStyle = SUITS[suit].deep;
    ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = SUITS[suit].color;
    ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2); ctx.stroke();
    suitGlyph(ctx, suit, x, y, 12, '#ffffff');
    const a2 = a + Math.PI / 4;
    text(ctx, '›', cx + Math.cos(a2) * rad, cy + Math.sin(a2) * rad, 22, GOLD, 'center', '900', 'Arial, sans-serif');
  });
  text(ctx, 'home lane +1', 104, 496, 12.5, DIM, 'center', '700', 'Arial, sans-serif');
  // log
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  rr(ctx, 12, 514, 184, 128, 12); ctx.fill();
  text(ctx, 'DUEL LOG', 104, 530, 12, GOLD, 'center', '800', 'Arial, sans-serif');
  let logY = 550;
  for (const line of state.log.slice(-4)) {
    logY = wrap(ctx, line, 104, logY, 176, 11.5, DIM, 14) + 17;
    if (logY > 632) break;
  }
  text(ctx, '1-7 pick - Q W E lane', 104, 664, 12, DIM, 'center', '700', 'Arial, sans-serif');
  text(ctx, 'Enter end - M mute - R restart', 104, 684, 12, DIM, 'center', '700', 'Arial, sans-serif');
  text(ctx, state.muted ? 'sound off' : 'sound on', 104, 704, 11, DIM, 'center', '700', 'Arial, sans-serif');
}

// ---- the table ----
export function handCardX(state, index) {
  const n = state.you.hand.length;
  const step = n > 5 ? 118 : 150;
  const total = (n - 1) * step + LAYOUT.cardW;
  return 640 - total / 2 + index * step;
}
export function foeCardX(state, index) {
  const n = state.them.hand.length;
  const step = n > 5 ? 88 : 104;
  const total = (n - 1) * step + LAYOUT.foeCardW;
  return 852 - total / 2 + index * step;
}

function paintLanes(ctx, state, now) {
  LANES.forEach((lane, i) => {
    const x = LAYOUT.laneX[i];
    const y = LAYOUT.laneY;
    const suit = SUITS[lane.suit];
    const resolving = state.resolvingLane === i;
    ctx.fillStyle = resolving ? 'rgba(255,209,102,0.20)' : 'rgba(10,16,40,0.72)';
    rr(ctx, x, y, LAYOUT.laneW, LAYOUT.laneH, 18); ctx.fill();
    ctx.lineWidth = state.hoverLane === i && state.selected >= 0 ? 5 : 3;
    ctx.strokeStyle = resolving ? GOLD : suit.color;
    rr(ctx, x + 2, y + 2, LAYOUT.laneW - 4, LAYOUT.laneH - 4, 16); ctx.stroke();
    // lane header
    suitGlyph(ctx, lane.suit, x + 34, y + 24, 17, suit.color);
    text(ctx, lane.name, x + 60, y + 20, 20, suit.color, 'left', '900', 'Arial, sans-serif');
    text(ctx, lane.hint, x + 60, y + 40, 12.5, DIM, 'left', '700', 'Arial, sans-serif');
    text(ctx, ['Q', 'W', 'E'][i], x + LAYOUT.laneW - 26, y + 24, 16, DIM, 'center', '900', 'Arial, sans-serif');
    // played cards: keeper row, totals, your row
    const miniW = 86, miniH = 68;
    const drawRow = (cards, mine, rowY) => {
      cards.forEach((card, ci) => {
        const cx = x + LAYOUT.laneW / 2 - (cards.length * (miniW + 8) - 8) / 2 + ci * (miniW + 8);
        const age = Math.min(1, Math.max(0, (now - (card.born || 0)) / 320));
        const slide = (1 - age) * (mine ? 46 : -46);
        paintMiniCard(ctx, card, cx, rowY + slide, miniW, miniH, cardPower(state, i, card, mine));
      });
      if (!cards.length) {
        ctx.strokeStyle = 'rgba(169,180,214,0.35)';
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 2;
        rr(ctx, x + LAYOUT.laneW / 2 - 43, rowY, 86, 68, 12); ctx.stroke();
        ctx.setLineDash([]);
        text(ctx, mine ? 'your card' : 'keeper card', x + LAYOUT.laneW / 2, rowY + 34, 12, 'rgba(169,180,214,0.7)', 'center', '700', 'Arial, sans-serif');
      }
    };
    drawRow(state.lanes[i].theirs, false, y + 50);
    drawRow(state.lanes[i].mine, true, y + LAYOUT.laneH - 80);
    // totals medallion
    const mineTotal = laneTotal(state, i, true);
    const theirTotal = laneTotal(state, i, false);
    const cy = y + LAYOUT.laneH / 2 + 8;
    const clashHere = state.lastClash && state.lastClash.lane === i && state.screen === 'resolve';
    const pillH = clashHere ? 66 : 48;
    ctx.fillStyle = '#0d1330';
    rr(ctx, x + LAYOUT.laneW / 2 - 92, cy - pillH / 2, 184, pillH, 24); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = GOLD;
    rr(ctx, x + LAYOUT.laneW / 2 - 92, cy - pillH / 2, 184, pillH, 24); ctx.stroke();
    const totalsY = clashHere ? cy - 11 : cy + 1;
    text(ctx, String(theirTotal), x + LAYOUT.laneW / 2 - 52, totalsY, 34, theirTotal > mineTotal ? '#ff8fa3' : INK, 'center', '900', 'Arial, sans-serif');
    text(ctx, 'VS', x + LAYOUT.laneW / 2, totalsY, 16, GOLD, 'center', '900', 'Arial, sans-serif');
    text(ctx, String(mineTotal), x + LAYOUT.laneW / 2 + 52, totalsY, 34, mineTotal > theirTotal ? '#7dff9a' : INK, 'center', '900', 'Arial, sans-serif');
    if (clashHere) {
      const c = state.lastClash;
      const label = c.winner === 'tie' ? 'TIED' : c.winner === 'you' ? `LANE WON -${c.damage} ♥` : `LANE LOST -${c.damage} ♥`;
      text(ctx, label, x + LAYOUT.laneW / 2, cy + 20, 16, c.winner === 'you' ? '#7dff9a' : c.winner === 'them' ? '#ff8fa3' : DIM, 'center', '900', 'Arial, sans-serif');
    }
  });
}

// Compact played card: giant power and suit, name beneath.
function paintMiniCard(ctx, card, x, y, w, h, effective) {
  const suit = SUITS[card.suit];
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  rr(ctx, x + 3, y + 5, w, h, 12); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, suit.deep);
  g.addColorStop(1, '#101735');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = suit.color;
  rr(ctx, x + 2, y + 2, w - 4, h - 4, 10); ctx.stroke();
  suitGlyph(ctx, card.suit, x + w - 24, y + 26, 17, suit.color);
  text(ctx, String(effective), x + 24, y + 27, 40, effective > card.power ? '#7dff9a' : '#ffffff', 'center', '900', 'Arial, sans-serif');
  text(ctx, card.name.toUpperCase(), x + w / 2, y + h - 14, 11.5, INK, 'center', '800', 'Arial, sans-serif');
}

function paintFx(ctx, state, now) {
  for (const fx of state.fx) {
    const age = (now - fx.born) / 1100;
    if (age < 0 || age > 1) continue;
    if (fx.kind === 'burst') {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + fx.seed;
        const dist = age * 86;
        ctx.globalAlpha = 1 - age;
        ctx.fillStyle = fx.color;
        ctx.beginPath();
        ctx.arc(fx.x + Math.cos(a) * dist, fx.y + Math.sin(a) * dist - age * 26, 4.5 * (1 - age) + 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.globalAlpha = 1 - age * age;
      text(ctx, fx.text, fx.x, fx.y - age * 54, fx.size || 34, fx.color, 'center', '900', 'Arial, sans-serif');
      ctx.globalAlpha = 1;
    }
  }
}

export function paintTable(ctx, state, now) {
  paintBackdrop(ctx, now);
  ctx.save();
  if (state.shake > 0) {
    const s = state.shake;
    ctx.translate(Math.sin(now / 18) * s, Math.cos(now / 23) * s * 0.6);
  }
  paintSidebar(ctx, state, now);
  // keeper header
  paintPortrait(ctx, state.foe, 262, 92, 46, now);
  text(ctx, state.foe.name, 322, 62, 25, INK, 'left', '900');
  text(ctx, state.foe.title, 322, 86, 13.5, DIM, 'left', '700', 'Arial, sans-serif');
  lifeBar(ctx, 322, 100, 220, state.them, '#ff5d73');
  text(ctx, `deck ${state.them.deck.length} - discard ${state.them.discard.length}`, 322, 138, 13, DIM, 'left', '700', 'Arial, sans-serif');
  // keeper hand, face up: read it and counter it
  state.them.hand.forEach((card, i) => {
    paintCard(ctx, card, foeCardX(state, i), LAYOUT.foeHandY, LAYOUT.foeCardW, LAYOUT.foeCardH, {});
  });
  text(ctx, "KEEPER'S HAND", 852, 44, 13, GOLD, 'center', '800', 'Arial, sans-serif');
  // intent banner
  ctx.fillStyle = 'rgba(8,12,30,0.82)';
  rr(ctx, 330, 164, 620, 28, 14); ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,209,102,0.55)';
  rr(ctx, 330, 164, 620, 28, 14); ctx.stroke();
  text(ctx, state.screen === 'play' ? `YOUR TURN - ${state.intent}` : state.banner || state.intent,
    640, 179, 15.5, GOLD, 'center', '800', 'Arial, sans-serif');
  paintLanes(ctx, state, now);
  // your header row
  paintPortrait(ctx, { kind: 'you', hue: GOLD }, 258, 486, 28, now);
  text(ctx, 'YOU', 296, 470, 21, INK, 'left', '900');
  lifeBar(ctx, 296, 486, 205, state.you, '#39d98a');
  // mana orbs
  if (state.selected < 0) text(ctx, 'MANA', 640, 472, 12.5, DIM, 'center', '800', 'Arial, sans-serif');
  for (let i = 0; i < state.you.maxMana; i++) {
    const x = 640 + (i - (state.you.maxMana - 1) / 2) * 34;
    const filled = i < state.you.mana;
    const glow = ctx.createRadialGradient(x, 498, 2, x, 498, 18);
    glow.addColorStop(0, filled ? 'rgba(47,183,255,0.95)' : 'rgba(70,80,120,0.4)');
    glow.addColorStop(1, 'rgba(47,183,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 18, 480, 36, 36);
    ctx.fillStyle = filled ? '#2fb7ff' : '#2a3358';
    ctx.beginPath(); ctx.arc(x, 498, 11, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = filled ? '#dff4ff' : '#46507a';
    ctx.beginPath(); ctx.arc(x, 498, 11, 0, Math.PI * 2); ctx.stroke();
  }
  text(ctx, `deck ${state.you.deck.length}`, 868, 476, 14, DIM, 'center', '800', 'Arial, sans-serif');
  text(ctx, `discard ${state.you.discard.length}`, 868, 498, 14, DIM, 'center', '800', 'Arial, sans-serif');
  paintCardBack(ctx, 948, 458, 52, 70);
  text(ctx, String(state.you.deck.length), 974, 494, 19, '#ffffff', 'center', '900', 'Arial, sans-serif');
  button(ctx, LAYOUT.endTurn, state.screen === 'play' ? 'END TURN' : '...', state.screen === 'play', 'then the lanes clash');
  // your hand
  state.you.hand.forEach((card, i) => {
    const selected = state.selected === i;
    const hovered = state.hover === i;
    paintCard(ctx, card, handCardX(state, i), LAYOUT.handY, LAYOUT.cardW, LAYOUT.cardH, {
      selected,
      lift: selected ? 26 : hovered ? 12 : 0,
      dim: card.cost > state.you.mana && state.screen === 'play',
      unaffordable: card.cost > state.you.mana,
    });
    text(ctx, String(i + 1), handCardX(state, i) + LAYOUT.cardW / 2, LAYOUT.handY + LAYOUT.cardH + 12, 13, DIM, 'center', '800', 'Arial, sans-serif');
  });
  if (state.selected >= 0 && state.you.hand[state.selected]) {
    const card = state.you.hand[state.selected];
    text(ctx, `${card.name}: click a lane (or Q / W / E) to play it for ${card.cost} mana`,
      640, 470, 15.5, GOLD, 'center', '800', 'Arial, sans-serif');
  }
  paintFx(ctx, state, now);
  ctx.restore();
}

// ---- title screen ----
export function paintTitle(ctx, state, now, sampleCards) {
  paintBackdrop(ctx, now);
  // fan of sample cards behind the title
  sampleCards.forEach((card, i) => {
    const angle = (i - 2) * 0.16;
    paintCard(ctx, card, 640 + (i - 2) * 128 - 70, 300 + Math.abs(i - 2) * 22, 140, 190, { angle });
  });
  ctx.fillStyle = 'rgba(6,9,24,0.55)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'LANTERNFALL', 640, 104, 92, GOLD, 'center', '900');
  text(ctx, 'D U E L', 640, 176, 64, INK, 'center', '900');
  text(ctx, 'Out-shine the three lantern keepers, lane by lane.', 640, 228, 24, DIM, 'center', '700', 'Georgia, serif');
  // how to play panel
  ctx.fillStyle = 'rgba(8,12,30,0.9)';
  rr(ctx, 250, 262, 780, 150, 18); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = GOLD;
  rr(ctx, 250, 262, 780, 150, 18); ctx.stroke();
  const lines = [
    'Play cards into 3 lanes. Higher lane total wins the clash;',
    'the loser takes the difference as damage. First to 0 life falls.',
    'EMBER burns GALE - GALE scatters STONE - STONE dams TIDE - TIDE douses EMBER (+2)',
    'Home lane +1. The keeper\'s hand is face up: read it, counter it.',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 296 + i * 30, 18, i === 2 ? GOLD : INK, 'center', '700', 'Arial, sans-serif'));
  // keeper ladder
  FOES.forEach((foe, i) => {
    const x = 430 + i * 210;
    paintPortrait(ctx, foe, x, 472, 44, now);
    text(ctx, foe.name, x, 532, 16, INK, 'center', '900', 'Arial, sans-serif');
    text(ctx, `♥ ${foe.life}`, x, 552, 15, '#ff8fa3', 'center', '900', 'Arial, sans-serif');
  });
  button(ctx, LAYOUT.startBtn, 'LIGHT THE LANTERNS', true, 'click or press Enter - mouse + keyboard');
  text(ctx, '1-7 pick a card - Q W E choose a lane - Enter ends the turn - M mute - R restart', 640, 656, 16, DIM, 'center', '700', 'Arial, sans-serif');
  paintFx(ctx, state, now);
}

// ---- win / loss screens ----
export function paintEnd(ctx, state, now, won) {
  paintTable(ctx, state, now);
  ctx.fillStyle = 'rgba(5,7,18,0.72)';
  ctx.fillRect(0, 0, W, H);
  const champion = won && state.foeIndex >= FOES.length - 1;
  // lantern burst halo
  const halo = ctx.createRadialGradient(640, 300, 20, 640, 300, 380);
  halo.addColorStop(0, won ? 'rgba(255,209,102,0.5)' : 'rgba(90,100,160,0.35)');
  halo.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(240, 0, 800, 620);
  paintPortrait(ctx, state.foe, 640, 208, 78, now);
  text(ctx, won ? (champion ? 'ALL LANTERNS LIT!' : 'LANTERN WON!') : 'THE LIGHT FADES...',
    640, 336, 66, won ? GOLD : '#a9b4d6', 'center', '900');
  const sub = won
    ? (champion
      ? 'The Mothkeeper bows. Every lantern on the river burns for you.'
      : `${state.foe.name} surrenders the lantern. The next keeper waits downstream.`)
    : `${state.foe.name} keeps the lantern this time. Shuffle up and duel again.`;
  wrap(ctx, sub, 640, 388, 760, 22, INK, 28);
  text(ctx, `SCORE ${state.score}   -   ROUNDS ${state.round}   -   YOUR LIFE ♥ ${state.you.life}`,
    640, 448, 22, GOLD, 'center', '900', 'Arial, sans-serif');
  const label = won ? (champion ? 'DUEL AGAIN' : 'NEXT KEEPER') : 'TRY AGAIN';
  button(ctx, LAYOUT.nextBtn, label, true, 'click or press Enter');
  paintFx(ctx, state, now);
}
