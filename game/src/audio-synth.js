// All sound is synthesized with WebAudio: soft chimes for finds,
// a low thud for wrong clicks, and a gentle plucked loop underneath.

let ctx = null;
let muted = false;
let musicTimer = null;
let step = 0;

export function setMuted(value) {
  muted = value;
  if (muted) stopMusic();
}

export function isMuted() { return muted; }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, gain, slideTo = null) {
  const ac = audio();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + at + dur);
  amp.gain.setValueAtTime(0, ac.currentTime + at);
  amp.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

export function playFind(combo = 1) {
  const base = 660 * Math.pow(1.059, Math.min(combo - 1, 8));
  tone(base, 0, 0.28, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.34, 'sine', 0.14);
  tone(base * 2, 0.14, 0.4, 'triangle', 0.08);
}

export function playWrong() {
  tone(160, 0, 0.24, 'triangle', 0.16, 92);
  tone(84, 0.02, 0.28, 'sine', 0.14, 60);
}

export function playHint() {
  tone(880, 0, 0.3, 'sine', 0.1, 1320);
  tone(1320, 0.16, 0.36, 'sine', 0.08);
}

export function playTick() { tone(1180, 0, 0.07, 'square', 0.035); }

export function playWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.5, 'triangle', 0.13));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.5, 'triangle', 0.12));
}

export function playClick() { tone(740, 0, 0.09, 'sine', 0.07); }

const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];
const MELODY = [0, 2, 4, 5, 4, 2, 3, 2, 0, 2, 4, 7, 5, 4, 2, 1];

export function startMusic() {
  if (muted || musicTimer) return;
  if (!audio()) return;
  musicTimer = setInterval(() => {
    if (muted) return;
    const note = SCALE[MELODY[step % MELODY.length]];
    tone(note, 0, 0.85, 'triangle', 0.035);
    if (step % 4 === 0) tone(note / 2, 0, 1.6, 'sine', 0.04);
    step++;
  }, 460);
}

export function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}
