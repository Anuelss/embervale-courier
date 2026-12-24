// Small WebAudio sound kit: every sound is synthesized, no audio files.
// The context starts on the first key press or click, as browsers require.

let ctx = null;
let engine = null;
let muted = false;

export function ensureAudio() {
  if (ctx || muted) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    ctx = null;
  }
}

export function toggleMute() {
  muted = !muted;
  if (muted && engine) {
    engine.gain.gain.value = 0;
  }
  return muted;
}

function tone(freq, start, length, type = "sine", volume = 0.12) {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const at = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

export function playPickup() {
  tone(880, 0, 0.14, "sine", 0.1);
  tone(1320, 0.07, 0.18, "sine", 0.09);
}

export function playDeliver() {
  [523, 659, 784, 1046].forEach((note, i) => tone(note, i * 0.09, 0.24, "triangle", 0.13));
}

export function playHonk() {
  tone(392, 0, 0.22, "square", 0.05);
  tone(494, 0, 0.22, "square", 0.04);
}

export function playStep() {
  tone(140 + Math.random() * 40, 0, 0.05, "triangle", 0.015);
}

export function setEngine(on, speedRatio) {
  if (!ctx || muted) return;
  if (on && !engine) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.value = 55;
    gain.gain.value = 0.018;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    engine = { osc, gain };
  }
  if (engine) {
    engine.osc.frequency.value = on ? 52 + speedRatio * 85 : 45;
    engine.gain.gain.value = on ? 0.014 + speedRatio * 0.02 : 0;
  }
}
