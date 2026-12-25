// The menu, and everything the games share: starting and leaving a game,
// praise, and the ending.

import { praise } from './data.js';
import { SIZE, meadow } from './art.js';
import * as sound from './sound.js';
import * as effects from './effects.js';
import gemmeleg from './games/gemmeleg.js';
import vendespil from './games/vendespil.js';
import skyggespil from './games/skyggespil.js';

const games = [gemmeleg, vendespil, skyggespil];

const svg = document.getElementById('scene');
const menu = document.getElementById('menu');
const homeButton = document.getElementById('home');
const againButton = document.getElementById('again');

svg.setAttribute('viewBox', `0 0 ${SIZE[0]} ${SIZE[1]}`);
menu.innerHTML = games.map((game, i) =>
  `<button class="tile" data-game="${i}" aria-label="${game.name}">${game.tile()}</button>`).join('');

let run = null;     // the game being played now
let lastPraise = -1;

function leave() {
  if (!run) return;
  run.alive = false;
  run.timers.forEach(clearTimeout);
  run.listeners.forEach(([type, handler]) => svg.removeEventListener(type, handler));
  run = null;
  sound.hush();
  againButton.hidden = true;
}

function showMenu() {
  leave();
  svg.innerHTML = meadow();
  menu.hidden = false;
  homeButton.hidden = true;
}

async function open(game) {
  leave();
  menu.hidden = true;
  homeButton.hidden = false;
  const mine = { game, alive: true, timers: new Set(), listeners: [] };
  run = mine;

  // Once the game has been left, nothing it was waiting for ever continues.
  const whilePlaying = (promise) => promise.then((value) => (mine.alive ? value : new Promise(() => {})));

  // What a game gets to work with.
  const session = {
    svg,
    say: (...ids) => whilePlaying(sound.say(...ids)),
    sleep: (ms) => whilePlaying(new Promise((done) => setTimeout(done, ms))),
    later(action, ms) {
      const timer = setTimeout(() => { mine.timers.delete(timer); if (mine.alive) action(); }, ms);
      mine.timers.add(timer);
      return timer;
    },
    cancel(timer) {
      clearTimeout(timer);
      mine.timers.delete(timer);
    },
    on(type, handler) {
      svg.addEventListener(type, handler);
      mine.listeners.push([type, handler]);
    },
    // The id of a praise clip, never the same one twice in a row.
    praise() {
      let pick;
      do { pick = Math.floor(Math.random() * praise.length); } while (pick === lastPraise);
      lastPraise = pick;
      return `ros-${pick}`;
    },
    sparkle: (x, y) => effects.sparkle(svg, x, y),
    // The end of a game: the animals cheer, then the play-again button appears.
    async finale(endClip) {
      effects.lineUp(svg);
      effects.confetti(svg);
      sound.fanfare();
      await session.sleep(900);
      await session.say(endClip, 'tak');
      againButton.hidden = false;
    },
  };

  await sound.loaded;
  if (mine.alive) game.play(session);
}

menu.addEventListener('click', (event) => {
  const tile = event.target.closest('.tile');
  if (!tile) return;
  sound.wake(); // must happen inside the tap, or the browser keeps the sound off
  open(games[tile.dataset.game]);
});
againButton.addEventListener('click', () => open(run.game));
homeButton.addEventListener('click', showMenu);

// Sound can be paused by the phone (a call, the lock screen). Any touch brings it back.
document.addEventListener('pointerup', sound.wake, true);
for (const type of ['contextmenu', 'gesturestart', 'dblclick']) {
  document.addEventListener(type, (event) => event.preventDefault());
}

showMenu();
