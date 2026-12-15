// Scene 1 & 5: Mirror Harbor at dawn, then again at dusk.
// The right panel repaints with a set of changed element ids; each id
// below is one fair, findable difference with a known click centre.

import { rect, circle, ellipse, tri, poly, line, ring, skyGradient, glow, cloud, bird, star, seeded } from './draw-helpers.js';

export const HARBOR_DIFFS = [
  { id: 'sail-stripe', x: 216, y: 334, r: 34, label: 'the big sail changed its stripe' },
  { id: 'bird-gone', x: 118, y: 66, r: 30, label: 'a gull flew away' },
  { id: 'lighthouse-lamp', x: 502, y: 104, r: 34, label: 'the lighthouse lamp went dark' },
  { id: 'window-lit', x: 106, y: 258, r: 28, label: 'a cottage window lit up' },
  { id: 'extra-crate', x: 444, y: 418, r: 34, label: 'an extra crate appeared on the pier' },
  { id: 'buoy-colour', x: 338, y: 438, r: 30, label: 'the buoy changed colour' },
  { id: 'pier-cat', x: 252, y: 458, r: 32, label: 'the pier cat changed colour' },
  { id: 'boat-flag', x: 196, y: 252, r: 28, label: 'the mast flag changed colour' },
  { id: 'jumping-fish', x: 404, y: 384, r: 32, label: 'the jumping fish vanished' },
  { id: 'cloud-gone', x: 356, y: 58, r: 38, label: 'a cloud drifted away' },
  { id: 'roof-colour', x: 168, y: 224, r: 34, label: 'a cottage roof changed colour' },
  { id: 'barrel-count', x: 104, y: 462, r: 32, label: 'a barrel is missing' },
];

function cottage(ctx, x, y, w, h, wall, roof) {
  rect(ctx, x, y, w, h, wall, 3);
  tri(ctx, x - 6, y + 2, x + w / 2, y - 30, x + w + 6, y + 2, roof);
  rect(ctx, x + w / 2 - 9, y + h - 34, 18, 34, '#5b3a29', 6);
  circle(ctx, x + w / 2 + 5, y + h - 18, 2.4, '#ffd98a');
}

function windowPane(ctx, x, y, lit) {
  rect(ctx, x - 11, y - 13, 22, 26, lit ? '#ffe08a' : '#33455e', 3);
  line(ctx, x, y - 13, x, y + 13, '#5b3a29', 2);
  line(ctx, x - 11, y, x + 11, y, '#5b3a29', 2);
  if (lit) glow(ctx, x, y, 30, 'rgba(255,214,120,0.55)');
}

function boat(ctx, x, y, s, hull, sail, stripe) {
  line(ctx, x, y - 118 * s, x, y, '#4a3220', 4 * s);
  poly(ctx, [[x + 4 * s, y - 112 * s], [x + 4 * s, y - 12 * s], [x + 62 * s, y - 12 * s]], sail);
  poly(ctx, [[x - 4 * s, y - 104 * s], [x - 4 * s, y - 12 * s], [x - 44 * s, y - 12 * s]], sail);
  poly(ctx, [[x + 4 * s, y - 64 * s], [x + 4 * s, y - 40 * s], [x + 38 * s, y - 40 * s]], stripe);
  poly(ctx, [[x - 66 * s, y], [x + 72 * s, y], [x + 52 * s, y + 26 * s], [x - 46 * s, y + 26 * s]], hull);
  rect(ctx, x - 66 * s, y - 6 * s, 138 * s, 8 * s, '#6e4a2f', 3);
  circle(ctx, x - 28 * s, y + 12 * s, 5 * s, '#ffe8b0');
  circle(ctx, x + 2 * s, y + 12 * s, 5 * s, '#ffe8b0');
  circle(ctx, x + 32 * s, y + 12 * s, 5 * s, '#ffe8b0');
}

function crate(ctx, x, y, s) {
  rect(ctx, x, y, 44 * s, 38 * s, '#a9713d', 3);
  rect(ctx, x, y, 44 * s, 8 * s, '#c08a4e', 3);
  line(ctx, x + 3, y + 36 * s, x + 41 * s, y + 4 * s, '#7d5228', 3);
  line(ctx, x + 3, y + 4 * s, x + 41 * s, y + 36 * s, '#7d5228', 3);
}

function barrel(ctx, x, y) {
  ellipse(ctx, x, y, 17, 24, '#7d5228');
  ellipse(ctx, x, y - 22, 15, 6, '#a9713d');
  line(ctx, x - 16, y - 10, x + 16, y - 10, '#4a3220', 3);
  line(ctx, x - 16, y + 10, x + 16, y + 10, '#4a3220', 3);
}

function cat(ctx, x, y, fur) {
  ellipse(ctx, x, y, 20, 13, fur);
  circle(ctx, x + 18, y - 12, 11, fur);
  tri(ctx, x + 10, y - 20, x + 14, y - 31, x + 18, y - 20, fur);
  tri(ctx, x + 20, y - 21, x + 26, y - 31, x + 28, y - 19, fur);
  circle(ctx, x + 21, y - 13, 1.8, '#24303e');
  ctx.strokeStyle = fur; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x - 24, y - 8, 13, Math.PI * 0.4, Math.PI * 1.5); ctx.stroke();
  line(ctx, x - 8, y + 11, x - 8, y + 17, fur, 5);
  line(ctx, x + 10, y + 11, x + 10, y + 17, fur, 5);
}

export function paintHarbor(ctx, W, H, changed, dusk = false) {
  const has = (id) => changed.has(id);
  skyGradient(ctx, W, H, dusk
    ? [[0, '#2e2a5e'], [0.42, '#8a4a72'], [0.62, '#e8845c'], [1, '#274b6d']]
    : [[0, '#7ec8e8'], [0.4, '#bfe6f2'], [0.62, '#ffe3b3'], [1, '#2e6b8f']]);

  // sun / low dusk sun and its glow
  glow(ctx, 452, dusk ? 238 : 92, 90, dusk ? 'rgba(255,150,90,0.65)' : 'rgba(255,230,160,0.7)');
  circle(ctx, 452, dusk ? 238 : 92, dusk ? 34 : 30, dusk ? '#ff9a5c' : '#fff3c4');
  if (dusk) {
    const rnd = seeded(7);
    for (let i = 0; i < 46; i++) star(ctx, rnd() * W, rnd() * 170, 2.2, 'rgba(255,255,255,0.85)', 4);
  }

  cloud(ctx, 96, 52, 0.9, dusk ? 'rgba(90,70,120,0.85)' : 'rgba(255,255,255,0.92)');
  if (!has('cloud-gone')) cloud(ctx, 356, 58, 1.05, dusk ? 'rgba(100,76,128,0.9)' : 'rgba(255,255,255,0.95)');
  cloud(ctx, 520, 150, 0.7, dusk ? 'rgba(90,70,120,0.8)' : 'rgba(255,255,255,0.85)');

  bird(ctx, 70, 96, 1, '#33506b');
  if (!has('bird-gone')) bird(ctx, 118, 66, 1.15, '#33506b');
  bird(ctx, 168, 92, 0.85, '#33506b');
  bird(ctx, 286, 74, 0.9, '#33506b');

  // far hills and shore
  poly(ctx, [[0, 286], [120, 216], [250, 272], [380, 226], [584, 292], [584, 330], [0, 330]],
    dusk ? '#3d3a63' : '#6fa287');
  rect(ctx, 0, 306, W, 26, dusk ? '#4a4468' : '#8a7a5a');

  // cottages
  cottage(ctx, 36, 238, 96, 74, '#f2d8a7', '#b5533c');
  windowPane(ctx, 62, 258, true);
  windowPane(ctx, 84 + 22, 258, has('window-lit'));
  cottage(ctx, 146, 246, 88, 66, '#cfe3ee', has('roof-colour') ? '#3f7d8c' : '#7a4a8c');
  windowPane(ctx, 172, 266, dusk);
  windowPane(ctx, 208, 266, true);
  cottage(ctx, 252, 252, 76, 60, '#f6c9b8', '#4a7d5c');
  windowPane(ctx, 276, 272, true);
  windowPane(ctx, 306, 272, dusk);

  // lighthouse on its rock
  poly(ctx, [[452, 330], [486, 286], [540, 286], [566, 330]], '#5d6470');
  poly(ctx, [[488, 286], [494, 150], [522, 150], [528, 286]], '#f4efe4');
  poly(ctx, [[491, 244], [493, 208], [524, 208], [526, 244]], '#c94f42');
  poly(ctx, [[493, 180], [494, 152], [522, 152], [523, 180]], '#c94f42');
  rect(ctx, 486, 126, 44, 28, '#33455e', 4);
  if (has('lighthouse-lamp')) {
    circle(ctx, 502 + 6, 104 + 36, 10, '#26313f');
  } else {
    glow(ctx, 508, 140, 66, 'rgba(255,224,140,0.8)');
    circle(ctx, 508, 140, 11, '#ffe89a');
    poly(ctx, [[496, 132], [356, 96], [356, 150], [496, 148]], 'rgba(255,232,160,0.20)');
  }
  tri(ctx, 484, 126, 508, 100, 532, 126, '#33455e');
  rect(ctx, 500, 226, 16, 24, '#33455e', 6);
  // NOTE lamp click centre sits on the lamp room
  HARBOR_DIFFS[2].x = 508; HARBOR_DIFFS[2].y = 140;

  // water
  const wg = ctx.createLinearGradient(0, 330, 0, H);
  wg.addColorStop(0, dusk ? '#3a4a7d' : '#3d8fb5');
  wg.addColorStop(1, dusk ? '#1d2c52' : '#1f5d80');
  ctx.fillStyle = wg; ctx.fillRect(0, 330, W, H - 330);
  const rnd = seeded(21);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * W, y = 340 + rnd() * 120;
    line(ctx, x, y, x + 14 + rnd() * 26, y, 'rgba(255,255,255,0.28)', 2);
  }
  // sun glitter path
  for (let i = 0; i < 26; i++) {
    const y = 338 + i * 6, wob = Math.sin(i * 1.7) * 16;
    line(ctx, 452 + wob - 18, y, 452 + wob + 18, y, dusk ? 'rgba(255,160,100,0.5)' : 'rgba(255,240,190,0.55)', 3);
  }

  // boats
  boat(ctx, 196, 386, 1.05, '#8c4a34', '#fdf6e3', has('sail-stripe') ? '#2a9d8f' : '#e4572e');
  tri(ctx, 196, 252, 196, 268, 222, 260, has('boat-flag') ? '#7a4a8c' : '#e9c46a');
  boat(ctx, 392, 356, 0.62, '#3f6d8e', '#eaf4fb', '#3f6d8e');
  boat(ctx, 84, 362, 0.55, '#5c7d4a', '#fdf6e3', '#5c7d4a');
  ellipse(ctx, 196, 424, 84, 8, 'rgba(255,255,255,0.18)');
  ellipse(ctx, 392, 386, 52, 6, 'rgba(255,255,255,0.16)');

  // jumping fish with splash rings
  if (!has('jumping-fish')) {
    ctx.save(); ctx.translate(404, 384); ctx.rotate(-0.6);
    ellipse(ctx, 0, 0, 22, 9, '#f2a65a');
    tri(ctx, -20, 0, -34, -11, -34, 11, '#e4572e');
    circle(ctx, 12, -3, 2.6, '#24303e');
    ctx.restore();
    ellipse(ctx, 404, 404, 26, 5, 'rgba(255,255,255,0.5)');
    ellipse(ctx, 404, 404, 14, 3, 'rgba(255,255,255,0.7)');
  }

  // buoy
  const buoy = has('buoy-colour') ? '#7a4a8c' : '#e4572e';
  poly(ctx, [[338, 408], [356, 438], [320, 438]], buoy);
  rect(ctx, 326, 424, 24, 7, '#fdf6e3', 2);
  circle(ctx, 338, 404, 5, '#ffd98a');
  ellipse(ctx, 338, 444, 30, 5, 'rgba(255,255,255,0.35)');

  // foreground pier
  rect(ctx, 0, 478, W, 44, '#6e4a2f');
  for (let x = 8; x < W; x += 46) line(ctx, x, 480, x, 520, '#54381f', 3);
  rect(ctx, 0, 472, W, 10, '#8a5f3a', 3);
  for (const x of [30, 150, 300, 470, 556]) rect(ctx, x, 446, 12, 34, '#54381f', 3);

  barrel(ctx, 64, 458);
  if (!has('barrel-count')) barrel(ctx, 104, 462);
  crate(ctx, 404, 436, 1);
  crate(ctx, 448, 448 - 12, 0.9);
  if (has('extra-crate')) crate(ctx, 426, 402, 0.85);
  // coiled rope and a lantern on a post
  ring(ctx, 150, 466, 15, '#c9a86a', 5);
  ring(ctx, 150, 466, 8, '#b08d4f', 4);
  line(ctx, 540, 472, 540, 402, '#4a3220', 5);
  glow(ctx, 540, 392, 40, 'rgba(255,214,120,0.65)');
  rect(ctx, 530, 380, 20, 24, '#33455e', 4);
  circle(ctx, 540, 392, 7, '#ffe89a');

  cat(ctx, 252, 458, has('pier-cat') ? '#8d99ae' : '#f2a65a');
}
