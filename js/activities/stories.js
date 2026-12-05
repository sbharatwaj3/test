// Story Problems: one- and two-step word problems within 100. (Grade 2 standard 2.OA.A.1)
// Names are repeated instead of using pronouns, so the stories work for every child.
import { rnd, pick, shuffle, esc } from '../util.js';
import { answerPad } from '../ui.js';

const NAMES = ['Mia', 'Sam', 'Noah', 'Ava', 'Leo', 'Zoe', 'Kai', 'Ben', 'Ivy', 'Max'];
const THINGS = [
  ['apples', '🍎'], ['stickers', '⭐'], ['marbles', '🔵'], ['books', '📘'],
  ['shells', '🐚'], ['crayons', '🖍️'], ['cookies', '🍪'], ['balloons', '🎈'],
];

function numbersFor(type, level) {
  let a, b, c;
  if (level === 1) {
    if (type === 'addto' || type === 'together') { a = rnd(3, 12); b = rnd(2, 20 - a > 9 ? 9 : 20 - a); }
    else { a = rnd(8, 18); b = rnd(2, Math.min(9, a - 1)); }
  } else if (level === 2) {
    if (type === 'addto' || type === 'together') {
      do { a = rnd(11, 70); b = rnd(11, Math.min(89, 99 - a)); } while (a % 10 + b % 10 >= 10);
    } else {
      do { a = rnd(31, 99); b = rnd(11, a - 10); } while (a % 10 < b % 10);
    }
  } else if (type === 'addto' || type === 'together') {
    a = rnd(15, 75); b = rnd(15, 99 - a);
  } else if (type === 'two') {
    a = rnd(10, 40); b = rnd(5, 30); c = rnd(3, Math.min(a + b - 1, 40));
  } else if (type === 'missing') {
    a = rnd(20, 70); c = rnd(a + 8, Math.min(99, a + 40));
  } else {
    a = rnd(30, 99); b = rnd(12, a - 5);
  }
  return { a, b, c };
}

// Rows of emoji in groups of five, so children can count them.
function row(count, emoji, cls = '') {
  let out = '';
  for (let i = 0; i < count; i += 5) {
    out += `<span class="group ${cls}">${emoji.repeat(Math.min(5, count - i))}</span>`;
  }
  return `<div class="row">${out}</div>`;
}

export default {
  id: 'stories',
  title: 'Story Problems',
  theme: 'pink',
  levels: 3,
  blurb: 'Read a short story and work out the answer. Questions can be read aloud.',
  art: () => '<div class="art-emoji">🍎🍎🍎 + 🍎🍎 = ?</div>',

  make(level) {
    const types = level < 3 ? ['addto', 'takefrom', 'together', 'difference'] : ['two', 'missing', 'difference', 'together'];
    const type = pick(types);
    const [N, M] = shuffle(NAMES);
    const [things, emoji] = pick(THINGS);
    const { a, b, c } = numbersFor(type, level);

    let text, answer, sentence, explain, hint;
    switch (type) {
      case 'addto':
        text = `${N} has ${a} ${things}. ${N} gets ${b} more. How many ${things} does ${N} have now?`;
        answer = a + b; sentence = `${a} + ${b}`; explain = `${a} + ${b} = ${answer}.`; hint = `Think of a number sentence like ${a} + ${b} = ?`;
        break;
      case 'takefrom':
        text = `${N} has ${a} ${things}. ${N} gives ${b} to a friend. How many ${things} does ${N} have left?`;
        answer = a - b; sentence = `${a} − ${b}`; explain = `${a} − ${b} = ${answer}.`; hint = `Think of a number sentence like ${a} − ${b} = ?`;
        break;
      case 'together':
        text = `${N} has ${a} ${things}. ${M} has ${b} ${things}. How many ${things} do they have in all?`;
        answer = a + b; sentence = `${a} + ${b}`; explain = `${a} + ${b} = ${answer}.`; hint = `Put the two groups together: ${a} + ${b} = ?`;
        break;
      case 'difference':
        text = `${N} has ${a} ${things}. ${M} has ${b} ${things}. How many more ${things} does ${N} have than ${M}?`;
        answer = a - b; sentence = `${a} − ${b}`; explain = `${a} − ${b} = ${answer}.`; hint = `To find how many more, subtract: ${a} − ${b} = ?`;
        break;
      case 'two':
        text = `${N} has ${a} ${things}. ${N} gets ${b} more, then gives ${c} away. How many ${things} does ${N} have now?`;
        answer = a + b - c; sentence = `${a} + ${b} − ${c}`; explain = `${a} + ${b} = ${a + b}, then ${a + b} − ${c} = ${answer}.`; hint = `Do it in two steps. First ${a} + ${b}. Then take away ${c}.`;
        break;
      default: // missing
        text = `${N} has ${a} ${things}. ${N} wants ${c}. How many more ${things} does ${N} need?`;
        answer = c - a; sentence = `${a} + ? = ${c}`; explain = `${a} + ${answer} = ${c}, so ${c} − ${a} = ${answer}.`; hint = `Think of it as ${a} + ? = ${c}.`;
    }
    const promptHTML = esc(text).replace(/\b\d+\b/g, '<b>$&</b>');
    return { type, a, b, c, emoji, level, prompt: text, promptHTML, answer, sentence, explain, hint };
  },

  render(area, q, api) {
    let visual = '';
    if (q.level === 1) {
      if (q.type === 'addto') visual = row(q.a, q.emoji) + row(q.b, q.emoji, 'new');
      else if (q.type === 'takefrom') visual = row(q.a - q.b, q.emoji) + row(q.b, q.emoji, 'gone');
      else if (q.type === 'together') visual = row(q.a, q.emoji) + row(q.b, q.emoji, 'new');
      else visual = row(q.a, q.emoji) + row(q.b, q.emoji, 'new');
    }
    area.innerHTML = `
      ${visual ? `<div class="things" aria-hidden="true">${visual}</div>` : '<p class="tip">Tip: draw a quick picture, or think in tens and ones.</p>'}
      <div id="padHost"></div>`;
    answerPad(area.querySelector('#padHost'), api, q.answer, 3);
  },
};
