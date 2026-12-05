// Pairs and Skips: odd or even, and skip counting by 2s, 5s, 10s and 100s.
// (Grade 2 standards 2.OA.C.3 and 2.NBT.A.2)
import { rnd, pick } from '../util.js';
import { answerPad } from '../ui.js';

const CRITTERS = ['🐞', '🐸', '🍎', '⭐', '🐠', '🍪'];

function makeOddEven(level) {
  const n = level === 1 ? rnd(1, 10) : level === 2 ? rnd(11, 20) : rnd(21, 99);
  const even = n % 2 === 0;
  return {
    kind: 'oddeven', n, level, even,
    critter: pick(CRITTERS),
    prompt: `Is ${n} odd or even?`,
    explain: even
      ? `${n} can be split into pairs with none left over, so it is even.`
      : `${n} has one left over when we make pairs, so it is odd.`,
    hint: level === 3
      ? 'Look at the ones digit. Even numbers end in 0, 2, 4, 6 or 8.'
      : 'Look at the pairs. Is anyone left alone?',
  };
}

function makeSkip(level) {
  const step = level === 1 ? pick([2, 5, 10]) : level === 2 ? pick([2, 5, 10]) : pick([5, 10, 100]);
  let start;
  if (level === 1) start = step * rnd(0, 3);
  else if (level === 2) start = rnd(1, 30);
  else start = step === 100 ? 100 * rnd(1, 4) : rnd(100, 700);
  const seq = Array.from({ length: 6 }, (_, i) => start + i * step);
  const blank = rnd(2, 5);
  return {
    kind: 'skip', seq, blank, step, level,
    answer: seq[blank],
    prompt: `Count by ${step}s. What number is missing?`,
    explain: `Counting by ${step}s: ${seq.join(', ')}.`,
    hint: `Each number is ${step} more than the number before it.`,
  };
}

export default {
  id: 'pairs',
  title: 'Pairs and Skips',
  theme: 'sky',
  levels: 3,
  blurb: 'Make pairs to find odd and even. Count by 2s, 5s, 10s and 100s.',
  art: () => '<div class="art-emoji">🐞🐞 🐞🐞 🐞<br>2, 4, 6, ?</div>',

  make(level) {
    const oddEvenChance = level === 1 ? 0.6 : 0.5;
    return Math.random() < oddEvenChance ? makeOddEven(level) : makeSkip(level);
  },

  render(area, q, api) {
    if (q.kind === 'oddeven') {
      let visual;
      if (q.level < 3) {
        const pairs = Math.floor(q.n / 2);
        visual = `<div class="pairs${q.n > 12 ? ' small' : ''}" role="img" aria-label="${q.n} pictures grouped in pairs">
          ${Array.from({ length: pairs }, () => `<span class="pair">${q.critter}${q.critter}</span>`).join('')}
          ${q.n % 2 ? `<span class="pair single">${q.critter}</span>` : ''}
        </div>`;
      } else {
        visual = `<div class="bignum">${q.n}</div>`;
      }
      area.innerHTML = `${visual}
        <div class="choices" role="group" aria-label="Odd or even">
          <button type="button" class="btn teal" data-a="odd">Odd</button>
          <button type="button" class="btn coral" data-a="even">Even</button>
        </div>`;
      area.querySelector('.choices').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-a]');
        if (!b) return;
        const ok = (b.dataset.a === 'even') === q.even;
        if (ok) b.classList.add('picked');
        api.submit(ok);
      });
    } else {
      const boxes = q.seq.map((v, i) => {
        const box = i === q.blank
          ? '<span class="box blank" aria-label="missing number">?</span>'
          : `<span class="box">${v}</span>`;
        return i < q.seq.length - 1 ? `${box}<span class="step" aria-hidden="true">+${q.step}</span>` : box;
      }).join('');
      area.innerHTML = `<div class="seq">${boxes}</div><div id="padHost"></div>`;
      answerPad(area.querySelector('#padHost'), api, q.answer, 4);
    }
  },
};
