// Scene 3: Pine Cabin in first snow — mountains, pines, a deer and chimney smoke.

import { rect, circle, ellipse, tri, poly, line, skyGradient, glow, star, seeded } from './draw-helpers.js';

export const CABIN_DIFFS = [
  { id: 'smoke-puff', x: 356, y: 128, r: 36, label: 'a smoke puff drifted away' },
  { id: 'owl-gone', x: 96, y: 236, r: 30, label: 'the owl left its branch' },
  { id: 'deer-antler', x: 452, y: 352, r: 36, label: 'the deer grew bigger antlers' },
  { id: 'cabin-window', x: 268, y: 322, r: 30, label: 'the cabin window went dark' },
  { id: 'woodpile', x: 392, y: 404, r: 34, label: 'a log is missing from the pile' },
  { id: 'snowman-scarf', x: 128, y: 404, r: 34, label: 'the snowman changed its scarf' },
  { id: 'pine-star', x: 520, y: 196, r: 32, label: 'a star appeared on the tall pine' },
  { id: 'sled-colour', x: 210, y: 452, r: 36, label: 'the sled changed colour' },
  { id: 'moon-phase', x: 84, y: 70, r: 34, label: 'the moon changed phase' },
  { id: 'fence-bird', x: 330, y: 438, r: 30, label: 'a robin landed on the fence' },
  { id: 'door-wreath', x: 322, y: 356, r: 30, label: 'the door wreath vanished' },
  { id: 'fox-gone', x: 500, y: 462, r: 34, label: 'the fox slipped away' },
];

function pine(ctx, x, y, s, dark, snow) {
  rect(ctx, x - 5 * s, y - 26 * s, 10 * s, 28 * s, '#4a3220', 2);
  for (let i = 0; i < 3; i++) {
    const w = (64 - i * 15) * s, top = y - (66 + i * 42) * s;
    tri(ctx, x - w / 2, top + 52 * s, x, top, x + w / 2, top + 52 * s, dark);
    tri(ctx, x - w / 4, top + 26 * s, x, top, x + w / 4, top + 26 * s, snow);
  }
}

function logWall(ctx, x, y, w, h) {
  rect(ctx, x, y, w, h, '#8a5f3a', 4);
  for (let yy = y + 14; yy < y + h; yy += 16) line(ctx, x + 4, yy, x + w - 4, yy, '#6e4a2f', 3);
  for (const cx of [x + 4, x + w - 4]) {
    for (let yy = y + 8; yy < y + h; yy += 16) circle(ctx, cx, yy, 5, '#c9a86a');
  }
}

export function paintCabin(ctx, W, H, changed) {
  const has = (id) => changed.has(id);
  skyGradient(ctx, W, H, [[0, '#1c2b52'], [0.5, '#3a5a8c'], [0.78, '#a8c8e0'], [1, '#e8f0f8']]);
  const rnd = seeded(5);
  for (let i = 0; i < 90; i++) star(ctx, rnd() * W, rnd() * 200, 1.9, 'rgba(255,255,255,0.85)', 4);

  // moon, full or crescent
  glow(ctx, 84, 70, 58, 'rgba(240,244,255,0.5)');
  circle(ctx, 84, 70, 26, '#f4f0dc');
  if (has('moon-phase')) circle(ctx, 98, 62, 22, '#24365e');
  else { circle(ctx, 76, 62, 4.6, '#ddd6ba'); circle(ctx, 92, 80, 3.6, '#ddd6ba'); }

  // mountains with snow caps
  poly(ctx, [[-20, 330], [130, 130], [290, 330]], '#5a7296');
  poly(ctx, [[96, 182], [130, 130], [166, 184], [146, 196], [130, 182], [114, 198]], '#f0f5fa');
  poly(ctx, [[210, 340], [400, 110], [600, 340]], '#4a6284');
  poly(ctx, [[356, 168], [400, 110], [446, 170], [422, 184], [400, 166], [378, 186]], '#f0f5fa');
  poly(ctx, [[430, 340], [540, 190], [620, 340]], '#5a7296');

  // snowy ground and a winding path
  rect(ctx, 0, 360, W, H - 360, '#eef4fa');
  ellipse(ctx, 140, 380, 220, 42, '#f7fbff');
  ellipse(ctx, 470, 392, 210, 46, '#f2f8fd');
  ctx.strokeStyle = '#d8e6f2'; ctx.lineWidth = 30; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(322, 420);
  ctx.quadraticCurveTo(300, 470, 340, 522); ctx.stroke();
  for (const [x, y] of [[318, 448], [326, 478], [338, 504]]) ellipse(ctx, x, y, 15, 5, '#c4d8ea');

  // background pines
  pine(ctx, 44, 372, 1.15, '#2c5240', '#e8f2fa');
  pine(ctx, 520, 366, 1.5, '#24473a', '#e8f2fa');
  if (has('pine-star')) star(ctx, 520, 150, 15, '#ffe89a');
  CABIN_DIFFS[6].y = 158;
  pine(ctx, 566, 386, 1.0, '#2c5240', '#e8f2fa');
  pine(ctx, 96, 348, 0.85, '#2c5240', '#e8f2fa');

  // owl on a branch of the left pine
  line(ctx, 62, 252, 128, 244, '#4a3220', 5);
  if (!has('owl-gone')) {
    ellipse(ctx, 96, 228, 15, 19, '#8a6a4a');
    circle(ctx, 90, 218, 6.4, '#f7ead0'); circle(ctx, 102, 218, 6.4, '#f7ead0');
    circle(ctx, 90, 218, 2.8, '#24303e'); circle(ctx, 102, 218, 2.8, '#24303e');
    tri(ctx, 93, 226, 99, 226, 96, 231, '#e9a13b');
    tri(ctx, 83, 208, 88, 198, 92, 209, '#8a6a4a');
    tri(ctx, 100, 209, 104, 198, 109, 208, '#8a6a4a');
  }

  // cabin
  logWall(ctx, 216, 292, 168, 118);
  poly(ctx, [[200, 296], [300, 222], [400, 296]], '#5c3a26');
  poly(ctx, [[200, 296], [300, 222], [400, 296], [384, 296], [300, 238], [216, 296]], '#f4f9fd');
  // chimney and smoke
  rect(ctx, 344, 226, 26, 52, '#7a6a62', 3);
  rect(ctx, 340, 220, 34, 10, '#f4f9fd', 3);
  ellipse(ctx, 358, 202, 13, 10, 'rgba(255,255,255,0.9)');
  ellipse(ctx, 366, 178, 17, 13, 'rgba(255,255,255,0.8)');
  if (!has('smoke-puff')) ellipse(ctx, 380, 148, 22, 16, 'rgba(255,255,255,0.7)');
  CABIN_DIFFS[0].x = 380; CABIN_DIFFS[0].y = 148;
  ellipse(ctx, 402, 118, 27, 19, 'rgba(255,255,255,0.55)');

  // window, door with wreath
  const lit = !has('cabin-window');
  rect(ctx, 246, 300, 44, 44, lit ? '#ffd98a' : '#2c3e56', 4);
  if (lit) glow(ctx, 268, 322, 52, 'rgba(255,214,120,0.55)');
  line(ctx, 268, 300, 268, 344, '#5c3a26', 3);
  line(ctx, 246, 322, 290, 322, '#5c3a26', 3);
  rect(ctx, 306, 318, 36, 92, '#6e3a2c', 8);
  circle(ctx, 334, 366, 3.4, '#ffd98a');
  if (!has('door-wreath')) {
    ctx.strokeStyle = '#2c6e46'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(324, 344, 13, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, 324 + Math.cos(a) * 13, 344 + Math.sin(a) * 13, 3, '#c94f42');
    }
  }
  CABIN_DIFFS[10].x = 324; CABIN_DIFFS[10].y = 344;
  // lantern by the door
  glow(ctx, 362, 330, 36, 'rgba(255,214,120,0.6)');
  rect(ctx, 354, 318, 16, 22, '#33455e', 3);
  circle(ctx, 362, 329, 5.6, '#ffe89a');

  // woodpile
  const logs = [[392, 404], [420, 404], [406, 384], [434, 384], [420, 364]];
  logs.forEach(([x, y], i) => {
    if (i === 4 && has('woodpile')) return;
    circle(ctx, x, y, 14, '#c9a86a');
    circle(ctx, x, y, 9, '#a97f4a');
    circle(ctx, x, y, 4, '#c9a86a');
  });
  CABIN_DIFFS[4].x = 420; CABIN_DIFFS[4].y = 364;

  // snowman with scarf
  circle(ctx, 128, 448, 30, '#ffffff');
  circle(ctx, 128, 404, 21, '#ffffff');
  circle(ctx, 121, 398, 2.6, '#24303e'); circle(ctx, 135, 398, 2.6, '#24303e');
  tri(ctx, 128, 404, 150, 408, 128, 410, '#f28c28');
  const scarf = has('snowman-scarf') ? '#2a9d8f' : '#c94f42';
  rect(ctx, 108, 418, 40, 11, scarf, 5);
  rect(ctx, 138, 426, 11, 30, scarf, 4);
  line(ctx, 102, 440, 72, 418, '#5c3a26', 4);
  line(ctx, 154, 440, 184, 420, '#5c3a26', 4);
  circle(ctx, 128, 444, 3.2, '#24303e'); circle(ctx, 128, 460, 3.2, '#24303e');

  // deer at the treeline
  const dx = 452, dy = 384;
  ellipse(ctx, dx, dy, 34, 20, '#a97a52');
  ellipse(ctx, dx - 4, dy + 4, 24, 13, '#c49a6e');
  line(ctx, dx + 26, dy - 12, dx + 40, dy - 36, '#a97a52', 11);
  ellipse(ctx, dx + 46, dy - 40, 13, 9, '#a97a52', 0.4);
  circle(ctx, dx + 50, dy - 43, 2.4, '#24303e');
  circle(ctx, dx + 57, dy - 36, 3, '#5c3a26');
  const ant = has('deer-antler') ? 1.7 : 1;
  ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dx + 42 + s * 4, dy - 48);
    ctx.quadraticCurveTo(dx + 38 + s * 14 * ant, dy - 48 - 20 * ant, dx + 34 + s * 20 * ant, dy - 48 - 34 * ant);
    ctx.stroke();
    line(ctx, dx + 38 + s * 12 * ant, dy - 62 * ant, dx + 30 + s * 20 * ant, dy - 70 * ant, '#7a5a3a', 2.6);
  }
  for (const lx of [-24, -10, 18, 30]) line(ctx, dx + lx, dy + 16, dx + lx, dy + 46, '#8a6242', 6);
  tri(ctx, dx - 34, dy - 8, dx - 46, dy + 4, dx - 32, dy + 8, '#f4ead8');
  CABIN_DIFFS[2].x = 492; CABIN_DIFFS[2].y = 322;

  // fence with (sometimes) a robin
  for (let x = 268; x <= 392; x += 31) rect(ctx, x, 430, 9, 44, '#7a5a3a', 3);
  line(ctx, 264, 442, 404, 442, '#8a6a4a', 6);
  line(ctx, 264, 462, 404, 462, '#8a6a4a', 6);
  if (has('fence-bird')) {
    ellipse(ctx, 330, 428, 11, 9, '#6e7f96');
    circle(ctx, 339, 420, 7, '#6e7f96');
    ellipse(ctx, 333, 430, 7, 6, '#e4572e');
    tri(ctx, 345, 420, 353, 422, 345, 425, '#e9a13b');
    tri(ctx, 320, 432, 306, 440, 321, 438, '#55677e');
  }

  // sled
  const sled = has('sled-colour') ? '#2a7d8c' : '#c94f42';
  ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(168, 478); ctx.lineTo(252, 478);
  ctx.quadraticCurveTo(268, 478, 264, 462); ctx.stroke();
  for (let i = 0; i < 4; i++) rect(ctx, 176 + i * 20, 452, 15, 20, sled, 3);
  rect(ctx, 172, 446, 84, 9, sled, 4);
  line(ctx, 180, 472, 180, 458, '#7a5a3a', 4);
  line(ctx, 244, 472, 244, 458, '#7a5a3a', 4);

  // fox in the foreground snow
  if (!has('fox-gone')) {
    ellipse(ctx, 500, 466, 27, 15, '#e07a35');
    tri(ctx, 522, 452, 540, 462, 522, 470, '#e07a35');
    tri(ctx, 518, 450, 522, 436, 528, 450, '#e07a35');
    circle(ctx, 526, 459, 2.2, '#24303e');
    ellipse(ctx, 468, 462, 17, 10, '#e07a35', -0.5);
    ellipse(ctx, 456, 454, 9, 6, '#ffffff', -0.5);
    for (const lx of [486, 512]) line(ctx, lx, 478, lx, 492, '#b85c26', 5);
  }

  // falling snow
  const rnd3 = seeded(9);
  for (let i = 0; i < 70; i++) circle(ctx, rnd3() * W, rnd3() * H, 1.8 + rnd3() * 1.8, 'rgba(255,255,255,0.85)');
}
