import { games } from './registry.js';
import { runActivity } from './engine.js';
import { createMat } from './mat.js';
import { getProg, totalStars } from './store.js';
import { isMuted, setMuted, play } from './sound.js';
import { canSpeak, getAutoRead, setAutoRead, stopSpeaking } from './speech.js';
import { grownupsHTML } from './grownups.js';

const app = document.getElementById('app');
const BASE_TITLE = 'Block Workshop: math games for second graders';

function tileHTML(g) {
  const p = getProg(g.id);
  return `
    <a class="tile th-${g.theme}" href="#/${g.id}">
      <div class="tile-art" aria-hidden="true">${g.art()}</div>
      <div class="tile-body">
        <h3>${g.title}</h3>
        <p>${g.blurb}</p>
        <p class="tile-meta"><span>★ ${p.stars}</span><span>Level ${p.level} of ${g.levels}</span></p>
      </div>
    </a>`;
}

function renderHome() {
  document.title = BASE_TITLE;
  app.innerHTML = `
    <section class="hero" aria-label="Welcome">
      <div class="hero-copy">
        <h1>Build numbers out of blocks.</h1>
        <p class="lede">Tap the + under Ones. Keep going and watch what happens when you reach ten.</p>
        <button type="button" class="btn yellow" id="seeGames">See the games</button>
      </div>
      <div id="heroMat"></div>
    </section>
    <section class="games" id="games" aria-labelledby="gamesHeading">
      <h2 id="gamesHeading">Pick a game</h2>
      <p class="sub">Each game has 3 levels. Answer 5 questions to fill your stars.</p>
      <div class="tiles">${games.map(tileHTML).join('')}</div>
    </section>`;
  createMat(app.querySelector('#heroMat'), { places: 2 });
  app.querySelector('#seeGames').addEventListener('click', () => {
    document.getElementById('games').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function route() {
  stopSpeaking();
  const key = location.hash.replace(/^#\/?/, '');
  const game = games.find((g) => g.id === key);
  if (game) {
    document.title = `${game.title} · Block Workshop`;
    runActivity(game, app);
  } else if (key === 'grownups') {
    document.title = 'For grown-ups · Block Workshop';
    app.innerHTML = grownupsHTML();
  } else {
    renderHome();
  }
  refreshStars();
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}

function refreshStars() {
  document.getElementById('starTotal').textContent = `★ ${totalStars()}`;
}

// Header controls
const soundBtn = document.getElementById('soundBtn');
soundBtn.setAttribute('aria-pressed', String(!isMuted()));
soundBtn.addEventListener('click', () => {
  setMuted(!isMuted());
  soundBtn.setAttribute('aria-pressed', String(!isMuted()));
  play('tap');
});

const readBtn = document.getElementById('readBtn');
if (!canSpeak) {
  readBtn.hidden = true;
} else {
  readBtn.setAttribute('aria-pressed', String(getAutoRead()));
  readBtn.addEventListener('click', () => {
    setAutoRead(!getAutoRead());
    readBtn.setAttribute('aria-pressed', String(getAutoRead()));
    if (!getAutoRead()) stopSpeaking();
  });
}

// The skip link must not trigger the hash router.
document.getElementById('skipLink').addEventListener('click', (e) => {
  e.preventDefault();
  app.focus();
});

window.addEventListener('bw:progress', refreshStars);
window.addEventListener('hashchange', route);
route();
