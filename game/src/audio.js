// audio.js - tiny WebAudio synth: card snaps, clash booms, lantern chimes.
// No audio files, no network. Starts on the first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  pick() { tone(660, 0.07, 'triangle', 0.06); },
  play() { noise(0.09, 0.14); tone(320, 0.12, 'triangle', 0.1, 520); },
  foePlay() { noise(0.09, 0.1); tone(240, 0.14, 'triangle', 0.09, 180); },
  guard() { tone(440, 0.18, 'sine', 0.1); tone(660, 0.22, 'sine', 0.08, null, 0.07); },
  draw() { noise(0.06, 0.07); noise(0.06, 0.07, 0.08); },
  clash(win) {
    noise(0.25, 0.2);
    tone(win ? 523 : 196, 0.3, 'sawtooth', 0.07, win ? 784 : 130);
    if (win) tone(1046, 0.35, 'sine', 0.09, null, 0.1);
  },
  hurt() { tone(160, 0.25, 'square', 0.06, 90); },
  turn() { tone(880, 0.1, 'sine', 0.07); tone(1174, 0.14, 'sine', 0.06, null, 0.08); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.4, 'triangle', 0.11, null, i * 0.13)); },
  loss() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'triangle', 0.1, null, i * 0.16)); },
  denied() { tone(140, 0.12, 'square', 0.05); },
};
