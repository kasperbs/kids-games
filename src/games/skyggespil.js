// Skyggespil (shadows): dark shapes of animals stand in a row, and one animal
// at a time is dragged, or sent with a tap, to its own shadow.

import { animals, shadows } from '../data.js';
import { animalArt, silhouette, room, SIZE } from '../art.js';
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
    svg.innerHTML = room('#fff1cf', '#f3d9a4', 560) + `<g class="wall"></g><g class="floor"></g>`;
    const wall = svg.querySelector('.wall');
    const floor = svg.querySelector('.floor');

    let deck;           // animals that have not had their turn in this game
    let round = 0;
    let shades;         // animal id -> { x, el, filled }
    let queue;          // animals still to come in this round
    let mover = null;   // the animal to place now: { id, el, x, y }
    let drag = null;    // set while a finger holds the animal
    let reminder;

    function moveTo(x, y) {
      mover.x = x;
      mover.y = y;
      mover.el.style.transform = `translate(${x}px, ${y}px) scale(${BIG})`;
    }

    function startRound() {
      const picks = deck.splice(0, shadows.rounds[round]);
      const order = shuffle(picks);
      shades = new Map();
      wall.innerHTML = order.map((id, i) => {
        const x = Math.round((SIZE[0] * (i + 1)) / (order.length + 1));
        shades.set(id, { x, filled: false });
        return `<g class="shade" data-animal="${id}" transform="translate(${x} ${ROW_Y}) scale(${BIG})">` +
          `<g class="shape dealt" style="--i:${i}">${silhouette(id)}</g></g>`;
      }).join('');
      order.forEach((id, i) => { shades.get(id).el = wall.children[i]; });
      queue = shuffle(picks);
      next();
    }

    async function next() {
      const id = queue.shift();
      // The see-through circle makes the animal easy to grab.
      floor.insertAdjacentHTML('beforeend',
        `<g class="mover glide" data-animal="${id}"><g class="animal dealt">` +
        `<circle cy="40" r="170" fill="transparent"/>${animalArt[id]()}</g></g>`);
      mover = { id, el: floor.lastElementChild };
      moveTo(...START);
      if (await s.say(`skygge-${id}`)) remindLater();
    }

    function remindLater() {
      s.cancel(reminder);
      reminder = s.later(() => {
        if (!mover || drag) return;
        replay(mover.el.querySelector('.animal'), 'hint', ['dealt']);
        s.say(`skygge-${mover.id}`);
      }, REMIND_AFTER);
    }

    // The animal is let go on, or sent to, the shadow of `shadeId`.
    async function drop(shadeId) {
      const shade = shades.get(shadeId);
      if (shade.filled || shadeId !== mover.id) {
        if (!shade.filled) { replay(shade.el.querySelector('.shape'), 'wobble', ['dealt']); bop(); }
        moveTo(...START);
        s.say(`skygge-${mover.id}`).then((finished) => finished && remindLater());
        return;
      }

      s.cancel(reminder);
      const placed = mover;
      mover = null;
      shade.filled = true;
      placed.el.style.transform = `translate(${shade.x}px, ${ROW_Y}px) scale(${BIG})`;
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
      if (round === shadows.rounds.length) return s.finale('skyg-slut');
      await s.say('skyg-flere');
      startRound();
    }

    // Where a touch is, in scene units.
    const point = (event) => {
      const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
      return [p.x, p.y];
    };

    s.on('pointerdown', (event) => {
      if (!mover || drag) return;
      if (event.target.closest('.mover') === mover.el) {
        const [x, y] = point(event);
        drag = { pointer: event.pointerId, dx: mover.x - x, dy: mover.y - y };
        mover.el.classList.remove('glide');
        s.cancel(reminder);
        return;
      }
      const shade = event.target.closest('.shade');
      if (shade) drop(shade.dataset.animal);
    });

    s.on('pointermove', (event) => {
      if (!drag || event.pointerId !== drag.pointer) return;
      const [x, y] = point(event);
      moveTo(x + drag.dx, y + drag.dy);
    });

    const letGo = (event) => {
      if (!drag || event.pointerId !== drag.pointer) return;
      drag = null;
      mover.el.classList.add('glide');
      let nearest = null;
      let distance = NEAR;
      for (const [id, shade] of shades) {
        const d = Math.hypot(shade.x - mover.x, ROW_Y - mover.y);
        if (!shade.filled && d < distance) { nearest = id; distance = d; }
      }
      if (nearest) drop(nearest); else { moveTo(...START); remindLater(); }
    };
    s.on('pointerup', letGo);
    s.on('pointercancel', letGo);

    (async () => {
      deck = shuffle(animals.map((animal) => animal.id));
      await s.sleep(300);
      await s.say('skyg-intro');
      startRound();
    })();
  },
};
