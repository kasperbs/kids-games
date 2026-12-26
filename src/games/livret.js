// Hvad spiser dyrene? (what do the animals eat): every animal has one kind of
// food it likes, and the child finds it.

import { favourites } from '../data.js';
import { animalArt, blanket, foodArt, room, thumb, SIZE } from '../art.js';
import { goHome, makeDragger } from '../drag.js';
import { eat, refuse } from '../give.js';
import { makePrompter } from '../prompter.js';
import { chime } from '../sound.js';
import { shuffle, replay } from '../util.js';

const NEAR = 260;   // letting go this close to an animal counts as giving it the food
const MOUTH = 30;   // how far the mouth is below the middle of the head
const TUMMY = 110;

const SIZE_UP = 1.25; // how much bigger the animals are than they are drawn
const ROW_Y = 250;    // the height of the row of animals (middle of the head)
const FOOD_SIZE = 1.55;
const CLOTH = { y: 590, height: 270, each: 280 }; // the blanket, and how wide it is for each kind of food

export default {
  name: 'Hvad spiser dyrene?',

  tile: () =>
    `<svg viewBox="0 0 420 420"><rect width="420" height="420" fill="#ffe3b8"/>` +
    `<g transform="translate(155 205) scale(1.05)">${animalArt.kat()}</g>` +
    `<g transform="translate(310 150) scale(1.15)">${foodArt.fisk()}</g><g transform="translate(320 305) scale(1.1)">${foodArt.gulerod()}</g></svg>`,

  choices: favourites.choices,
  picture: ({ animals }) => thumb('#ffe3b8', animals.map((id, i) =>
    `<g transform="translate(${(i - (animals.length - 1) / 2) * 128} -10) scale(.68)">${animalArt[id]()}</g>`).join('')),

  play(s) {
    const { svg } = s;
    const { animals: ids, kinds } = s.choice;
    svg.innerHTML = room('#ffeccb', '#a9dd8f', 470) + `<g class="field"></g>`;
    const field = svg.querySelector('.field');

    let guests = [];    // the hungry animals: { id, el, x, y, fed }
    let things = [];    // the food: things for the dragger, with `id`, and `eaten` once given away
    let latest;         // the animal that was fed last

    const hungry = () => guests.filter((guest) => !guest.fed);
    const likes = (guest, thing) => favourites.food.find((food) => food.id === thing.id).eater === guest.id;

    // The voice always asks about the first animal that is still hungry.
    const prompter = makePrompter(s, {
      clip: () => `sulten-${hungry()[0].id}`,
      nudge: () => replay(hungry()[0].el, 'hint', ['dealt', 'wiggle', 'cheer']),
    });

    function start() {
      const right = favourites.food.filter((food) => ids.includes(food.eater));
      const others = shuffle(favourites.food.filter((food) => !ids.includes(food.eater))).slice(0, kinds - ids.length);
      const food = shuffle([...right, ...others]);

      const width = kinds * CLOTH.each;
      const left = (SIZE[0] - width) / 2;
      const spots = ids.map((_, i) => Math.round((SIZE[0] * (i + 1)) / (ids.length + 1)));
      field.innerHTML = blanket(left, CLOTH.y, width, CLOTH.height) +
        ids.map((id, i) =>
          `<g class="guest" data-animal="${id}" transform="translate(${spots[i]} ${ROW_Y}) scale(${SIZE_UP})">` +
          `<g class="animal dealt" style="--i:${i};--blink:${i * 0.8}s">${animalArt[id]()}</g></g>`).join('') +
        food.map(({ id }, i) =>
          `<g class="mover glide" data-food="${id}"><g class="bite"><g class="animal dealt" style="--i:${i + 1}">` +
          `<circle r="${FOOD_SIZE * 68}" fill="transparent"/><g transform="scale(${FOOD_SIZE})">${foodArt[id]()}</g></g></g></g>`).join('');
      guests = ids.map((id, i) => ({
        id, fed: false, el: field.querySelectorAll('.guest .animal')[i], x: spots[i], y: ROW_Y,
      }));
      things = food.map(({ id }, i) => {
        const thing = {
          id, eaten: false, el: field.querySelectorAll('.mover')[i],
          homeX: left + (i + 0.5) * CLOTH.each,
          homeY: CLOTH.y + CLOTH.height / 2,
        };
        goHome(thing);
        return thing;
      });
      prompter.ask('livret-intro');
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
      await eat(s, thing, guest.el, guest.x, guest.y + MOUTH * SIZE_UP);
      s.sparkle(guest.x, guest.y, 0.8);
      chime();
      const finished = await said;
      if (guest !== latest) return; // the child has fed the next animal already, and that one carries on
      if (hungry().length) { if (finished) prompter.ask(); return; }

      await s.say(s.praise());
      s.finale('livret-slut');
    }

    makeDragger(s, {
      pick(element) {
        const el = hungry().length > 0 && element.closest('.mover');
        return el && things.find((thing) => thing.el === el && !thing.eaten);
      },
      targets: () => guests.flatMap((guest) => [0, TUMMY].map((y) => ({ x: guest.x, y: guest.y + y * SIZE_UP, guest }))),
      reach: () => NEAR,
      drop: (thing, { guest }) => give(thing, guest),
      // A tap gives the food to the animal the voice asks about.
      tap: (thing) => give(thing, hungry()[0]),
    });

    (async () => {
      await s.sleep(300);
      start();
    })();
  },
};
