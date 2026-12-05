// Read-aloud support using the browser's built-in voice. Many 7 and 8 year olds are
// still building reading fluency, so every question can be read to them.
import { safe } from './util.js';

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

let autoRead = safe.get('bw.autoread', false);
export const getAutoRead = () => autoRead;
export function setAutoRead(value) {
  autoRead = value;
  safe.set('bw.autoread', value);
}

export function speak(text) {
  if (!canSpeak) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.9;
    u.pitch = 1.05;
    u.lang = 'en-US';
    window.speechSynthesis.speak(u);
  } catch {
    /* ignore */
  }
}

export function stopSpeaking() {
  if (!canSpeak) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
}
