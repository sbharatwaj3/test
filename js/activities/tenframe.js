// Ten Frame Friends: add within 20 and use "make a ten". (Grade 2 standard 2.OA.B.2)
// Concreteness fades: level 1 and 2 show dots, level 3 starts with numerals only.
import { rnd } from '../util.js';
import { tenFrameHTML, answerPad } from '../ui.js';

export default {
  id: 'tenframe',
  title: 'Ten Frame Friends',
  theme: 'coral',
  levels: 3,
  blurb: 'Fill ten frames and add numbers up to 20.',
  art: () => `<div class="art-frames">${tenFrameHTML(7, 0)}${tenFrameHTML(0, 5)}</div>`,

  make(level) {
    let a, b, type = 'sum';
    if (level === 1) {
      do { a = rnd(1, 9); b = rnd(1, 9); } while (a + b > 10 || a + b < 3);
    } else if (level === 2) {
      do { a = rnd(6, 9); b = rnd(2, 9); } while (a + b <= 10);
    } else if (Math.random() < 0.5) {
      do { a = rnd(3, 9); b = rnd(3, 9); } while (a + b < 11);
    } else {
      type = 'missing';
      do { a = rnd(4, 9); b = rnd(2, 11); } while (a + b < 11 || a + b > 20);
    }
    const total = a + b;
    const moved = 10 - a;
    const explain = type === 'sum' && a < 10 && total > 10
      ? `${a} + ${moved} = 10, and 10 + ${b - moved} = ${total}.`
      : `${a} + ${b} = ${total}.`;
    return {
      type, a, b, level, total, explain,
      answer: type === 'missing' ? b : total,
      prompt: type === 'missing'
        ? `${a} plus what number makes ${total}?`
        : level === 1 ? 'How many dots are there in all?'
          : level === 2 ? 'How many are there in all? Try Make a ten.'
            : `What is ${a} plus ${b}?`,
      hint: type === 'missing'
        ? `Start at ${a} and count up to ${total}. How many steps is that?`
        : total > 10
          ? 'Fill the first frame up to 10 by moving dots. Then add what is left.'
          : 'Count the dots in the first frame. Then count on from there.',
    };
  },

  render(area, q, api) {
    const { a, b, type, level } = q;
    const canMove = type === 'sum' && a < 10 && a + b > 10;
    let moved = false;
    let framesOn = type === 'sum' && level < 3;

    area.innerHTML = `
      <div class="eq" aria-hidden="true">${type === 'missing'
        ? `${a} + <span class="blank-box">?</span> = ${q.total}`
        : `${a} + ${b} = <span class="blank-box">?</span>`}</div>
      <div class="frames"></div>
      <div class="tools"></div>
      <div id="padHost"></div>`;
    const frames = area.querySelector('.frames');
    const tools = area.querySelector('.tools');

    function paint() {
      if (!framesOn) {
        frames.innerHTML = '';
      } else {
        const k = moved ? 10 - a : 0;
        frames.innerHTML = `
          <figure>${tenFrameHTML(a, k)}<figcaption>${moved ? '10' : a}</figcaption></figure>
          <span class="plus" aria-hidden="true">+</span>
          <figure>${tenFrameHTML(0, b - k)}<figcaption>${b - k}</figcaption></figure>`;
      }
      const buttons = [];
      if (type === 'sum' && level === 3 && !framesOn) buttons.push('<button type="button" class="btn ghost small" data-act="show">Show the frames</button>');
      if (framesOn && canMove) buttons.push(`<button type="button" class="btn teal small" data-act="move">${moved ? 'Put them back' : 'Make a ten'}</button>`);
      tools.innerHTML = buttons.join('');
    }
    tools.addEventListener('click', (e) => {
      const act = e.target.closest('button')?.dataset.act;
      if (act === 'show') framesOn = true;
      else if (act === 'move') moved = !moved;
      else return;
      paint();
    });
    paint();
    answerPad(area.querySelector('#padHost'), api, q.answer, 2);
  },
};
