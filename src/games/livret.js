// Hvad spiser dyrene? (what do the animals eat): every animal has one kind of
// food it likes, and the child finds it. One animal at a time, and three at
// once on the hard level.

import { animals, favourites } from '../data.js';
import { animalArt, blanket, foodArt, room, SIZE } from '../art.js';
import { goHome, makeDragger } from '../drag.js';
import { eat, refuse } from '../give.js';
import { makePrompter } from '../prompter.js';
import { chime } from '../sound.js';
import { shuffle, replay } from '../util.js';

const NEAR = 260;   // letting go this close to an animal counts as giving it the food
const MOUTH = 30;   // how far the mouth is below the middle of the head
const TUMMY = 110;

// One animal sits beside the food, three sit in a row above it.
// size: how much bigger than they are drawn. cloth: x, y, width, height.
const ONE = { size: 2, animals: [[520, 400]], cloth: [1090, 150, 800, 620], columns: 2, food: 2.1 };
const THREE = { size: 1.2, animals: [[420, 250], [1000, 250], [1580, 250]], cloth: [160, 590, 1680, 270], columns: 6, food: 1.55 };

export default {
  name: 'Hvad spiser dyrene?',

  tile: () =>
    `<svg viewBox="0 0 420 420"><rect width="420" height="420" fill="#ffe3b8"/>` +
    `<g transform="translate(155 205) scale(1.05)">${animalArt.kat()}</g>` +
    `<g transform="translate(310 150) scale(1.15)">${foodArt.fisk()}</g><g transform="translate(320 305) scale(1.1)">${foodArt.gulerod()}</g></svg>`,

  play(s) {
    const { svg } = s;
    const rounds = favourites.levels[s.level];
    svg.innerHTML = room('#ffeccb', '#a9dd8f', 470) + `<g class="field"></g>`;
    const field = svg.querySelector('.field');

    let round = 0;
    let deck;           // the animals in the order they come
    let guests = [];    // the animals in this round: { id, el, x, y, fed }
    let things = [];    // the food: things for the dragger, with `id`, and `eaten` once given away
    let latest;         // the animal that was fed last
    let place;          // ONE or THREE

    const hungry = () => guests.filter((guest) => !guest.fed);
    const likes = (guest, thing) => favourites.food.find((food) => food.id === thing.id).eater === guest.id;

    // The voice always asks about the first animal that is still hungry.
    const prompter = makePrompter(s, {
      clip: () => `sulten-${hungry()[0].id}`,
      nudge: () => replay(hungry()[0].el, 'hint', ['dealt', 'wiggle', 'cheer']),
    });

    function startRound(...first) {
      const { eaters, food: kinds } = rounds[round];
      place = eaters === 1 ? ONE : THREE;
      const ids = deck.splice(0, eaters);
      const right = favourites.food.filter((food) => ids.includes(food.eater));
      const others = shuffle(favourites.food.filter((food) => !ids.includes(food.eater))).slice(0, kinds - eaters);
      const food = shuffle([...right, ...others]);

      const [left, top, width, height] = place.cloth;
      field.innerHTML = blanket(...place.cloth) +
        ids.map((id, i) =>
          `<g class="guest" data-animal="${id}" transform="translate(${place.animals[i].join(' ')}) scale(${place.size})">` +
          `<g class="animal dealt" style="--i:${i};--blink:${i * 0.8}s">${animalArt[id]()}</g></g>`).join('') +
        food.map(({ id }, i) =>
          `<g class="mover glide" data-food="${id}"><g class="bite"><g class="animal dealt" style="--i:${i + 1}">` +
          `<circle r="${place.food * 68}" fill="transparent"/><g transform="scale(${place.food})">${foodArt[id]()}</g></g></g></g>`).join('');
      guests = ids.map((id, i) => ({
        id, fed: false, el: field.querySelectorAll('.guest .animal')[i], x: place.animals[i][0], y: place.animals[i][1],
      }));
      const lines = Math.ceil(food.length / place.columns);
      things = food.map(({ id }, i) => {
        const thing = {
          id, eaten: false, el: field.querySelectorAll('.mover')[i],
          homeX: left + (((i % place.columns) + 0.5) * width) / place.columns,
          homeY: top + ((Math.floor(i / place.columns) + 0.5) * height) / lines,
        };
        goHome(thing);
        return thing;
      });
      prompter.ask(...first);
    }

    async function give(thing, guest) {
      if (guest.fed || !likes(guest, thing)) {
        refuse(thing, guest.el);
        prompter.ask('hov-igen');
        return;
      }
      guest.fed = true;
      latest = guest;
      thing.eaten = true;
      prompter.stop();
      const said = s.say(`spiser-${guest.id}`);
      await eat(s, thing, guest.el, guest.x, guest.y + MOUTH * place.size);
      s.sparkle(guest.x, guest.y, 0.8);
      chime();
      const finished = await said;
      if (guest !== latest) return; // the child has fed the next animal already, and that one carries on
      if (hungry().length) { if (finished) prompter.ask(); return; }

      await s.say(s.praise());
      field.classList.add('gone');
      await s.sleep(450);
      field.innerHTML = '';
      field.classList.remove('gone');
      round++;
      if (round === rounds.length) { s.finale('livret-slut'); return; }
      startRound();
    }

    makeDragger(s, {
      pick(element) {
        const el = hungry().length > 0 && element.closest('.mover');
        return el && things.find((thing) => thing.el === el && !thing.eaten);
      },
      targets: () => guests.flatMap((guest) => [0, TUMMY].map((y) => ({ x: guest.x, y: guest.y + y * place.size, guest }))),
      reach: () => NEAR,
      drop: (thing, { guest }) => give(thing, guest),
      // A tap gives the food to the animal the voice asks about.
      tap: (thing) => give(thing, hungry()[0]),
    });

    (async () => {
      deck = shuffle(animals.map((animal) => animal.id));
      await s.sleep(300);
      startRound('livret-intro');
    })();
  },
};
