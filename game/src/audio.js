// Tiny synthesized sound effects: clicks, locks, chimes. No audio files.
let ctx = null;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, delay = 0, slide = 0) {
  const ac = ensure(); if (!ac) return;
  const t = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  click: () => tone(620, 0.05, 'triangle', 0.04),
  hover: () => {},
  pick: () => { tone(880, 0.09, 'sine', 0.06); tone(1320, 0.12, 'sine', 0.05, 0.06); },
  key: (n) => tone(500 + n * 60, 0.06, 'square', 0.025),
  dial: () => tone(340, 0.05, 'triangle', 0.05, 0, 120),
  unlock: () => { tone(392, 0.12, 'triangle', 0.07); tone(587, 0.14, 'triangle', 0.07, 0.09); tone(784, 0.22, 'sine', 0.07, 0.18); },
  denied: () => { tone(160, 0.16, 'sawtooth', 0.04); tone(140, 0.2, 'sawtooth', 0.04, 0.1); },
  power: () => tone(90, 0.5, 'sine', 0.09, 0, 160),
  door: () => { tone(70, 0.8, 'sine', 0.12, 0, 40); tone(523, 0.3, 'sine', 0.06, 0.5); tone(659, 0.3, 'sine', 0.06, 0.68); tone(784, 0.5, 'sine', 0.07, 0.86); },
  paper: () => tone(1200, 0.04, 'triangle', 0.02, 0, -500),
};
