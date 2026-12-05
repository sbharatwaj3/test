// Shared visual pieces: base-ten blocks, ten frames, number pad, confetti.
import { play } from './sound.js';

// Base-ten blocks for a number from 0 to 999: flats (hundreds), rods (tens), cubes (ones).
export function blocksHTML(n) {
  const h = Math.floor(n / 100);
  const t = Math.floor(n / 10) % 10;
  const o = n % 10;
  const label = `Base ten blocks: ${h} hundreds, ${t} tens, ${o} ones`;
  return `<div class="blocks" role="img" aria-label="${label}">
    ${h ? `<div class="grp g-h">${'<i class="b-hundred"></i>'.repeat(h)}</div>` : ''}
    ${t ? `<div class="grp g-t">${'<i class="b-ten"></i>'.repeat(t)}</div>` : ''}
    ${o ? `<div class="grp g-o"><span class="ones-grid">${'<i class="b-one"></i>'.repeat(o)}</span></div>` : ''}
  </div>`;
}

// A ten frame holds up to 10 dots. `a` dots are coral, then `b` dots are teal.
export function tenFrameHTML(a, b = 0) {
  let cells = '';
  for (let i = 0; i < 10; i++) {
    const kind = i < a ? 'a' : i < a + b ? 'b' : '';
    cells += `<span class="cell">${kind ? `<i class="dot ${kind}"></i>` : ''}</span>`;
  }
  return `<div class="frame" role="img" aria-label="Ten frame with ${a + b} dots">${cells}</div>`;
}

// On-screen number pad. onSubmit(value) should return false when the answer was wrong,
// which clears the screen so the child can try again.
export function numpad(host, { digits = 3, onSubmit }) {
  host.innerHTML = `
    <div class="pad">
      <output class="pad-screen empty" aria-live="polite">?</output>
      <div class="pad-keys">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button type="button" data-k="${d}">${d}</button>`).join('')}
        <button type="button" data-k="back" aria-label="Erase">⌫</button>
        <button type="button" data-k="0">0</button>
        <button type="button" class="go" data-k="go">Check</button>
      </div>
    </div>`;
  const root = host.firstElementChild;
  const screen = root.querySelector('.pad-screen');
  let val = '';

  const paint = () => {
    screen.textContent = val || '?';
    screen.classList.toggle('empty', !val);
  };
  const press = (k) => {
    if (k === 'back') {
      val = val.slice(0, -1);
    } else if (k === 'go') {
      if (!val) return;
      if (onSubmit(Number(val)) === false) val = '';
    } else {
      if (val === '0') val = '';
      if (val.length < digits) val += k;
    }
    paint();
  };

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-k]');
    if (!b) return;
    play('tap');
    press(b.dataset.k);
  });

  // Keyboard works too. The listener removes itself once the pad leaves the page.
  const onKey = (e) => {
    if (!root.isConnected) {
      document.removeEventListener('keydown', onKey);
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^\d$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('back');
    else if (e.key === 'Enter' && !e.target.closest('button')) press('go');
  };
  document.addEventListener('keydown', onKey);

  return { clear() { val = ''; paint(); } };
}

// Number pad wired to a right/wrong check.
export function answerPad(host, api, answer, digits = 3) {
  return numpad(host, {
    digits,
    onSubmit(value) {
      const ok = value === answer;
      api.submit(ok);
      return ok;
    },
  });
}

export function confetti() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#FFC933', '#16B3A1', '#FF6F59', '#6A49EE', '#5BB0FF', '#FF9DBE'];
  for (let i = 0; i < 52; i++) {
    const piece = document.createElement('i');
    piece.className = 'confetti';
    piece.style.left = Math.random() * 100 + 'vw';
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = Math.random() * 0.5 + 's';
    piece.style.animationDuration = 1.5 + Math.random() * 1.2 + 's';
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 3600);
  }
}
