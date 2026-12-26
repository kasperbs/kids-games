// The menu, the levels and the lists, and everything the games share: starting
// and leaving a game, praise, and the ending.

import { levels as ages, praise } from './data.js';
import { SIZE, girl, meadow } from './art.js';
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

const NEXT_AFTER = 5000; // how long the ending waits before it goes on by itself, in milliseconds

const byId = (id) => document.getElementById(id);
const svg = byId('scene');
const [menu, levels, choices, ending] = ['menu', 'levels', 'choices', 'ending'].map(byId);
const [homeButton, backButton, againButton, listButton, nextButton] = ['home', 'back', 'again', 'list', 'next'].map(byId);

svg.setAttribute('viewBox', `0 0 ${SIZE[0]} ${SIZE[1]}`);
menu.innerHTML = games.map((game, i) =>
  `<button class="tile" data-game="${i}" aria-label="${game.name}">${game.tile()}</button>`).join('');

// How hard the game should be is picked by age: a small or a bigger girl.
levels.innerHTML = ages.map(({ name }, level) =>
  `<button class="level" data-level="${level}" aria-label="${name}"><svg viewBox="0 0 300 300" aria-hidden="true">` +
  `<ellipse cx="150" cy="268" rx="78" ry="11" fill="#e6d3ad"/><g transform="translate(150 268)">${girl[level]()}</g></svg></button>`).join('');

// How the pictures in a list are laid out: columns and rows for up to so many.
const LAYOUTS = [[3, 3, 1], [4, 2, 2], [6, 3, 2], [8, 4, 2], [12, 4, 3]];

let game = null;    // the game that was picked in the menu
let level = 0;      // the level that was picked for it
let run = null;     // the short game being played now
let lastPraise = -1;
const finished = new Set(); // what has been played to the end since the page was opened

const keyOf = (index) => `${games.indexOf(game)}/${level}/${index}`;

function leave() {
  if (!run) return;
  run.alive = false;
  run.timers.forEach(clearTimeout);
  run.listeners.forEach(([type, handler]) => svg.removeEventListener(type, handler));
  run = null;
  sound.hush();
}

// The child goes from the menu to the levels, to the list, to a short game.
// Only one of them is shown at a time; `screen` is null during a game.
function show(screen) {
  leave();
  for (const one of [menu, levels, choices]) one.hidden = one !== screen;
  if (screen) svg.innerHTML = meadow();
  ending.hidden = true;
  homeButton.hidden = screen === menu;
  backButton.hidden = screen === menu || screen === levels; // there, back and home are the same
}

// Everything in the list can be picked from the start. What has been finished has a tick.
function showList() {
  const list = game.choices[level];
  const [, columns, rows] = LAYOUTS.find(([most]) => list.length <= most);
  choices.style.setProperty('--columns', columns);
  choices.style.setProperty('--rows', rows);
  choices.innerHTML = list.map((choice, i) =>
    `<button class="pick" data-index="${i}" aria-label="${choice.name}">${game.picture(choice)}` +
    `${finished.has(keyOf(i)) ? '<svg class="tick" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><path d="M29 52 L44 68 L72 35"/></svg>' : ''}</button>`).join('');
  show(choices);
}

// After a game: the same again, the list, or the next in the list. The next
// one starts by itself when nothing is picked; after the last comes the list.
function showEnding() {
  const isLast = run.index === game.choices[level].length - 1;
  const itself = isLast ? listButton : nextButton;
  nextButton.hidden = isLast;
  for (const button of [againButton, listButton, nextButton]) button.classList.toggle('itself', button === itself);
  ending.style.setProperty('--wait', `${NEXT_AFTER}ms`);
  ending.hidden = false;
  run.timers.add(setTimeout(() => itself.click(), NEXT_AFTER));
}

async function open(index) {
  show(null);
  const mine = { index, alive: true, timers: new Set(), listeners: [] };
  run = mine;

  // Once the game has been left, nothing it was waiting for ever continues.
  const whilePlaying = (promise) => promise.then((value) => (mine.alive ? value : new Promise(() => {})));

  // What a game gets to work with.
  const session = {
    svg,
    choice: game.choices[level][index], // what was picked in the list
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
    // The end of a game: the animals cheer, then the child picks what comes next.
    async finale(endClip) {
      finished.add(keyOf(index));
      effects.lineUp(svg);
      effects.confetti(svg);
      sound.fanfare();
      await session.sleep(700);
      await session.say(endClip);
      showEnding();
    },
  };

  const playing = game;
  await sound.loaded;
  if (mine.alive) playing.play(session);
}

menu.addEventListener('click', (event) => {
  const tile = event.target.closest('.tile');
  if (!tile) return;
  sound.wake(); // must happen inside the tap, or the browser keeps the sound off
  game = games[tile.dataset.game];
  show(levels);
});
levels.addEventListener('click', (event) => {
  const button = event.target.closest('.level');
  if (!button) return;
  level = Number(button.dataset.level);
  showList();
});
choices.addEventListener('click', (event) => {
  const button = event.target.closest('.pick');
  if (button) open(Number(button.dataset.index));
});
againButton.addEventListener('click', () => open(run.index));
nextButton.addEventListener('click', () => open(run.index + 1));
listButton.addEventListener('click', showList);
homeButton.addEventListener('click', () => show(menu));
backButton.addEventListener('click', () => { if (run) showList(); else show(levels); });

// Sound can be paused by the phone (a call, the lock screen). Any touch brings it back.
document.addEventListener('pointerup', sound.wake, true);
for (const type of ['contextmenu', 'gesturestart', 'dblclick']) {
  document.addEventListener(type, (event) => event.preventDefault());
}

show(menu);
