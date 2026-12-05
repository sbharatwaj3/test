// Progress is kept in this browser only (localStorage). Nothing is sent anywhere.
import { safe } from './util.js';

const KEY = 'bw.progress.v1';
const load = () => safe.get(KEY, {});

export function getProg(id) {
  const all = load();
  return { stars: 0, rounds: 0, level: 1, ...(all[id] || {}) };
}

export function saveProg(id, patch) {
  const all = load();
  all[id] = { ...getProg(id), ...patch };
  safe.set(KEY, all);
  window.dispatchEvent(new Event('bw:progress'));
}

export function totalStars() {
  return Object.values(load()).reduce((sum, p) => sum + (p.stars || 0), 0);
}
