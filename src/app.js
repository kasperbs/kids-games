// The menu, and everything the games share: starting and leaving a game,
// praise, and the ending.

import { praise } from './data.js';
import { SIZE, meadow, star } from './art.js';
import * as sound from './sound.js';
import * as effects from './effects.js';
import gemmeleg from './games/gemmeleg.js';
import vendespil from './games/vendespil.js';
import skyggespil from './games/skyggespil.js';
import puslespil from './games/puslespil.js';
import givmad from './games/givmad.js';
import vaskeleg from './games/vaskeleg.js';
import paaklaedning from './games/paaklaedning.js';
import livret from './games/livret.js';
import rydop from './games/rydop.js';
import farvelaeg from './games/farvelaeg.js';
import cykeltur from './games/cykeltur.js';

const games = [gemmeleg, vendespil, skyggespil, puslespil, givmad, vaskeleg, paaklaedning, livret, rydop, farvelaeg, cykeltur];

const svg = document.getElementById('scene');
const menu = document.getElementById('menu');
const levels = document.getElementById('levels');
const homeButton = document.getElementById('home');
const againButton = document.getElementById('again');

svg.setAttribute('viewBox', `0 0 ${SIZE[0]} ${SIZE[1]}`);
menu.innerHTML = games.map((game, i) =>
  `<button class="tile" data-game="${i}" aria-label="${game.name}">${game.tile()}</button>`).join('');

// One, two and three stars: the easy, the middle and the hard level.
const stars = (count) => Array.from({ length: count }, (_, i) =>
  `<path d="${star}" transform="translate(${50 + (i - (count - 1) / 2) * 30} ${count === 3 && i === 1 ? 40 : 52}) scale(${count === 1 ? 2 : 1.1})"/>`).join('');
const starButtons = [1, 2, 3].map((count, level) =>
  `<button class="level" data-level="${level}" aria-label="${count} stjerne${count > 1 ? 'r' : ''}"><svg viewBox="0 0 100 100" aria-hidden="true">${stars(count)}</svg></button>`).join('');

// The pictures of a game that has its own, each with its number of stars.
const pictureButtons = (choices) => choices.map(({ name, stars: count, picture }, i) =>
  `<button class="choice-picture" data-level="${i}" aria-label="${name}">${picture()}<svg class="badge" viewBox="0 0 ${count * 34 + 8} 42" aria-hidden="true">` +
  `${Array.from({ length: count }, (_, n) => `<path d="${star}" transform="translate(${21 + n * 34} 22)"/>`).join('')}</svg></button>`).join('');

let chosen = null;  // the game whose level is being picked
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
  levels.hidden = true;
  homeButton.hidden = true;
}

// After a game is picked, the stars ask how hard it should be. A game with
// `choices` shows its pictures instead.
function showLevels(game) {
  leave();
  svg.innerHTML = meadow();
  chosen = game;
  levels.classList.toggle('pictures', !!game.choices);
  levels.innerHTML = game.choices ? pictureButtons(game.choices) : starButtons;
  menu.hidden = true;
  levels.hidden = false;
  homeButton.hidden = false;
}

async function open(game, level) {
  leave();
  menu.hidden = true;
  levels.hidden = true;
  homeButton.hidden = false;
  const mine = { game, level, alive: true, timers: new Set(), listeners: [] };
  run = mine;

  // Once the game has been left, nothing it was waiting for ever continues.
  const whilePlaying = (promise) => promise.then((value) => (mine.alive ? value : new Promise(() => {})));

  // What a game gets to work with.
  const session = {
    svg,
    level, // 0, 1 or 2: which of the game's levels to play, or the number of the picture that was chosen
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
    // Calls step(seconds since the last time) for every picture the screen
    // shows, until the function it returns is called or the game is left.
    frame(step) {
      let last;
      let going = true;
      const next = (now) => {
        if (!going || !mine.alive) return;
        // After a long break, such as a locked phone, it carries on where it was.
        if (last !== undefined) step(Math.min((now - last) / 1000, 0.25));
        last = now;
        requestAnimationFrame(next);
      };
      requestAnimationFrame(next);
      return () => { going = false; };
    },
    // The id of a praise clip, never the same one twice in a row.
    praise() {
      let pick;
      do { pick = Math.floor(Math.random() * praise.length); } while (pick === lastPraise);
      lastPraise = pick;
      return `ros-${pick}`;
    },
    sparkle: (x, y, size) => effects.sparkle(svg, x, y, size),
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
  showLevels(games[tile.dataset.game]);
});
levels.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button) open(chosen, Number(button.dataset.level));
});
againButton.addEventListener('click', () => { if (run.game.choices) showLevels(run.game); else open(run.game, run.level); });
homeButton.addEventListener('click', showMenu);

// Sound can be paused by the phone (a call, the lock screen). Any touch brings it back.
document.addEventListener('pointerup', sound.wake, true);
for (const type of ['contextmenu', 'gesturestart', 'dblclick']) {
  document.addEventListener(type, (event) => event.preventDefault());
}

showMenu();
