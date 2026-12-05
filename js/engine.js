// The game loop shared by every activity: ask a question, give kind feedback,
// adjust the level, and finish a round after 5 stars.
//
// Design calls (ours, not claims from a study):
//  - no timers and no leaderboards
//  - a wrong answer gets a nudge, then a hint, then a worked answer; never a penalty
//  - the child decides when to move on
//  - level goes up after 3 first-try answers in a row and down after a worked answer
import { getProg, saveProg } from './store.js';
import { play } from './sound.js';
import { speak, canSpeak, getAutoRead } from './speech.js';
import { confetti } from './ui.js';
import { pick, esc } from './util.js';

const ROUND = 5;

const PRAISE_FIRST = ['Yes! You got it.', 'Great thinking!', 'That is right!', 'Nice work!', 'You figured it out!'];
const PRAISE_RETRY = ['You kept going and got it!', 'Yes! Trying again paid off.', 'That is right. Good for sticking with it!'];
const TRY_AGAIN = ['Not yet. Take another look.', 'Almost. Try again.', 'Good try. Look closely and try once more.'];

export function runActivity(def, root) {
  const saved = getProg(def.id);
  const S = {
    level: Math.min(saved.level || 1, def.levels),
    total: saved.stars || 0,
    stars: 0,
    streak: 0,
    wrongs: 0,
    first: true,
    locked: false,
    q: null,
  };

  let areaEl, promptEl, feedbackEl, hintEl, actionsEl, stageEl, starEls, levelsEl, starsWrap;

  const api = {
    // Called by an activity when the child gives an answer.
    // opts.assisted: right answer, but it took many extra tries (does not count as first try).
    submit(ok, opts = {}) {
      if (S.locked) return;
      if (ok) onCorrect(opts);
      else onWrong();
    },
  };

  function start() {
    root.innerHTML = `
      <section class="play th-${def.theme}" aria-labelledby="gameTitle">
        <div class="play-head">
          <a class="btn ghost small" href="#/">All games</a>
          <h1 id="gameTitle">${esc(def.title)}</h1>
          <div class="meta">
            <div class="stars" role="img" aria-label="0 of ${ROUND} stars">${'<span class="star"></span>'.repeat(ROUND)}</div>
            <div class="levels" role="img"></div>
          </div>
        </div>
        <div class="stage">
          <div class="prompt-row">
            <p class="prompt" tabindex="-1"></p>
            ${canSpeak ? '<button class="iconbtn speak" type="button" aria-label="Read the question out loud" title="Read it to me">🔊</button>' : ''}
          </div>
          <div class="area"></div>
          <p class="feedback" role="status"></p>
          <div class="hintbox" hidden></div>
          <div class="actions"></div>
        </div>
      </section>`;
    stageEl = root.querySelector('.stage');
    areaEl = root.querySelector('.area');
    promptEl = root.querySelector('.prompt');
    feedbackEl = root.querySelector('.feedback');
    hintEl = root.querySelector('.hintbox');
    actionsEl = root.querySelector('.actions');
    starsWrap = root.querySelector('.stars');
    starEls = [...root.querySelectorAll('.star')];
    levelsEl = root.querySelector('.levels');
    const speakBtn = root.querySelector('.speak');
    if (speakBtn) speakBtn.addEventListener('click', () => S.q && speak(S.q.prompt));
    ask();
  }

  function paintMeta() {
    starEls.forEach((el, i) => el.classList.toggle('on', i < S.stars));
    starsWrap.setAttribute('aria-label', `${S.stars} of ${ROUND} stars`);
    levelsEl.innerHTML = Array.from({ length: def.levels }, (_, i) => `<span class="lv ${i < S.level ? 'on' : ''}"></span>`).join('');
    levelsEl.setAttribute('aria-label', `Level ${S.level} of ${def.levels}`);
  }

  function ask() {
    S.locked = false;
    S.wrongs = 0;
    S.first = true;
    S.q = def.make(S.level);
    areaEl.classList.remove('locked');
    areaEl.innerHTML = '';
    feedbackEl.textContent = '';
    feedbackEl.className = 'feedback';
    hintEl.hidden = true;
    hintEl.innerHTML = '';
    actionsEl.innerHTML = '';
    if (S.q.promptHTML) promptEl.innerHTML = S.q.promptHTML;
    else promptEl.textContent = S.q.prompt;
    def.render(areaEl, S.q, api);
    paintMeta();
    if (getAutoRead()) speak(S.q.prompt);
  }

  function lock() {
    S.locked = true;
    areaEl.classList.add('locked');
  }

  function addNext(label, handler) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn yellow';
    btn.textContent = label;
    btn.addEventListener('click', handler);
    actionsEl.appendChild(btn);
    btn.focus({ preventScroll: false });
  }

  function onCorrect(opts) {
    lock();
    const firstTry = S.first && !opts.assisted;
    S.stars++;
    S.total++;
    S.streak = firstTry ? S.streak + 1 : 0;
    let extra = '';
    if (S.streak >= 3 && S.level < def.levels) {
      S.level++;
      S.streak = 0;
      extra = 'Level up! The next questions are a little harder.';
    }
    feedbackEl.className = 'feedback good';
    feedbackEl.textContent = [pick(firstTry ? PRAISE_FIRST : PRAISE_RETRY), S.q.explain, extra].filter(Boolean).join(' ');
    play('good');
    paintMeta();
    saveProg(def.id, { stars: S.total, level: S.level });
    if (S.stars >= ROUND) addNext('See my stars', finish);
    else addNext('Next question', () => { ask(); promptEl.focus({ preventScroll: true }); });
  }

  function onWrong() {
    S.first = false;
    S.streak = 0;
    S.wrongs++;
    feedbackEl.className = 'feedback try';
    feedbackEl.textContent = pick(TRY_AGAIN);
    play('again');
    if (S.wrongs >= 2 && S.q.hint) {
      hintEl.hidden = false;
      hintEl.innerHTML = `<strong>Hint:</strong> ${S.q.hint}`;
    }
    if (S.wrongs >= 3) {
      // Show the worked answer and let the child move on with a fresh question.
      lock();
      S.level = Math.max(1, S.level - 1);
      feedbackEl.textContent = ['Let us work it out together.', S.q.explain].filter(Boolean).join(' ');
      saveProg(def.id, { level: S.level });
      paintMeta();
      addNext('Try a new one', () => { ask(); promptEl.focus({ preventScroll: true }); });
    }
  }

  function finish() {
    const p = getProg(def.id);
    saveProg(def.id, { rounds: (p.rounds || 0) + 1, level: S.level });
    stageEl.innerHTML = `
      <div class="done">
        <div class="big" aria-hidden="true">★★★★★</div>
        <h2>Round complete!</h2>
        <p>You earned ${ROUND} stars. You are on level ${S.level} of ${def.levels}.</p>
        <div class="actions">
          <button type="button" class="btn yellow" id="again">Play again</button>
          <a class="btn ghost" href="#/">All games</a>
        </div>
      </div>`;
    confetti();
    play('cheer');
    const again = stageEl.querySelector('#again');
    again.addEventListener('click', () => {
      S.stars = 0;
      S.streak = 0;
      start();
    });
    again.focus();
  }

  start();
}
