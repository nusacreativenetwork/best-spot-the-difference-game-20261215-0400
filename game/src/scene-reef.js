// Scene 4: Coral Reef — turtle, octopus, treasure chest and a school of fish.

import { rect, circle, ellipse, tri, poly, line, skyGradient, glow, star, seeded } from './draw-helpers.js';

export const REEF_DIFFS = [
  { id: 'turtle-shell', x: 150, y: 150, r: 40, label: 'the turtle shell changed pattern' },
  { id: 'fish-count', x: 420, y: 120, r: 36, label: 'a fish left the school' },
  { id: 'chest-open', x: 452, y: 430, r: 40, label: 'the treasure chest opened' },
  { id: 'octopus-colour', x: 96, y: 420, r: 38, label: 'the octopus changed colour' },
  { id: 'jellyfish-gone', x: 510, y: 210, r: 36, label: 'a jellyfish drifted away' },
  { id: 'starfish-colour', x: 250, y: 470, r: 32, label: 'the starfish changed colour' },
  { id: 'anchor-weed', x: 330, y: 420, r: 36, label: 'seaweed grew on the anchor' },
  { id: 'bubble-count', x: 268, y: 210, r: 32, label: 'a bubble popped' },
  { id: 'crab-gone', x: 150, y: 478, r: 34, label: 'the crab scuttled away' },
  { id: 'coral-bloom', x: 540, y: 420, r: 36, label: 'the coral bloomed' },
  { id: 'seahorse', x: 356, y: 280, r: 32, label: 'the seahorse changed colour' },
  { id: 'shell-pearl', x: 64, y: 330, r: 32, label: 'a pearl appeared in the shell' },
];

function fish(ctx, x, y, s, body, fin, flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s);
  ellipse(ctx, 0, 0, 20, 10, body);
  tri(ctx, -18, 0, -32, -12, -32, 12, fin);
  tri(ctx, -2, -8, 6, -18, 12, -7, fin);
  circle(ctx, 11, -2, 2.8, '#14304a');
  ctx.strokeStyle = fin; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(4, 0, 8, -1.1, 1.1); ctx.stroke();
  ctx.restore();
}

function coralBranch(ctx, x, y, s, color) {
  ctx.strokeStyle = color; ctx.lineCap = 'round';
  const branch = (bx, by, len, ang, w, depth) => {
    const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
    circle(ctx, ex, ey, w * 0.62, color);
    if (depth > 0) {
      branch(ex, ey, len * 0.72, ang - 0.55, w * 0.72, depth - 1);
      branch(ex, ey, len * 0.72, ang + 0.5, w * 0.72, depth - 1);
    }
  };
  branch(x, y, 34 * s, -Math.PI / 2, 9 * s, 3);
}

function seaweed(ctx, x, y, h, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - 14, y - h * 0.35, x + 14, y - h * 0.65, x - 4, y - h);
  ctx.stroke();
}

export function paintReef(ctx, W, H, changed) {
  const has = (id) => changed.has(id);
  skyGradient(ctx, W, H, [[0, '#7fd4e8'], [0.35, '#2a9dc4'], [0.75, '#1668a0'], [1, '#0d4a78']]);

  // light rays from the surface
  for (let i = 0; i < 5; i++) {
    const x = 60 + i * 120;
    poly(ctx, [[x, 0], [x + 44, 0], [x + 110, 380], [x + 30, 380]], 'rgba(255,255,220,0.10)');
  }
  ellipse(ctx, 292, 6, 320, 22, 'rgba(255,255,255,0.35)');

  // distant reef silhouettes
  poly(ctx, [[0, 430], [90, 360], [200, 420], [330, 350], [470, 424], [584, 366], [584, 522], [0, 522]], 'rgba(10,70,110,0.45)');

  // sandy floor
  poly(ctx, [[0, 466], [160, 446], [340, 464], [584, 448], [584, 522], [0, 522]], '#ecd9a8');
  const rnd = seeded(17);
  for (let i = 0; i < 60; i++) ellipse(ctx, rnd() * W, 470 + rnd() * 44, 8 + rnd() * 12, 2.6, 'rgba(190,160,100,0.4)');

  // seaweed beds
  seaweed(ctx, 36, 486, 130, '#2a8c5c');
  seaweed(ctx, 58, 490, 96, '#37a86e');
  seaweed(ctx, 548, 488, 118, '#2a8c5c');
  seaweed(ctx, 524, 492, 84, '#37a86e');
  seaweed(ctx, 206, 492, 70, '#2a8c5c');

  // corals
  coralBranch(ctx, 120, 478, 1.15, '#ef6f9c');
  coralBranch(ctx, 300, 486, 0.9, '#f2a65a');
  coralBranch(ctx, 540, 470, 1.0, has('coral-bloom') ? '#ffe89a' : '#b57edc');
  if (has('coral-bloom')) {
    for (const [x, y] of [[540, 396], [516, 420], [564, 422], [528, 382], [556, 384]]) {
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        circle(ctx, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 4.6, '#ef6f9c');
      }
      circle(ctx, x, y, 3, '#fff3c4');
    }
  }
  // brain coral and anemone
  ellipse(ctx, 404, 478, 34, 20, '#7ac74f');
  ctx.strokeStyle = '#5a9c3a'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(404, 482, 8 + i * 7, Math.PI, Math.PI * 2); ctx.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const x = 226 + i * 7;
    line(ctx, x, 486, x + Math.sin(i * 2.1) * 7, 462, '#ef8fb5', 4);
    circle(ctx, x + Math.sin(i * 2.1) * 7, 460, 3.4, '#ffd0e2');
  }

  // giant shell with (sometimes) a pearl
  poly(ctx, [[30, 352], [64, 306], [98, 352]], '#f2c9d8');
  for (let i = 0; i < 5; i++) line(ctx, 64, 350, 36 + i * 14, 314 + Math.abs(i - 2) * 6, '#d89ab2', 3);
  ellipse(ctx, 64, 354, 36, 10, '#e8a8c0');
  if (has('shell-pearl')) {
    glow(ctx, 64, 338, 30, 'rgba(255,255,255,0.7)');
    circle(ctx, 64, 338, 11, '#ffffff');
    circle(ctx, 60, 334, 3.4, '#ffe8f4');
  }

  // turtle
  const tx = 150, ty = 150;
  ellipse(ctx, tx - 38, ty + 22, 20, 9, '#5a9c7a', 0.6);
  ellipse(ctx, tx + 30, ty + 26, 20, 9, '#5a9c7a', -0.5);
  ellipse(ctx, tx, ty, 56, 36, '#3a7d5c');
  ellipse(ctx, tx, ty - 4, 46, 28, has('turtle-shell') ? '#e9a13b' : '#5aa87a');
  for (const [ox, oy, r] of [[-24, -12, 11], [2, -18, 13], [26, -10, 11], [-12, 8, 11], [16, 8, 11]]) {
    ctx.strokeStyle = has('turtle-shell') ? '#b56a1e' : '#3a7d5c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(tx + ox, ty + oy, r, 0, Math.PI * 2); ctx.stroke();
    if (has('turtle-shell')) star(ctx, tx + ox, ty + oy, 6, '#c94f42');
  }
  circle(ctx, tx + 62, ty - 8, 15, '#5aa87a');
  circle(ctx, tx + 67, ty - 12, 2.8, '#14304a');
  ellipse(ctx, tx + 58, ty + 2, 6, 3.4, '#f2a8b8');

  // school of fish (one may leave)
  const school = [[392, 96], [436, 118], [398, 142], [452, 82], [474, 128], [420, 164]];
  school.forEach(([x, y], i) => {
    if (i === 4 && has('fish-count')) return;
    fish(ctx, x, y, 0.85, i % 2 ? '#f2a65a' : '#ffd166', '#e4572e', -1);
  });
  REEF_DIFFS[1].x = 474; REEF_DIFFS[1].y = 128;
  fish(ctx, 96, 262, 1.05, '#4a9de0', '#2a6db0', 1);
  fish(ctx, 500, 300, 0.95, '#ef6f9c', '#c94f7d', -1);

  // jellyfish
  const jelly = (x, y, color) => {
    glow(ctx, x, y, 44, 'rgba(255,200,230,0.45)');
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, 24, Math.PI, 0); ctx.closePath(); ctx.fill();
    ellipse(ctx, x, y, 24, 6, color);
    ctx.strokeStyle = color; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 9, y + 4);
      ctx.bezierCurveTo(x + i * 9 - 8, y + 26, x + i * 9 + 8, y + 44, x + i * 9, y + 66);
      ctx.stroke();
    }
    circle(ctx, x - 7, y - 12, 2.4, '#5c2a4a'); circle(ctx, x + 7, y - 12, 2.4, '#5c2a4a');
  };
  jelly(510, 210, 'rgba(240,160,210,0.9)');
  if (!has('jellyfish-gone')) jelly(292, 96, 'rgba(160,210,250,0.9)');
  REEF_DIFFS[4].x = 292; REEF_DIFFS[4].y = 110;

  // seahorse
  const sh = has('seahorse') ? '#b57edc' : '#f2a65a';
  ctx.strokeStyle = sh; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(356, 252);
  ctx.bezierCurveTo(376, 268, 340, 292, 352, 312);
  ctx.stroke();
  circle(ctx, 358, 246, 11, sh);
  rect(ctx, 366, 242, 16, 7, sh, 3);
  circle(ctx, 360, 243, 2.4, '#14304a');
  tri(ctx, 344, 276, 326, 264, 330, 288, 'rgba(255,220,160,0.85)');
  ctx.strokeStyle = sh; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(356, 322, 10, 0, Math.PI * 1.6); ctx.stroke();

  // bubbles rising from the reef
  const bubbles = [[268, 268, 7], [282, 236, 9], [264, 204, 6], [284, 172, 11], [268, 136, 7]];
  bubbles.forEach(([x, y, r], i) => {
    if (i === 3 && has('bubble-count')) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, x - r * 0.35, y - r * 0.35, r * 0.28, 'rgba(255,255,255,0.9)');
  });
  REEF_DIFFS[7].x = 284; REEF_DIFFS[7].y = 172;

  // octopus on the sand
  const oct = has('octopus-colour') ? '#4a9de0' : '#ef6f9c';
  ellipse(ctx, 96, 420, 34, 30, oct);
  circle(ctx, 84, 414, 4.6, '#ffffff'); circle(ctx, 108, 414, 4.6, '#ffffff');
  circle(ctx, 84, 414, 2.4, '#14304a'); circle(ctx, 108, 414, 2.4, '#14304a');
  ellipse(ctx, 96, 430, 7, 4, '#c94f7d');
  ctx.strokeStyle = oct; ctx.lineWidth = 10; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const x = 70 + i * 18;
    ctx.beginPath(); ctx.moveTo(x, 446);
    ctx.quadraticCurveTo(x - 12, 466, x + (i % 2 ? 16 : -16), 470);
    ctx.stroke();
  }
  circle(ctx, 78, 398, 5, 'rgba(255,255,255,0.45)');
  circle(ctx, 112, 402, 4, 'rgba(255,255,255,0.45)');

  // anchor, maybe overgrown
  ctx.strokeStyle = '#4a5a6a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  line(ctx, 330, 378, 330, 452, '#4a5a6a', 9);
  line(ctx, 306, 396, 354, 396, '#4a5a6a', 7);
  ctx.beginPath(); ctx.arc(330, 368, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(330, 420, 36, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  tri(ctx, 296, 436, 282, 414, 310, 420, '#4a5a6a');
  tri(ctx, 364, 436, 378, 414, 350, 420, '#4a5a6a');
  if (has('anchor-weed')) {
    seaweed(ctx, 322, 456, 78, '#2a8c5c');
    seaweed(ctx, 342, 458, 62, '#37a86e');
  }

  // treasure chest, closed or spilling gold
  rect(ctx, 414, 428, 80, 48, '#7a4a26', 5);
  for (const x of [428, 454, 480]) line(ctx, x, 430, x, 474, '#5c3618', 4);
  if (has('chest-open')) {
    poly(ctx, [[414, 430], [402, 388], [486, 380], [494, 430]], '#8a5a30');
    glow(ctx, 454, 424, 52, 'rgba(255,220,120,0.75)');
    for (let i = 0; i < 12; i++) circle(ctx, 424 + (i % 6) * 12, 424 - Math.floor(i / 6) * 9, 7, '#ffd166');
    star(ctx, 454, 404, 9, '#fff3c4', 4);
  } else {
    ctx.fillStyle = '#8a5a30';
    ctx.beginPath(); ctx.arc(454, 430, 40, Math.PI, 0); ctx.closePath(); ctx.fill();
    rect(ctx, 414, 424, 80, 10, '#5c3618', 3);
  }
  rect(ctx, 444, 436, 20, 24, '#ffd166', 4);
  circle(ctx, 454, 446, 4, '#7a4a26');

  // starfish and crab
  star(ctx, 250, 478, 20, has('starfish-colour') ? '#4a9de0' : '#f28c28');
  circle(ctx, 250, 478, 4, 'rgba(255,255,255,0.7)');
  if (!has('crab-gone')) {
    ellipse(ctx, 150, 482, 22, 13, '#e4572e');
    circle(ctx, 142, 466, 4.6, '#ffffff'); circle(ctx, 158, 466, 4.6, '#ffffff');
    circle(ctx, 142, 466, 2.2, '#14304a'); circle(ctx, 158, 466, 2.2, '#14304a');
    circle(ctx, 120, 470, 11, '#e4572e'); circle(ctx, 180, 470, 11, '#e4572e');
    ctx.strokeStyle = '#c94a24'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(150 + s * 20, 486 + i * 3);
      ctx.lineTo(150 + s * (36 + i * 4), 496 + i * 4); ctx.stroke();
    }
  }
}
