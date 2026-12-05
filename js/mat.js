// The place-value mat: tap + and - under Hundreds, Tens and Ones.
// When ten ones are added they trade up for one ten (and so on), so children see why
// our number system works the way it does.
import { words } from './util.js';
import { play } from './sound.js';

const PLACES = [
  { key: 'hundreds', label: 'Hundreds', one: 'hundred', step: 100 },
  { key: 'tens', label: 'Tens', one: 'ten', step: 10 },
  { key: 'ones', label: 'Ones', one: 'one', step: 1 },
];

const digitOf = (value, step) => Math.floor(value / step) % 10;

function blocksFor(key, d) {
  if (key === 'ones') return d ? `<span class="ones-grid">${'<i class="b-one"></i>'.repeat(d)}</span>` : '';
  if (key === 'tens') return '<i class="b-ten"></i>'.repeat(d);
  return '<i class="b-hundred"></i>'.repeat(d);
}

function tradeNote(old, delta) {
  if (delta === 1 && old % 10 === 9) {
    return old % 100 >= 90
      ? '10 ones make 1 ten, and 10 tens make 1 hundred. We trade up!'
      : '10 ones make 1 ten. We trade them up!';
  }
  if (delta === 10 && digitOf(old, 10) === 9) return '10 tens make 1 hundred. We trade them up!';
  if (delta === -1 && old % 10 === 0) return 'No ones left, so we break 1 ten into 10 ones.';
  if (delta === -10 && digitOf(old, 10) === 0) return 'No tens left, so we break 1 hundred into 10 tens.';
  return '';
}

export function createMat(root, { places = 2, start = 0, onChange } = {}) {
  const max = 10 ** places - 1;
  const shown = PLACES.slice(3 - places);
  let n = Math.min(start, max);

  root.innerHTML = `
    <div class="mat">
      <div class="mat-total">
        <output class="mat-num" aria-live="polite">0</output>
        <span class="mat-words">zero</span>
      </div>
      <div class="mat-places" style="--cols:${places}">
        ${shown.map((p) => `
          <div class="place ${p.key}" data-step="${p.step}">
            <h3>${p.label}</h3>
            <div class="place-blocks" aria-hidden="true"></div>
            <div class="place-ctl">
              <button type="button" data-d="${-p.step}" aria-label="Take away 1 ${p.one}">−</button>
              <span class="digit" aria-hidden="true">0</span>
              <button type="button" data-d="${p.step}" aria-label="Add 1 ${p.one}">+</button>
            </div>
          </div>`).join('')}
      </div>
      <p class="mat-note" role="status">Tap + or − to change the number.</p>
    </div>`;

  const numEl = root.querySelector('.mat-num');
  const wordsEl = root.querySelector('.mat-words');
  const noteEl = root.querySelector('.mat-note');
  const cols = [...root.querySelectorAll('.place')].map((el) => ({
    el,
    key: shown.find((p) => String(p.step) === el.dataset.step).key,
    step: Number(el.dataset.step),
    blocks: el.querySelector('.place-blocks'),
    digit: el.querySelector('.digit'),
    minus: el.querySelector('button[data-d^="-"]'),
    plus: el.querySelector('button:not([data-d^="-"])'),
  }));

  function paint(prev) {
    numEl.textContent = n;
    wordsEl.textContent = words(n);
    for (const c of cols) {
      const d = digitOf(n, c.step);
      c.digit.textContent = d;
      c.blocks.innerHTML = blocksFor(c.key, d);
      c.minus.disabled = n - c.step < 0;
      c.plus.disabled = n + c.step > max;
      if (prev !== null && digitOf(prev, c.step) !== d) {
        c.blocks.classList.remove('changed');
        void c.blocks.offsetWidth; // restart the animation
        c.blocks.classList.add('changed');
      }
    }
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-d]');
    if (!b || b.disabled) return;
    const delta = Number(b.dataset.d);
    const old = n;
    const next = Math.min(max, Math.max(0, old + delta));
    if (next === old) return;
    n = next;
    const note = tradeNote(old, delta);
    noteEl.textContent = note;
    play(note ? 'trade' : 'tap');
    paint(old);
    if (onChange) onChange(n);
  });

  paint(null);
  return {
    get value() { return n; },
  };
}
