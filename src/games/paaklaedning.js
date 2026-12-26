// Påklædning (dressing): the window shows the weather, and the child dresses
// an animal for it with clothes from a shelf.

import { animals, dressing } from '../data.js';
import { animalArt, clothesArt, fit, plank, windowRoom, worn, SIZE, SLOTS } from '../art.js';
import { goHome, makeDragger, moveTo } from '../drag.js';
import { makePrompter } from '../prompter.js';
import { bop, chime, tick } from '../sound.js';
import { shuffle, replay } from '../util.js';

const BIG = 2;                   // how much bigger the animal and its clothes are than they are drawn
const AT = [575, 440];           // where the animal stands (middle of the head)
const NEAR = 250;                // letting go this close to the animal counts as putting it on
const SHELF = [1130, 830];       // where the planks start, and how long they are
const COLUMNS = 3;
const PLANKS = [[520], [390, 740], [275, 570, 865]]; // the heights of one, two or three planks

export default {
  name: 'Påklædning',

  tile() {
    const outfit = SLOTS.flatMap((slot) => dressing.clothes.filter((piece) => piece.weather === 'sne' && piece.slot === slot));
    return `<svg viewBox="0 0 420 420"><rect width="420" height="420" fill="#b9d3e8"/><ellipse cx="210" cy="420" rx="300" ry="80" fill="#fff"/>` +
      [[60, 70], [350, 60], [90, 210], [330, 190], [40, 320], [380, 310], [200, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#fff"/>`).join('') +
      `<g transform="translate(210 185) scale(1.12)">${animalArt.hund()}${outfit.map((piece) => worn('hund', piece)).join('')}</g></svg>`;
  },

  play(s) {
    const { svg } = s;
    const rounds = dressing.levels[s.level];

    let round = 0;
    let animal;         // the id of the animal to dress
    let weather;        // the id of the weather in this round
    let things = [];    // the clothes: things for the dragger, with their `piece`, and `on` once worn

    const find = (selector) => svg.querySelector(selector);
    const missing = () => things.filter((thing) => thing.piece.weather === weather && !thing.on);

    const prompter = makePrompter(s, {
      clip: () => `vejr-${weather}`,
      nudge() {
        const [thing] = missing();
        if (thing) replay(thing.el.querySelector('.animal'), 'hint', ['dealt']);
      },
    });

    function startRound() {
      const others = shuffle(dressing.clothes.filter((piece) => piece.weather !== weather)).slice(0, rounds[round]);
      const pieces = shuffle([...dressing.clothes.filter((piece) => piece.weather === weather), ...others]);
      const planks = PLANKS[Math.ceil(pieces.length / COLUMNS) - 1];
      svg.innerHTML = `<g class="field" data-weather="${weather}">${windowRoom(weather)}` +
        `<g class="shelf">${planks.map((y) => plank(SHELF[0], y, SHELF[1])).join('')}</g>` +
        `<g class="guest"><g transform="translate(${AT[0]} ${AT[1]}) scale(${BIG})"><g class="animal dealt">${animalArt[animal]()}` +
        `${SLOTS.map((slot) => `<g data-slot="${slot}"></g>`).join('')}</g></g></g>` +
        `<g class="shelf clothes">${pieces.map(({ id }, i) =>
          `<g class="mover glide" data-piece="${id}"><g class="animal dealt" style="--i:${i}">` +
          `<rect class="pad"/><g class="size" style="transform:scale(${BIG})">${clothesArt[id]()}</g></g></g>`).join('')}</g></g>`;

      const cell = SHELF[1] / COLUMNS;
      things = pieces.map((piece, i) => {
        const el = find('.clothes').children[i];
        // Each piece stands on its plank, in the middle of its part of the shelf.
        const box = el.querySelector('.size').getBBox();
        const [midX, midY, foot] = [box.x + box.width / 2, box.y + box.height / 2, box.y + box.height].map((n) => n * BIG);
        const thing = {
          el, piece, on: false,
          homeX: SHELF[0] + ((i % COLUMNS) + 0.5) * cell - midX,
          homeY: planks[Math.floor(i / COLUMNS)] - foot,
        };
        // An unseen sheet around the piece makes it easy to grab.
        const pad = el.querySelector('.pad');
        const [w, h] = [Math.max(box.width * BIG, 230), Math.max(box.height * BIG, 190)];
        for (const [name, value] of Object.entries({ x: midX - w / 2, y: midY - h / 2, width: w, height: h })) pad.setAttribute(name, value);
        goHome(thing);
        return thing;
      });
      prompter.ask();
    }

    async function putOn(thing) {
      const { piece } = thing;
      if (piece.weather !== weather) {
        // Not for this weather: the animal says no and the piece goes back.
        replay(find('.guest .animal'), 'wiggle', ['dealt', 'hint']);
        bop();
        goHome(thing);
        prompter.ask('hov-igen');
        return;
      }
      thing.on = true;
      const last = missing().length === 0;
      if (last) prompter.stop();
      const [x, y, size] = fit(animal, piece.slot);
      moveTo(thing, AT[0] + x * BIG, AT[1] + y * BIG);
      thing.el.querySelector('.size').style.transform = `scale(${BIG * size})`;
      const said = s.say(`paa-${piece.id}`);
      await s.sleep(370);
      // From here on it belongs to the animal and moves with it.
      thing.el.remove();
      find(`[data-slot="${piece.slot}"]`).innerHTML = worn(animal, piece);
      tick();
      s.sparkle(thing.x, thing.y, 0.6);
      if (!last) return;
      await said;
      finishRound();
    }

    async function finishRound() {
      chime();
      replay(find('.guest .animal'), 'cheer', ['dealt', 'wiggle', 'hint']);
      for (const shelf of svg.querySelectorAll('.shelf')) shelf.classList.add('gone');
      await s.say('toej-klar');
      replay(find('.guest .animal'), 'waddle', ['cheer']);
      find('.guest').classList.add('leaving');
      find('.guest').style.transform = `translate(${-SIZE[0] / 2}px, 0)`;
      await s.sleep(2200);
      round++;
      if (round === rounds.length) { s.finale('toej-slut'); return; }
      find('.field').classList.add('gone');
      await s.sleep(450);
      next();
    }

    let animalDeck;
    let weatherDeck;
    function next() {
      animal = animalDeck[round];
      weather = weatherDeck[round];
      startRound();
    }

    makeDragger(s, {
      pick(element) {
        const el = missing().length > 0 && element.closest('.mover');
        return el && things.find((thing) => thing.el === el && !thing.on);
      },
      // Anywhere on the animal will do.
      targets: () => [-40, 60, 160].map((y) => ({ x: AT[0], y: AT[1] + y * BIG })),
      reach: () => NEAR,
      drop: putOn,
      tap: putOn,
    });

    (async () => {
      animalDeck = shuffle(animals.map((one) => one.id));
      weatherDeck = shuffle(dressing.weather.map((one) => one.id));
      next();
    })();
  },
};
