// Bigger or Smaller: compare numbers with <, = and >. (Grade 2 standard 2.NBT.A.4)
// Levels 1 and 2 show blocks beside each numeral. Level 3 is numerals only.
import { rnd } from '../util.js';
import { blocksHTML } from '../ui.js';

const WORDS = { '<': 'less than', '=': 'equal to', '>': 'greater than' };

export default {
  id: 'compare',
  title: 'Bigger or Smaller',
  theme: 'grape',
  levels: 3,
  blurb: 'Which number is bigger? Pick the sign that fits.',
  art: () => '<div class="art-text">47 &gt; 38</div>',

  make(level) {
    const same = Math.random() < 0.12;
    let a, b;
    if (level === 1) {
      a = rnd(0, 20);
      b = same ? a : rnd(0, 20);
    } else if (level === 2) {
      a = rnd(20, 99);
      b = same ? a : Math.random() < 0.7 ? rnd(20, 99) : Math.floor(a / 10) * 10 + rnd(0, 9);
    } else {
      a = rnd(100, 999);
      b = same ? a : Math.random() < 0.5 ? Math.floor(a / 100) * 100 + rnd(0, 99) : rnd(100, 999);
    }
    const sign = a < b ? '<' : a > b ? '>' : '=';
    return {
      a, b, sign, level,
      prompt: 'Which sign goes in the middle?',
      explain: `${a} is ${WORDS[sign]} ${b}, so we write ${a} ${sign} ${b}.`,
      hint: level === 3
        ? 'Compare the hundreds first. If they match, compare the tens. Then the ones.'
        : 'Compare the tens first. If they match, compare the ones.',
    };
  },

  render(area, q, api) {
    const side = (n) => `<div class="cmp-side"><div class="cmp-num">${n}</div>${q.level < 3 ? blocksHTML(n) : ''}</div>`;
    area.innerHTML = `
      <div class="cmp">
        ${side(q.a)}
        <div class="cmp-sign empty" aria-live="polite">?</div>
        ${side(q.b)}
      </div>
      <div class="choices" role="group" aria-label="Pick a sign">
        ${Object.entries(WORDS).map(([s, w]) => `<button type="button" class="btn ${s === '<' ? 'teal' : s === '>' ? 'coral' : 'yellow'}" data-sign="${s}"><span>${s}</span><small>${w}</small></button>`).join('')}
      </div>
      <p class="tip">The alligator's mouth opens toward the bigger number. 🐊</p>`;
    const signEl = area.querySelector('.cmp-sign');
    area.querySelector('.choices').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-sign]');
      if (!b) return;
      const ok = b.dataset.sign === q.sign;
      if (ok) {
        signEl.textContent = q.sign;
        signEl.classList.remove('empty');
        b.classList.add('picked');
      }
      api.submit(ok);
    });
  },
};
