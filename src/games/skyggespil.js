// Skyggespil (shadows): dark shapes of animals stand in a row, and one animal
// at a time is dragged, or sent with a tap, to its own shadow.

import { animals, shadows } from '../data.js';
import { animalArt, silhouette, room, SIZE } from '../art.js';
import { goHome, makeDragger, moveTo } from '../drag.js';
import { bop, chime } from '../sound.js';
import { shuffle, replay } from '../util.js';

const BIG = 1.2;           // how much bigger the animals are than they are drawn
const ROW_Y = 240;         // the height of the row of shadows (middle of the head)
const START = [1000, 665]; // where each new animal waits
const NEAR = 260;          // letting go this close to a shadow counts as on it
const REMIND_AFTER = 10000;

export default {
  name: 'Skyggespil',

  tile: () =>
    `<svg viewBox="0 0 420 420"><rect width="420" height="420" fill="#ffecb8"/>` +
    `<g transform="translate(268 150) scale(.74)">${silhouette('raev')}</g>` +
    `<g transform="translate(150 218) scale(.74)">${animalArt.raev()}</g></svg>`,

  play(s) {
    const { svg } = s;
    const rounds = shadows.levels[s.level];
    svg.innerHTML = room('#fff1cf', '#f3d9a4', 560) + `<g class="wall"></g><g class="floor"></g>`;
    const wall = svg.querySelector('.wall');
    const floor = svg.querySelector('.floor');

    let round = 0;
    let shades;         // the shadows: { id, el, x, y, filled }
    let queue;          // animals still to come in this round
    let mover = null;   // the animal to place now: a thing for the dragger, with its id
    let reminder;

    function startRound() {
      const picks = shuffle(animals.map((animal) => animal.id)).slice(0, rounds[round]);
      const order = shuffle(picks);
      shades = order.map((id, i) => ({
        id, x: Math.round((SIZE[0] * (i + 1)) / (order.length + 1)), y: ROW_Y, filled: false,
      }));
      wall.innerHTML = shades.map(({ id, x, y }, i) =>
        `<g class="shade" data-animal="${id}" transform="translate(${x} ${y}) scale(${BIG})">` +
        `<g class="shape dealt" style="--i:${i}">${silhouette(id)}</g></g>`).join('');
      shades.forEach((shade, i) => { shade.el = wall.children[i]; });
      queue = shuffle(picks);
      next();
    }

    async function next() {
      const id = queue.shift();
      // The see-through circle makes the animal easy to grab.
      floor.insertAdjacentHTML('beforeend',
        `<g class="mover glide" data-animal="${id}"><g transform="scale(${BIG})"><g class="animal dealt">` +
        `<circle cy="40" r="170" fill="transparent"/>${animalArt[id]()}</g></g></g>`);
      mover = { id, el: floor.lastElementChild, homeX: START[0], homeY: START[1] };
      goHome(mover);
      if (await s.say(`skygge-${id}`)) remindLater();
    }

    function remindLater() {
      s.cancel(reminder);
      reminder = s.later(() => {
        if (!mover || dragger.holding()) return;
        replay(mover.el.querySelector('.animal'), 'hint', ['dealt']);
        s.say(`skygge-${mover.id}`);
      }, REMIND_AFTER);
    }

    // The animal is let go on, or sent to, a shadow.
    async function drop(shade) {
      if (shade.filled || shade.id !== mover.id) {
        if (!shade.filled) { replay(shade.el.querySelector('.shape'), 'wobble', ['dealt']); bop(); }
        goHome(mover);
        s.say(`skygge-${mover.id}`).then((finished) => finished && remindLater());
        return;
      }

      s.cancel(reminder);
      const placed = mover;
      mover = null;
      shade.filled = true;
      moveTo(placed, shade.x, shade.y);
      await s.sleep(350);
      s.sparkle(shade.x, ROW_Y);
      chime();
      replay(placed.el.querySelector('.animal'), 'cheer', ['dealt', 'hint']);
      await s.say(s.praise());
      if (queue.length) return next();

      await s.sleep(600);
      wall.classList.add('gone');
      floor.classList.add('gone');
      await s.sleep(450);
      wall.innerHTML = floor.innerHTML = '';
      wall.classList.remove('gone');
      floor.classList.remove('gone');
      round++;
      if (round === rounds.length) return s.finale('skyg-slut');
      await s.say('skyg-flere');
      startRound();
    }

    const dragger = makeDragger(s, {
      pick: (element) => mover && element.closest('.mover') === mover.el && mover,
      targets: () => shades.filter((shade) => !shade.filled),
      reach: () => NEAR,
      drop: (_, shade) => drop(shade),
      elsewhere(element) {
        const el = mover && element.closest('.shade');
        if (el) drop(shades.find((shade) => shade.el === el));
      },
      lifted: () => s.cancel(reminder),
      missed: remindLater,
    });

    (async () => {
      await s.sleep(300);
      await s.say('skyg-intro');
      startRound();
    })();
  },
};
