// Build It: place value with hundreds, tens and ones. (Grade 2 standard 2.NBT.A.1)
// Starts concrete (blocks you can move) and later asks children to read blocks as numerals.
import { rnd } from '../util.js';
import { blocksHTML, answerPad } from '../ui.js';
import { createMat } from '../mat.js';

function describe(n) {
  const h = Math.floor(n / 100);
  const t = Math.floor(n / 10) % 10;
  const o = n % 10;
  const parts = [];
  if (n >= 100) parts.push(`${h} ${h === 1 ? 'hundred' : 'hundreds'}`);
  parts.push(`${t} ${t === 1 ? 'ten' : 'tens'}`);
  parts.push(`${o} ${o === 1 ? 'one' : 'ones'}`);
  return parts.join(', ').replace(/, ([^,]*)$/, ' and $1');
}

export default {
  id: 'blocks',
  title: 'Build It',
  theme: 'yellow',
  levels: 3,
  blurb: 'Build numbers from hundreds, tens and ones. Then read the blocks.',
  art: () => blocksHTML(36),

  make(level) {
    let n;
    if (level === 1) n = rnd(11, 19);
    else if (level === 2) n = rnd(21, 99);
    else n = rnd(1, 9) * 100 + rnd(0, 9) * 10 + rnd(0, 9);
    const type = Math.random() < (level === 1 ? 0.6 : 0.5) ? 'build' : 'read';
    const explain = `${n} is ${describe(n)}.`;
    if (type === 'build') {
      return {
        type, n, level, explain,
        prompt: `Build the number ${n}.`,
        hint: `${n} is ${describe(n)}. Tap + on each place until it matches.`,
      };
    }
    return {
      type, n, level, explain,
      prompt: 'What number do the blocks show?',
      hint: level === 3
        ? 'Count the big flats (hundreds), then the long rods (tens), then the little cubes (ones).'
        : 'Count the long rods first. Each rod is a ten. Then count the little cubes.',
    };
  },

  render(area, q, api) {
    if (q.type === 'build') {
      area.innerHTML = '<div id="matHost"></div><div class="center"><button type="button" class="btn" id="check">Check my number</button></div>';
      const mat = createMat(area.querySelector('#matHost'), { places: q.level === 3 ? 3 : 2 });
      area.querySelector('#check').addEventListener('click', () => api.submit(mat.value === q.n));
    } else {
      area.innerHTML = `${blocksHTML(q.n)}<div id="padHost"></div>`;
      answerPad(area.querySelector('#padHost'), api, q.n, 3);
    }
  },
};
