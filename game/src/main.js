// Mirror Harbor — a spot-the-difference hunt across four painted scenes.
// Click (or aim with the arrow keys and press Enter) on either picture
// where the two disagree. Finds ring in gold on both panels; wrong
// clicks cost five seconds; hints pulse around one unfound difference.

import { rect, circle, ellipse, line, ring, text, star, glow } from './draw-helpers.js';
import { LEVELS, PANEL_W, PANEL_H, starsFor } from './levels.js';
import * as sfx from './audio-synth.js';

const W = 1280, H = 720;
const LEFT = { x: 28, y: 104 };
const RIGHT = { x: 668, y: 104 };
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const save = loadSave();
const game = {
  screen: 'title', // title | play | complete | failed
  paused: false,
  levelIndex: 0,
  found: new Set(),
  timeLeft: 0,
  score: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 0,
  hintId: null,
  hintUntil: 0,
  message: '',
  messageUntil: 0,
  lastFoundLabel: '',
  marks: [], // {x,y,side,at,kind}
  particles: [],
  floaters: [],
  shakeUntil: 0,
  crosshair: null, // {side,x,y}
  hover: null,
  startedAt: 0,
  finalStars: 0,
  timeBonus: 0,
};
let buttons = [];
let lastTickSecond = -1;

function loadSave() {
  try {
    const raw = localStorage.getItem('mirror-harbor-save');
    if (raw) return JSON.parse(raw);
  } catch { /* fresh save below */ }
  return { unlocked: 1, stars: [0, 0, 0, 0, 0, 0], best: 0 };
}
function persist() {
  try { localStorage.setItem('mirror-harbor-save', JSON.stringify(save)); } catch { /* private mode */ }
}

function level() { return LEVELS[game.levelIndex]; }
function remaining() { return level().diffs.length - game.found.size; }

export function startLevel(index) {
  game.levelIndex = index;
  game.screen = 'play';
  game.paused = false;
  game.found = new Set();
  game.timeLeft = level().time;
  game.score = 0;
  game.combo = 0;
  game.bestCombo = 0;
  game.mistakes = 0;
  game.hintsLeft = level().hints;
  game.hintId = null;
  game.marks = [];
  game.particles = [];
  game.floaters = [];
  game.lastFoundLabel = '';
  game.message = `Find ${level().diffs.length} differences`;
  game.messageUntil = performance.now() + 2600;
  game.startedAt = performance.now();
  lastTickSecond = -1;
  sfx.startMusic();
}

function finishLevel(won) {
  game.screen = won ? 'complete' : 'failed';
  if (won) {
    game.timeBonus = Math.round(game.timeLeft) * 5;
    game.score += game.timeBonus;
    game.finalStars = starsFor(game.found.size, level().diffs.length, game.timeLeft, game.mistakes);
    save.stars[game.levelIndex] = Math.max(save.stars[game.levelIndex] || 0, game.finalStars);
    save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, game.levelIndex + 2));
    save.best = Math.max(save.best, game.score);
    persist();
    sfx.playWin();
    burst(W / 2, 300, 90);
  } else {
    game.finalStars = 0;
    sfx.playLose();
  }
}

function burst(x, y, n) {
  const cols = ['#ffd166', '#2a9d8f', '#ef6f9c', '#7fd4e8', '#ffffff'];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 260;
    game.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120,
      life: 1, decay: 0.7 + Math.random() * 0.7,
      r: 2.4 + Math.random() * 3.6, color: cols[i % cols.length],
    });
  }
}

export function tryMark(side, px, py) {
  if (game.screen !== 'play' || game.paused) return 'ignored';
  const now = performance.now();
  const hit = level().diffs.find((d) => !game.found.has(d.id)
    && Math.hypot(d.x - px, d.y - py) <= d.r + 8);
  if (hit) {
    game.found.add(hit.id);
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const gained = 100 + (game.combo - 1) * 25;
    game.score += gained;
    game.lastFoundLabel = hit.label;
    game.message = `Found: ${hit.label}`;
    game.messageUntil = now + 2800;
    if (game.hintId === hit.id) game.hintId = null;
    game.marks.push({ x: hit.x, y: hit.y, at: now, kind: 'found', r: hit.r });
    const origin = side === 'left' ? LEFT : RIGHT;
    burst(origin.x + hit.x, origin.y + hit.y, 26);
    game.floaters.push({ x: origin.x + hit.x, y: origin.y + hit.y - 30, text: `+${gained}`, at: now, color: '#ffd166' });
    sfx.playFind(game.combo);
    if (remaining() === 0) finishLevel(true);
    return 'found';
  }
  // already-found spot: gentle reminder, no penalty
  const again = level().diffs.find((d) => game.found.has(d.id)
    && Math.hypot(d.x - px, d.y - py) <= d.r + 8);
  if (again) {
    game.message = 'Already ringed — keep hunting';
    game.messageUntil = now + 1600;
    return 'again';
  }
  game.mistakes += 1;
  game.combo = 0;
  game.timeLeft = Math.max(0, game.timeLeft - 5);
  game.shakeUntil = now + 320;
  game.marks.push({ x: px, y: py, side, at: now, kind: 'wrong', r: 20 });
  const origin = side === 'left' ? LEFT : RIGHT;
  game.floaters.push({ x: origin.x + px, y: origin.y + py - 26, text: '-5s', at: now, color: '#ff7a6b' });
  game.message = 'No difference there — five seconds gone';
  game.messageUntil = now + 2000;
  sfx.playWrong();
  if (game.timeLeft <= 0) finishLevel(false);
  return 'wrong';
}

export function useHint() {
  if (game.screen !== 'play' || game.paused || game.hintsLeft <= 0) return false;
  const open = level().diffs.filter((d) => !game.found.has(d.id));
  if (!open.length) return false;
  const pick = open[Math.floor(Math.random() * open.length)];
  game.hintId = pick.id;
  game.hintUntil = performance.now() + 3000;
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 150);
  game.message = 'A hint pulses around one difference (-150)';
  game.messageUntil = performance.now() + 2200;
  sfx.playHint();
  return true;
}

// ---------- drawing ----------

function panelFrame(origin, label) {
  const shake = performance.now() < game.shakeUntil ? Math.sin(performance.now() / 18) * 3 : 0;
  ctx.save();
  ctx.translate(origin.x + shake, origin.y);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  rect(ctx, -4, -4, PANEL_W + 8, PANEL_H + 8, '#f7ead0', 10);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.beginPath(); ctx.roundRect(0, 0, PANEL_W, PANEL_H, 7); ctx.clip();
  ctx.restore();
  return shake;
}

function drawPanels(now) {
  const changed = new Set(level().diffs.map((d) => d.id));
  for (const [origin, set, label] of [[LEFT, new Set(), 'ORIGINAL'], [RIGHT, changed, 'MIRROR']]) {
    const shake = panelFrame(origin, label);
    ctx.save();
    ctx.translate(origin.x + shake, origin.y);
    ctx.beginPath(); ctx.roundRect(0, 0, PANEL_W, PANEL_H, 7); ctx.clip();
    level().paint(ctx, set);
    // found rings on BOTH panels
    for (const d of level().diffs) {
      if (!game.found.has(d.id)) continue;
      const mark = game.marks.find((m) => m.kind === 'found' && m.x === d.x && m.y === d.y);
      const age = mark ? (now - mark.at) / 1000 : 9;
      const pop = age < 0.45 ? 1 + Math.sin((age / 0.45) * Math.PI) * 0.35 : 1;
      ring(ctx, d.x, d.y, (d.r + 6) * pop, 'rgba(20,40,30,0.55)', 7);
      ring(ctx, d.x, d.y, (d.r + 6) * pop, '#ffd166', 4);
      const bx = d.x + (d.r + 6) * 0.72, by = d.y - (d.r + 6) * 0.72;
      circle(ctx, bx, by, 12, '#2a9d8f');
      line(ctx, bx - 5.5, by, bx - 1.5, by + 4.5, '#ffffff', 3);
      line(ctx, bx - 1.5, by + 4.5, bx + 6, by - 4.5, '#ffffff', 3);
    }
    // hint pulse
    if (game.hintId && now < game.hintUntil) {
      const d = level().diffs.find((x) => x.id === game.hintId);
      if (d) {
        const pulse = 1 + Math.sin(now / 160) * 0.16;
        ctx.setLineDash([9, 7]);
        ring(ctx, d.x, d.y, (d.r + 22) * pulse, '#ffffff', 4);
        ring(ctx, d.x, d.y, (d.r + 22) * pulse, '#ef6f9c', 2.4);
        ctx.setLineDash([]);
      }
    }
    // wrong-click X marks (only on the panel clicked)
    for (const m of game.marks) {
      if (m.kind !== 'wrong') continue;
      const side = origin === LEFT ? 'left' : 'right';
      if (m.side !== side) continue;
      const age = (now - m.at) / 1000;
      if (age > 0.9) continue;
      ctx.globalAlpha = 1 - age / 0.9;
      line(ctx, m.x - 13, m.y - 13, m.x + 13, m.y + 13, '#ff5544', 6);
      line(ctx, m.x + 13, m.y - 13, m.x - 13, m.y + 13, '#ff5544', 6);
      ctx.globalAlpha = 1;
    }
    // keyboard crosshair
    if (game.crosshair && ((origin === LEFT) === (game.crosshair.side === 'left'))) {
      const { x, y } = game.crosshair;
      ring(ctx, x, y, 26, '#ffffff', 3.4);
      ring(ctx, x, y, 26, '#14304a', 1.6);
      line(ctx, x - 36, y, x - 14, y, '#ffffff', 3);
      line(ctx, x + 14, y, x + 36, y, '#ffffff', 3);
      line(ctx, x, y - 36, x, y - 14, '#ffffff', 3);
      line(ctx, x, y + 14, x, y + 36, '#ffffff', 3);
      circle(ctx, x, y, 3, '#ffd166');
    }
    ctx.restore();
    // panel label tab
    rect(ctx, origin.x + 14, origin.y - 13, 118, 26, origin === LEFT ? '#2a6d8c' : '#8c4a72', 13);
    text(ctx, label, origin.x + 73, origin.y + 1, 14, '#ffffff', 'center', 700, 'Verdana, sans-serif');
  }
  // centre divider medallion
  circle(ctx, W / 2, 365, 27, '#14304a');
  ring(ctx, W / 2, 365, 27, '#ffd166', 3);
  text(ctx, '≠', W / 2, 366, 30, '#ffd166', 'center', 700, 'Georgia, serif');
}

function pill(x, y, w, label, value, accent) {
  rect(ctx, x, y, w, 58, 'rgba(255,255,255,0.08)', 12);
  ring(ctx, x + w / 2, y + 29, 0, accent, 0);
  text(ctx, label, x + w / 2, y + 17, 12.5, '#a8c8e0', 'center', 700, 'Verdana, sans-serif');
  text(ctx, value, x + w / 2, y + 40, 24, '#ffffff', 'center', 700, 'Georgia, serif');
}

function drawHUD(now) {
  rect(ctx, 0, 0, W, 92, '#10243c');
  rect(ctx, 0, 92, W, 3, '#ffd166');
  text(ctx, 'MIRROR HARBOR', 28, 30, 25, '#ffd166', 'left', 700, 'Georgia, serif');
  text(ctx, `Level ${game.levelIndex + 1} · ${level().name}`,
    28, 60, 16.5, '#d8e8f4', 'left', 400, 'Verdana, sans-serif');

  // found dots + remaining counter: the heart of the HUD
  const total = level().diffs.length;
  text(ctx, `FOUND ${game.found.size} / ${total}`, 478, 24, 15, '#a8c8e0', 'center', 700, 'Verdana, sans-serif');
  for (let i = 0; i < total; i++) {
    const gap = total > 8 ? 26 : 30;
    const x = 478 - ((total - 1) * gap) / 2 + i * gap;
    if (i < game.found.size) {
      circle(ctx, x, 52, 11, '#2a9d8f');
      line(ctx, x - 4.5, 52, x - 1, 56, '#ffffff', 2.6);
      line(ctx, x - 1, 56, x + 5, 47.5, '#ffffff', 2.6);
    } else {
      ring(ctx, x, 52, 11, 'rgba(255,255,255,0.45)', 2.4);
      text(ctx, '?', x, 53, 13, 'rgba(255,255,255,0.65)', 'center', 700, 'Verdana, sans-serif');
    }
  }
  const remain = remaining();
  rect(ctx, 612, 12, 150, 68, remain <= 2 ? '#8c3a2c' : '#1d4a66', 14);
  text(ctx, 'REMAIN', 687, 30, 13, '#ffe8b0', 'center', 700, 'Verdana, sans-serif');
  text(ctx, String(remain), 687, 58, 34, '#ffffff', 'center', 700, 'Georgia, serif');

  // timer with draining bar
  const secs = Math.max(0, Math.ceil(game.timeLeft));
  const frac = Math.max(0, game.timeLeft / level().time);
  text(ctx, `TIME ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`,
    850, 26, 21, secs <= 20 ? '#ff9a8a' : '#ffffff', 'center', 700, 'Georgia, serif');
  rect(ctx, 782, 44, 136, 13, 'rgba(255,255,255,0.16)', 6);
  rect(ctx, 782, 44, 136 * frac, 13, secs <= 20 ? '#ff5544' : '#2a9d8f', 6);
  if (game.combo >= 2) {
    text(ctx, `COMBO ×${game.combo}`, 850, 74, 15, '#ffd166', 'center', 700, 'Verdana, sans-serif');
  }

  pill(934, 14, 118, 'SCORE', String(game.score), '#ffd166');

  // hint / pause / mute buttons
  buttons.push({ id: 'hint', x: 1066, y: 14, w: 92, h: 58 });
  rect(ctx, 1066, 14, 92, 58, game.hintsLeft > 0 ? '#8c5a1e' : 'rgba(255,255,255,0.10)', 12);
  text(ctx, 'HINT', 1112, 33, 15, '#ffffff', 'center', 700, 'Verdana, sans-serif');
  text(ctx, '●'.repeat(game.hintsLeft) + '○'.repeat(Math.max(0, level().hints - game.hintsLeft)),
    1112, 56, 15, '#ffe8b0', 'center', 700, 'Verdana, sans-serif');

  buttons.push({ id: 'pause', x: 1168, y: 14, w: 44, h: 58 });
  rect(ctx, 1168, 14, 44, 58, 'rgba(255,255,255,0.10)', 12);
  rect(ctx, 1181, 32, 6, 22, '#ffffff', 2);
  rect(ctx, 1193, 32, 6, 22, '#ffffff', 2);

  buttons.push({ id: 'mute', x: 1220, y: 14, w: 44, h: 58 });
  rect(ctx, 1220, 14, 44, 58, 'rgba(255,255,255,0.10)', 12);
  text(ctx, sfx.isMuted() ? '✕' : '♪', 1242, 44, 24, '#ffffff', 'center', 700, 'Verdana, sans-serif');
}

function drawBottomBar(now) {
  rect(ctx, 0, 638, W, 82, '#10243c');
  rect(ctx, 0, 638, W, 3, '#ffd166');
  const msg = now < game.messageUntil ? game.message
    : (game.lastFoundLabel ? `Last find: ${game.lastFoundLabel}` : 'Click either picture where the two disagree');
  text(ctx, msg, 36, 668, 20, '#ffe8b0', 'left', 700, 'Georgia, serif');
  text(ctx, 'Mouse: click a difference · Arrows + Enter: aim & mark · Tab: switch picture · H hint · P pause · M mute · R restart',
    36, 698, 14.5, '#a8c8e0', 'left', 400, 'Verdana, sans-serif');
  // progress ribbon of level pips
  for (let i = 0; i < LEVELS.length; i++) {
    const x = 1030 + i * 38;
    circle(ctx, x, 674, 13, i === game.levelIndex ? '#ffd166' : 'rgba(255,255,255,0.18)');
    text(ctx, String(i + 1), x, 675, 14, i === game.levelIndex ? '#14304a' : '#d8e8f4', 'center', 700, 'Verdana, sans-serif');
  }
}

function drawTitle(now) {
  // live split scene behind the title: harbor original vs mirror
  game.levelIndex = Math.min(game.levelIndex, LEVELS.length - 1);
  drawPanels(now);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(10,26,44,0.88)');
  g.addColorStop(0.42, 'rgba(10,26,44,0.55)');
  g.addColorStop(1, 'rgba(10,26,44,0.92)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  glow(ctx, W / 2, 150, 260, 'rgba(255,209,102,0.35)');
  text(ctx, 'MIRROR HARBOR', W / 2, 118, 76, '#ffd166', 'center', 700, 'Georgia, serif');
  text(ctx, 'A SPOT-THE-DIFFERENCE HUNT IN SIX PAINTINGS', W / 2, 172, 19, '#ffffff', 'center', 700, 'Verdana, sans-serif');
  text(ctx, 'Two pictures, almost twins. Ring every difference before the clock runs out —',
    W / 2, 210, 19, '#d8e8f4', 'center', 400, 'Georgia, serif');
  text(ctx, 'wrong clicks cost five seconds, hints pulse, combos pay.',
    W / 2, 238, 19, '#d8e8f4', 'center', 400, 'Georgia, serif');

  // level cards
  LEVELS.forEach((lv, i) => {
    const x = 64 + i * 196, y = 452, w = 176, h = 168;
    const unlocked = i < save.unlocked;
    buttons.push({ id: `level-${i}`, x, y, w, h, disabled: !unlocked });
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.clip();
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w / PANEL_W, 104 / PANEL_H);
    lv.paint(ctx, new Set());
    ctx.restore();
    if (!unlocked) { rect(ctx, x, y, w, h, 'rgba(10,20,36,0.72)'); }
    rect(ctx, x, y + 104, w, 64, unlocked ? '#f7ead0' : '#8a94a4');
    ctx.restore();
    ring(ctx, x + w / 2, y + h / 2, 0, '#000', 0);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.stroke();
    text(ctx, `${i + 1}. ${lv.name}`, x + w / 2, y + 122, 15.5, '#24303e', 'center', 700, 'Georgia, serif');
    text(ctx, unlocked ? `${lv.diffs.length} differences · ${lv.time}s` : 'Locked — finish the hunt before',
      x + w / 2, y + 143, 12, '#5a6a7a', 'center', 400, 'Verdana, sans-serif');
    for (let s = 0; s < 3; s++) {
      star(ctx, x + w / 2 - 26 + s * 26, y + 84, 11,
        (save.stars[i] || 0) > s ? '#ffd166' : 'rgba(255,255,255,0.35)');
    }
    if (!unlocked) text(ctx, '🔒', x + w / 2, y + 48, 34, '#ffffff', 'center', 700, 'Verdana, sans-serif');
  });

  text(ctx, 'Click a painting to begin · Mouse or arrows + Enter · H hint · P pause · M mute',
    W / 2, 662, 16, '#d8e8f4', 'center', 400, 'Verdana, sans-serif');
  if (save.best > 0) {
    text(ctx, `Best hunt score: ${save.best}`, W / 2, 690, 15, '#ffd166', 'center', 700, 'Verdana, sans-serif');
  }
}

function drawEndCard(now) {
  drawPanels(now);
  ctx.fillStyle = 'rgba(10,26,44,0.72)';
  ctx.fillRect(0, 0, W, H);
  const won = game.screen === 'complete';
  const x = W / 2 - 290, y = 168, w = 580, h = 392;
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30;
  rect(ctx, x, y, w, h, '#f7ead0', 20);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.stroke();

  text(ctx, won ? 'EVERY DIFFERENCE FOUND!' : 'THE CLOCK RAN OUT',
    W / 2, y + 58, 34, won ? '#1d6d5c' : '#a03a2c', 'center', 700, 'Georgia, serif');
  text(ctx, `${level().name} — ${game.found.size} of ${level().diffs.length} ringed`,
    W / 2, y + 98, 19, '#5a6a7a', 'center', 400, 'Verdana, sans-serif');

  for (let s = 0; s < 3; s++) {
    const filled = game.finalStars > s;
    const pop = filled ? 1 + Math.max(0, Math.sin(Math.min(1, (now % 4000) / 900) * Math.PI)) * 0.08 : 1;
    star(ctx, W / 2 - 64 + s * 64, y + 152, 30 * pop, filled ? '#f2b63b' : '#d8cfb8');
  }

  const rows = [
    ['Score', String(game.score)],
    ['Time bonus', won ? `+${game.timeBonus}` : '—'],
    ['Best combo', `×${Math.max(1, game.bestCombo)}`],
    ['Wrong clicks', String(game.mistakes)],
    ['Hints left', String(game.hintsLeft)],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, W / 2 - 150, y + 206 + i * 30, 17, '#5a6a7a', 'left', 400, 'Verdana, sans-serif');
    text(ctx, v, W / 2 + 150, y + 206 + i * 30, 17, '#24303e', 'right', 700, 'Verdana, sans-serif');
  });

  const hasNext = game.levelIndex + 1 < LEVELS.length;
  const defs = won && hasNext
    ? [['next', 'NEXT PAINTING ▶', '#1d6d5c'], ['replay', 'REPLAY', '#8c5a1e'], ['menu', 'ALL PAINTINGS', '#2a6d8c']]
    : [['replay', won ? 'REPLAY' : 'TRY AGAIN', '#1d6d5c'], ['menu', 'ALL PAINTINGS', '#2a6d8c']];
  defs.forEach(([id, label, color], i) => {
    const bw = 168, bx = W / 2 - (defs.length * bw + (defs.length - 1) * 14) / 2 + i * (bw + 14);
    buttons.push({ id, x: bx, y: y + h - 66, w: bw, h: 48 });
    rect(ctx, bx, y + h - 66, bw, 48, color, 12);
    text(ctx, label, bx + bw / 2, y + h - 41, 15.5, '#ffffff', 'center', 700, 'Verdana, sans-serif');
  });
}

function drawPaused() {
  ctx.fillStyle = 'rgba(10,26,44,0.78)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'PAUSED', W / 2, 320, 58, '#ffd166', 'center', 700, 'Georgia, serif');
  text(ctx, 'Press P or click to keep hunting', W / 2, 372, 20, '#ffffff', 'center', 400, 'Verdana, sans-serif');
  buttons.push({ id: 'resume', x: W / 2 - 110, y: 410, w: 220, h: 54 });
  rect(ctx, W / 2 - 110, 410, 220, 54, '#1d6d5c', 14);
  text(ctx, 'RESUME', W / 2, 438, 19, '#ffffff', 'center', 700, 'Verdana, sans-serif');
  buttons.push({ id: 'menu', x: W / 2 - 110, y: 478, w: 220, h: 54 });
  rect(ctx, W / 2 - 110, 478, 220, 54, '#2a6d8c', 14);
  text(ctx, 'ALL PAINTINGS', W / 2, 506, 19, '#ffffff', 'center', 700, 'Verdana, sans-serif');
}

function update(dt, now) {
  if (game.screen === 'play' && !game.paused) {
    game.timeLeft -= dt;
    const secs = Math.ceil(game.timeLeft);
    if (secs <= 10 && secs >= 1 && secs !== lastTickSecond) {
      lastTickSecond = secs;
      sfx.playTick();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      finishLevel(false);
    }
  }
  game.particles = game.particles.filter((p) => p.life > 0);
  for (const p of game.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += 420 * dt;
    p.life -= p.decay * dt;
  }
  game.floaters = game.floaters.filter((f) => now - f.at < 1200);
  game.marks = game.marks.filter((m) => m.kind === 'found' || now - m.at < 1000);
}

function draw(now) {
  buttons = [];
  ctx.fillStyle = '#0d2036';
  ctx.fillRect(0, 0, W, H);
  if (game.screen === 'title') {
    drawTitle(now);
  } else {
    drawHUD(now);
    drawPanels(now);
    drawBottomBar(now);
    if (game.screen === 'complete' || game.screen === 'failed') drawEndCard(now);
    if (game.paused && game.screen === 'play') drawPaused();
  }
  for (const p of game.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    circle(ctx, p.x, p.y, p.r, p.color);
  }
  ctx.globalAlpha = 1;
  for (const f of game.floaters) {
    const age = (now - f.at) / 1000;
    ctx.globalAlpha = 1 - age / 1.2;
    text(ctx, f.text, f.x, f.y - age * 44, 24, f.color, 'center', 700, 'Georgia, serif');
  }
  ctx.globalAlpha = 1;
}

let prev = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - prev) / 1000);
  prev = now;
  update(dt, now);
  draw(now);
  requestAnimationFrame(frame);
}

// ---------- input ----------

function canvasPos(evt) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - r.left) / r.width) * W,
    y: ((evt.clientY - r.top) / r.height) * H,
  };
}

canvas.addEventListener('pointerdown', (evt) => {
  const { x, y } = canvasPos(evt);
  sfx.startMusic();
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.disabled) return;
      handleButton(b.id);
      return;
    }
  }
  if (game.screen !== 'play' || game.paused) return;
  for (const [origin, side] of [[LEFT, 'left'], [RIGHT, 'right']]) {
    if (x >= origin.x && x <= origin.x + PANEL_W && y >= origin.y && y <= origin.y + PANEL_H) {
      game.crosshair = null;
      tryMark(side, x - origin.x, y - origin.y);
      return;
    }
  }
});

function handleButton(id) {
  sfx.playClick();
  if (id === 'hint') useHint();
  else if (id === 'pause') { if (game.screen === 'play') game.paused = true; }
  else if (id === 'resume') game.paused = false;
  else if (id === 'mute') { sfx.setMuted(!sfx.isMuted()); if (!sfx.isMuted()) sfx.startMusic(); }
  else if (id === 'menu') { game.screen = 'title'; game.paused = false; }
  else if (id === 'replay') startLevel(game.levelIndex);
  else if (id === 'next') startLevel(Math.min(LEVELS.length - 1, game.levelIndex + 1));
  else if (id.startsWith('level-')) startLevel(Number(id.slice(6)));
}

window.addEventListener('keydown', (evt) => {
  const key = evt.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) evt.preventDefault();
  sfx.startMusic();
  if (key === 'm') { handleButton('mute'); return; }
  if (game.screen === 'title') {
    const n = Number(key);
    if (n >= 1 && n <= LEVELS.length && n <= save.unlocked) startLevel(n - 1);
    if (key === 'enter') startLevel(0);
    return;
  }
  if (key === 'p' || key === 'escape') {
    if (game.screen === 'play') game.paused = !game.paused;
    return;
  }
  if (game.screen !== 'play' || game.paused) {
    if (key === 'enter' && game.screen !== 'play') {
      if (game.levelIndex + 1 < LEVELS.length && game.screen === 'complete') startLevel(game.levelIndex + 1);
      else startLevel(game.levelIndex);
    }
    return;
  }
  if (key === 'h') { useHint(); return; }
  if (key === 'r') { startLevel(game.levelIndex); return; }
  if (key === 'tab') {
    evt.preventDefault();
    if (!game.crosshair) game.crosshair = { side: 'left', x: PANEL_W / 2, y: PANEL_H / 2 };
    else game.crosshair.side = game.crosshair.side === 'left' ? 'right' : 'left';
    return;
  }
  const step = evt.shiftKey ? 6 : 22;
  if (key.startsWith('arrow')) {
    if (!game.crosshair) game.crosshair = { side: 'left', x: PANEL_W / 2, y: PANEL_H / 2 };
    if (key === 'arrowleft') game.crosshair.x -= step;
    if (key === 'arrowright') game.crosshair.x += step;
    if (key === 'arrowup') game.crosshair.y -= step;
    if (key === 'arrowdown') game.crosshair.y += step;
    game.crosshair.x = Math.max(10, Math.min(PANEL_W - 10, game.crosshair.x));
    game.crosshair.y = Math.max(10, Math.min(PANEL_H - 10, game.crosshair.y));
    return;
  }
  if ((key === 'enter' || key === ' ') && game.crosshair) {
    tryMark(game.crosshair.side, game.crosshair.x, game.crosshair.y);
  }
});

// ---------- staged screenshots & self-test ----------

function stageShot(name) {
  const now = performance.now();
  if (name === 'title') {
    save.unlocked = 6;
    save.stars = [3, 2, 3, 0, 0, 0];
    save.best = 1840;
    game.screen = 'title';
    game.levelIndex = 0;
    game.found = new Set(LEVELS[0].diffs.slice(0, 3).map((d) => d.id));
    game.marks = LEVELS[0].diffs.slice(0, 3).map((d) => ({ x: d.x, y: d.y, at: now - 900, kind: 'found', r: d.r }));
    return;
  }
  const plan = {
    cover: { level: 0, found: 3, time: 96, score: 375, combo: 3, hint: true },
    market: { level: 1, found: 4, time: 88, score: 550, combo: 2, hint: false },
    reef: { level: 3, found: 5, time: 104, score: 800, combo: 4, hint: true },
    cabin: { level: 2, found: 3, time: 112, score: 400, combo: 2, hint: false },
    complete: { level: 1, found: 8, time: 54, score: 1250, combo: 5, hint: false },
  }[name];
  if (!plan) return;
  startLevel(plan.level);
  const diffs = level().diffs;
  game.found = new Set(diffs.slice(0, plan.found).map((d) => d.id));
  game.marks = diffs.slice(0, plan.found).map((d) => ({ x: d.x, y: d.y, at: now - 900, kind: 'found', r: d.r }));
  game.timeLeft = plan.time;
  game.score = plan.score;
  game.combo = plan.combo;
  game.bestCombo = plan.combo;
  game.lastFoundLabel = diffs[plan.found - 1].label;
  game.message = `Found: ${game.lastFoundLabel}`;
  game.messageUntil = now + 60000;
  if (plan.hint) {
    game.hintId = diffs[plan.found].id;
    game.hintUntil = now + 60000;
    game.hintsLeft = level().hints - 1;
  }
  if (name === 'complete') {
    game.screen = 'complete';
    game.finalStars = 3;
    game.timeBonus = 270;
    game.mistakes = 0;
  }
}

function runAutotest() {
  const results = [];
  startLevel(0);
  for (const d of [...level().diffs]) results.push(tryMark('left', d.x, d.y));
  const won = game.screen === 'complete';
  startLevel(1);
  const wrong = tryMark('right', 292, 470);
  const hinted = useHint();
  const report = {
    pass: won && results.every((r) => r === 'found') && wrong === 'wrong' && hinted,
    level1: results, won, wrong, hinted,
    levels: LEVELS.map((l) => ({ name: l.name, diffs: l.diffs.length, time: l.time })),
  };
  document.title = `AUTOTEST ${report.pass ? 'PASS' : 'FAIL'}`;
  const el = document.getElementById('status');
  if (el) el.textContent = JSON.stringify(report);
  window.__autotest = report;
  startLevel(0);
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) stageShot(params.get('shot'));
if (params.has('autotest')) runAutotest();
window.__mirrorHarbor = { game, startLevel, tryMark, useHint, LEVELS };
requestAnimationFrame(frame);
