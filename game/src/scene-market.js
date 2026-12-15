// Scene 2 & 6: the Lantern Night Market, then the same market in festival dress.
// Stalls, lantern strings, fruit crates and banners give many fair hiding places.

import { rect, circle, ellipse, tri, poly, line, skyGradient, glow, star, seeded, text } from './draw-helpers.js';

export const MARKET_DIFFS = [
  { id: 'lantern-colour', x: 150, y: 92, r: 32, label: 'a lantern changed colour' },
  { id: 'moon-star', x: 506, y: 66, r: 34, label: 'a star appeared beside the moon' },
  { id: 'awning-stripes', x: 116, y: 196, r: 40, label: 'the left awning changed colour' },
  { id: 'fruit-pile', x: 116, y: 330, r: 34, label: 'the oranges became apples' },
  { id: 'sign-symbol', x: 292, y: 238, r: 32, label: 'the middle sign changed its symbol' },
  { id: 'jar-count', x: 452, y: 336, r: 34, label: 'a spice jar is missing' },
  { id: 'banner-shape', x: 292, y: 140, r: 34, label: 'the centre banner changed shape' },
  { id: 'market-cat', x: 520, y: 452, r: 32, label: 'the market cat vanished' },
  { id: 'stool-colour', x: 210, y: 436, r: 30, label: 'a stool changed colour' },
  { id: 'kite-gone', x: 402, y: 96, r: 34, label: 'the kite flew away' },
  { id: 'teapot', x: 292, y: 344, r: 32, label: 'the teapot changed colour' },
  { id: 'flower-pot', x: 56, y: 452, r: 32, label: 'the flowers changed colour' },
];

function lantern(ctx, x, y, color, s = 1) {
  line(ctx, x, y - 26 * s, x, y - 14 * s, '#2b2135', 2);
  glow(ctx, x, y, 34 * s, 'rgba(255,200,110,0.5)');
  ellipse(ctx, x, y, 15 * s, 18 * s, color);
  ellipse(ctx, x, y, 8 * s, 18 * s, 'rgba(255,255,255,0.22)');
  rect(ctx, x - 7 * s, y - 20 * s, 14 * s, 5 * s, '#8c5a2b', 2);
  rect(ctx, x - 7 * s, y + 15 * s, 14 * s, 5 * s, '#8c5a2b', 2);
  line(ctx, x, y + 20 * s, x, y + 32 * s, '#e9c46a', 2.4);
}

function stall(ctx, x, y, w, awningA, awningB, counter) {
  line(ctx, x + 8, y, x + 8, y + 190, '#4a3220', 7);
  line(ctx, x + w - 8, y, x + w - 8, y + 190, '#4a3220', 7);
  for (let i = 0; i < 6; i++) {
    const sx = x - 8 + i * ((w + 16) / 6);
    poly(ctx, [[sx, y - 34], [sx + (w + 16) / 6, y - 34], [sx + (w + 16) / 6 - 4, y + 6], [sx + 4, y + 6]],
      i % 2 ? awningB : awningA);
    circle(ctx, sx + (w + 16) / 12, y + 8, 7, i % 2 ? awningB : awningA);
  }
  rect(ctx, x - 4, y + 118, w + 8, 16, '#6e4a2f', 3);
  rect(ctx, x + 2, y + 134, w - 4, 62, counter, 3);
  for (let i = 0; i < 4; i++) line(ctx, x + 16 + i * (w / 4), y + 140, x + 16 + i * (w / 4), y + 190, 'rgba(0,0,0,0.18)', 3);
}

function fruitCrate(ctx, x, y, fruit, leaf) {
  rect(ctx, x, y, 76, 34, '#a9713d', 3);
  line(ctx, x + 4, y + 30, x + 72, y + 4, '#7d5228', 3);
  for (let i = 0; i < 5; i++) {
    circle(ctx, x + 12 + i * 14, y - 4 - (i % 2) * 7, 9, fruit);
    ellipse(ctx, x + 15 + i * 14, y - 13 - (i % 2) * 7, 5, 2.6, leaf, -0.5);
  }
}

function jar(ctx, x, y, color) {
  rect(ctx, x - 13, y - 22, 26, 40, color, 7);
  rect(ctx, x - 15, y - 28, 30, 8, '#8c5a2b', 3);
  ellipse(ctx, x - 5, y - 6, 4, 12, 'rgba(255,255,255,0.3)');
}

export function paintMarket(ctx, W, H, changed, festival = false) {
  const has = (id) => changed.has(id);
  skyGradient(ctx, W, H, [[0, '#191433'], [0.45, '#35255c'], [0.75, '#6b3a63'], [1, '#2b2135']]);
  const rnd = seeded(11);
  for (let i = 0; i < 80; i++) star(ctx, rnd() * W, rnd() * 210, 1.9, 'rgba(255,255,255,0.8)', 4);

  // moon and (sometimes) its companion star
  glow(ctx, 506, 66, 62, 'rgba(255,240,200,0.55)');
  circle(ctx, 506, 66, 27, '#f7ead0');
  circle(ctx, 494, 58, 5, '#e2d2ae'); circle(ctx, 514, 76, 4, '#e2d2ae');
  if (has('moon-star')) star(ctx, 462, 44, 13, '#ffe89a');

  // rooftops silhouette
  poly(ctx, [[0, 210], [70, 158], [150, 210], [230, 150], [330, 210], [420, 162], [584, 214], [584, 300], [0, 300]], '#241b40');
  for (const [x, y] of [[52, 196], [118, 206], [268, 192], [352, 204], [470, 196], [532, 208]]) {
    rect(ctx, x, y, 14, 18, '#ffd98a', 2);
  }

  // lantern strings across the top
  for (const [y0, sag] of [[58, 34], [104, 28]]) {
    ctx.strokeStyle = 'rgba(20,14,34,0.9)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W + 6, y0 - 8); ctx.stroke();
  }
  const stringCols = ['#e4572e', '#e9c46a', '#2a9d8f', '#ef6f9c', '#f2a65a', '#7a9e43'];
  for (let i = 0; i < 7; i++) {
    const x = 44 + i * 82, y = 74 + Math.sin((i / 6) * Math.PI) * 30;
    const col = (i === 1 && has('lantern-colour')) ? '#4a7de0' : stringCols[i % stringCols.length];
    lantern(ctx, x, y, col, 0.92);
  }
  MARKET_DIFFS[0].x = 126; MARKET_DIFFS[0].y = 92;

  // kite in the night sky
  if (!has('kite-gone')) {
    poly(ctx, [[402, 66], [428, 96], [402, 132], [376, 96]], '#ef6f9c');
    poly(ctx, [[402, 66], [428, 96], [402, 96]], '#e9c46a');
    ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(402, 132);
    ctx.quadraticCurveTo(388, 160, 406, 186); ctx.stroke();
    tri(ctx, 394, 152, 406, 158, 394, 164, '#2a9d8f');
    tri(ctx, 398, 176, 410, 182, 398, 188, '#e4572e');
  }

  // centre banner
  line(ctx, 238, 128, 346, 128, '#2b2135', 3);
  if (has('banner-shape')) {
    poly(ctx, [[252, 128], [332, 128], [332, 168], [292, 150], [252, 168]], '#2a9d8f');
  } else {
    poly(ctx, [[252, 128], [332, 128], [306, 176], [278, 176]], '#c94f42');
  }
  star(ctx, 292, 146, 11, '#ffe89a');

  // three stalls
  stall(ctx, 28, 224, 176, has('awning-stripes') ? '#2a9d8f' : '#c94f42', '#fdf0d5', '#7a4a3a');
  stall(ctx, 216, 214, 176, '#7a4a8c', '#fdf0d5', '#5c4a7a');
  stall(ctx, 404, 224, 156, '#2a7d8c', '#fdf0d5', '#3a5c6e');

  // hanging signs
  rect(ctx, 76, 246, 80, 34, '#4a3220', 6);
  text(ctx, 'FRUIT', 116, 264, 17, '#ffe8b0', 'center', 700, 'Georgia, serif');
  rect(ctx, 252, 232, 80, 34, '#4a3220', 6);
  if (has('sign-symbol')) star(ctx, 292, 249, 12, '#ffe89a');
  else { circle(ctx, 292, 249, 11, '#ffe89a'); circle(ctx, 287, 245, 9, '#4a3220'); }
  MARKET_DIFFS[4].y = 249;
  rect(ctx, 442, 246, 80, 34, '#4a3220', 6);
  text(ctx, 'SPICE', 482, 264, 17, '#ffe8b0', 'center', 700, 'Georgia, serif');

  // goods: fruit, teapot set, spice jars
  fruitCrate(ctx, 44, 334, has('fruit-pile') ? '#c94f42' : '#f28c28', '#4a7d3a');
  fruitCrate(ctx, 128, 334, '#a8c256', '#4a7d3a');
  MARKET_DIFFS[3].x = 82; MARKET_DIFFS[3].y = 330;

  const pot = has('teapot') ? '#2a9d8f' : '#c94f42';
  ellipse(ctx, 292, 344, 30, 22, pot);
  circle(ctx, 292, 320, 7, pot);
  poly(ctx, [[262, 338], [238, 326], [260, 352]], pot);
  ctx.strokeStyle = pot; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(326, 342, 13, -1.2, 1.2); ctx.stroke();
  for (const x of [246, 338]) { rect(ctx, x - 11, 352, 22, 13, '#fdf0d5', 4); ellipse(ctx, x, 352, 11, 3.4, '#b5533c'); }
  rect(ctx, 232, 366, 120, 8, '#8c5a2b', 3);

  jar(ctx, 436, 340, '#e4572e');
  jar(ctx, 472, 340, '#e9c46a');
  if (!has('jar-count')) jar(ctx, 508, 340, '#7a9e43');
  jar(ctx, 540, 340, '#ef6f9c');
  MARKET_DIFFS[5].x = 508;

  // festival bunting for the late level
  if (festival) {
    for (let i = 0; i < 9; i++) {
      const x = 20 + i * 66, y = 186 + Math.sin((i / 8) * Math.PI) * 16;
      tri(ctx, x, y, x + 30, y, x + 15, y + 30, stringCols[i % stringCols.length]);
    }
  }

  // cobbled ground with warm light pools
  rect(ctx, 0, 414, W, H - 414, '#3a2c4a');
  const rnd2 = seeded(31);
  for (let i = 0; i < 90; i++) {
    ellipse(ctx, rnd2() * W, 424 + rnd2() * 88, 16 + rnd2() * 14, 5, 'rgba(255,255,255,0.07)');
  }
  glow(ctx, 116, 430, 110, 'rgba(255,190,110,0.28)');
  glow(ctx, 482, 430, 110, 'rgba(255,190,110,0.28)');

  // stools, flower pot, sleeping cat
  for (const [x, col] of [[210, has('stool-colour') ? '#7a4a8c' : '#2a9d8f'], [368, '#e4572e']]) {
    ellipse(ctx, x, 436, 24, 8, col);
    line(ctx, x - 16, 442, x - 20, 470, '#4a3220', 5);
    line(ctx, x + 16, 442, x + 20, 470, '#4a3220', 5);
  }
  poly(ctx, [[38, 452], [74, 452], [66, 486], [46, 486]], '#b5533c');
  const flower = has('flower-pot') ? '#ef6f9c' : '#e9c46a';
  for (const [x, y] of [[44, 436], [58, 428], [70, 438]]) {
    line(ctx, 56, 452, x, y, '#4a7d3a', 3);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, flower);
    }
    circle(ctx, x, y, 3.6, '#fff3c4');
  }
  if (!has('market-cat')) {
    ellipse(ctx, 520, 462, 30, 14, '#4a4a5e');
    circle(ctx, 548, 452, 13, '#4a4a5e');
    tri(ctx, 538, 442, 542, 430, 548, 442, '#4a4a5e');
    tri(ctx, 550, 441, 556, 430, 559, 443, '#4a4a5e');
    line(ctx, 542, 454, 550, 454, '#e8e0f0', 2);
    ctx.strokeStyle = '#4a4a5e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(492, 456, 14, Math.PI * 0.5, Math.PI * 1.6); ctx.stroke();
    text(ctx, 'z', 566, 428, 16, 'rgba(255,255,255,0.75)', 'center', 700, 'Georgia, serif');
  }
}
