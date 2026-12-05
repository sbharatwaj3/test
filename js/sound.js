// Short, soft sound effects made with the Web Audio API. No audio files needed.
import { safe } from './util.js';

let ctx = null;
let muted = safe.get('bw.muted', false);

export const isMuted = () => muted;
export function setMuted(value) {
  muted = value;
  safe.set('bw.muted', value);
}

function note(freq, start, dur, type = 'sine', vol = 0.12) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

const SOUNDS = {
  tap: [[660, 0, 0.06, 'triangle', 0.05]],
  good: [[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.24]],
  again: [[330, 0, 0.14, 'triangle', 0.08], [294, 0.12, 0.22, 'triangle', 0.08]],
  trade: [[440, 0, 0.1], [660, 0.09, 0.2]],
  cheer: [[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.12], [1047, 0.3, 0.4]],
};

export function play(kind) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    (SOUNDS[kind] || []).forEach((args) => note(...args));
  } catch {
    /* no audio available: fine */
  }
}
