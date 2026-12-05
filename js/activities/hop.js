// Frog Hop: add and subtract within 100 by hopping tens and ones on a number line.
// (Grade 2 standard 2.NBT.B.5)
import { rnd } from '../util.js';
import { play } from '../sound.js';

export default {
  id: 'hop',
  title: 'Frog Hop',
  theme: 'teal',
  levels: 3,
  blurb: 'Hop the frog along the number line by tens and ones.',
  art: () => `<div class="art-line">
    ${Array.from({ length: 11 }, (_, i) => `<i style="left:${i * 10}%"></i>`).join('')}
    <span class="art-frog">🐸</span></div>`,

  make(level) {
    let max, start, target;
    if (level === 1) {
      max = 30; start = rnd(0, 12); target = start + rnd(5, 17);
    } else if (level === 2) {
      max = 100; start = rnd(5, 40); target = start + rnd(20, 55);
    } else if (Math.random() < 0.5) {
      max = 100; start = rnd(10, 45); target = start + rnd(23, 50);
    } else {
      max = 100; start = rnd(55, 95); target = start - rnd(23, 50);
    }
    target = Math.max(0, Math.min(max, target));
    if (target === start) target = start + 10;
    const d = Math.abs(target - start);
    const tens = Math.floor(d / 10);
    const ones = d % 10;
    const forward = target > start;
    const parts = [];
    if (tens) parts.push(`${tens} ${tens === 1 ? 'hop' : 'hops'} of ten`);
    if (ones) parts.push(`${ones} ${ones === 1 ? 'hop' : 'hops'} of one`);
    return {
      level, max, start, target,
      minHops: tens + ones,
      prompt: `The frog starts at ${start}. ${forward ? 'Hop forward' : 'Hop back'} to ${target}.`,
      explain: `${start} ${forward ? '+' : '−'} ${d} = ${target}. That is ${parts.join(' and ')}.`,
      hint: 'Hop by tens first to get close. Then hop by ones to land on the flag.',
    };
  },

  render(area, q, api) {
    const { max, start, target, minHops } = q;
    const bigEvery = max <= 30 ? 5 : 10;
    let ticks = '';
    let labels = '';
    for (let i = 0; i <= max; i++) {
      const left = ((i / max) * 100).toFixed(3);
      const big = i % bigEvery === 0;
      ticks += `<i class="tick${big ? ' big' : ''}" style="left:${left}%"></i>`;
      if (big) labels += `<span class="lab" style="left:${left}%">${i}</span>`;
    }
    area.innerHTML = `
      <div class="nline">
        <div class="rail"></div>${ticks}${labels}
        <span class="flag" style="left:${(target / max) * 100}%" title="Goal">🏁</span>
        <span class="pos"></span>
        <span class="frog"><span class="frog-in">🐸</span></span>
      </div>
      <div class="hops" role="group" aria-label="Hop buttons">
        <button type="button" class="btn teal" data-d="-10" aria-label="Hop back 10">−10</button>
        <button type="button" class="btn yellow" data-d="-1" aria-label="Hop back 1">−1</button>
        <button type="button" class="btn yellow" data-d="1" aria-label="Hop forward 1">+1</button>
        <button type="button" class="btn teal" data-d="10" aria-label="Hop forward 10">+10</button>
      </div>
      <div class="hop-tools">
        <button type="button" class="btn ghost small" data-act="undo">Undo</button>
        <button type="button" class="btn ghost small" data-act="reset">Start over</button>
      </div>
      <p class="trail" aria-live="polite"></p>
      <p class="note" role="status"></p>`;

    const frog = area.querySelector('.frog');
    const frogIn = area.querySelector('.frog-in');
    const posEl = area.querySelector('.pos');
    const trail = area.querySelector('.trail');
    const note = area.querySelector('.note');
    let pos = start;
    let hops = 0;
    let history = [start];

    function paint() {
      const left = (pos / max) * 100 + '%';
      frog.style.left = left;
      posEl.style.left = left;
      posEl.textContent = pos;
      trail.textContent = history.join(' → ');
    }
    function bounce() {
      frogIn.classList.remove('hopping');
      void frogIn.offsetWidth;
      frogIn.classList.add('hopping');
    }

    area.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.d) {
        const next = pos + Number(b.dataset.d);
        if (next < 0 || next > max) {
          note.textContent = 'The frog has to stay on the number line. Try a different hop.';
          return;
        }
        note.textContent = '';
        pos = next;
        hops++;
        history.push(pos);
        paint();
        bounce();
        play('tap');
        if (pos === target) api.submit(true, { assisted: hops > minHops + 1 });
      } else if (b.dataset.act === 'undo') {
        if (history.length > 1) {
          history.pop();
          pos = history[history.length - 1];
          note.textContent = '';
          paint();
        }
      } else if (b.dataset.act === 'reset') {
        history = [start];
        pos = start;
        hops = 0;
        note.textContent = '';
        paint();
      }
    });
    paint();
  },
};
