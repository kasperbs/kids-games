// Giv dyrene mad (feed the animals): every animal gets one apple, dragged or
// sent with a tap, and the voice counts along. On the hard level the child
// then finds the basket with as many apples as there are animals.

import { animals, feeding } from '../data.js';
import { animalArt, apple, appleCore, basketBack, basketFront, basketPicture, bowl, room, SIZE } from '../art.js';
import { makeChooser } from '../choices.js';
import { goHome, makeDragger, moveTo } from '../drag.js';
import { bop, chime } from '../sound.js';
import { shuffle, replay } from '../util.js';

const BIG = 1.15;          // how much bigger the animals are than they are drawn
const ROW_Y = 270;         // the height of the row of animals (middle of the head)
const MOUTH = 30;          // how far the mouth is below the middle of the head
const TUMMY = 100;         // the point to aim an apple at, below the middle of the head
const NEAR = 260;          // letting go this close to an animal counts as feeding it
const BASKET_Y = 780;      // the height of the basket's rim
const APPLE_GAP = 135;
const CHOICES_Y = 712;     // the height of the two baskets to choose from
const CHOICE_SIZE = 1.15;
const REMIND_AFTER = 10000;
const REMINDERS = 3;       // then it stays quiet until the screen is touched

export default {
  name: 'Giv dyrene mad',

  tile: () =>
    `<svg viewBox="0 0 420 420"><rect width="420" height="420" fill="#d7efc4"/>` +
    `<g transform="translate(165 215)">${animalArt.kanin()}</g>` +
    `<g transform="translate(315 300) scale(1.15)">${apple()}</g></svg>`,

  play(s) {
    const { svg } = s;
    const rounds = feeding.levels[s.level];
    svg.innerHTML = room('#c9ecff', '#8fd16f', 400) +
      `<g class="field"><g class="row"></g><g class="basket"></g><g class="choices"></g></g>`;
    const field = svg.querySelector('.field');
    const row = svg.querySelector('.row');
    const basket = svg.querySelector('.basket');
    const chooser = makeChooser(s, svg.querySelector('.choices'), CHOICES_Y, CHOICE_SIZE);

    let round = 0;
    let guests = [];     // the animals: { el, bowl, x, y, fed }
    let apples = [];     // things for the dragger, with `eaten` once given away
    let asking = null;   // the clip that says what to do now
    let reminder;
    let reminded = 0;    // reminders since the screen was last touched

    const hungry = () => guests.filter((guest) => !guest.fed);

    function remindLater() {
      s.cancel(reminder);
      if (!asking || reminded === REMINDERS) return;
      reminder = s.later(async () => {
        if (dragger.holding()) { remindLater(); return; }
        reminded++;
        hungry().forEach((guest) => replay(guest.el, 'hint', ['dealt', 'wiggle']));
        if (await s.say(asking)) remindLater();
      }, REMIND_AFTER);
    }

    async function ask(clip) {
      asking = clip;
      if (await s.say(clip)) remindLater();
    }

    function stopAsking() {
      asking = null;
      s.cancel(reminder);
    }

    function startRound() {
      const { eaters, spare } = rounds[round];
      const ids = shuffle(animals.map((animal) => animal.id)).slice(0, eaters);
      const spots = ids.map((_, i) => Math.round((SIZE[0] * (i + 1)) / (eaters + 1)));
      row.innerHTML = ids.map((id, i) =>
        `<g class="guest" transform="translate(${spots[i]} ${ROW_Y}) scale(${BIG})">` +
        `<g class="animal dealt" style="--i:${i};--blink:${(i * 0.7) % 4}s">${animalArt[id]()}</g>` +
        `<g class="bowl" transform="translate(0 176)">${bowl()}</g></g>`).join('');
      guests = spots.map((x, i) => ({
        el: row.children[i].querySelector('.animal'),
        bowl: row.children[i].querySelector('.bowl'),
        x,
        y: ROW_Y + TUMMY,
        fed: false,
      }));

      const count = eaters + spare;
      const width = count * APPLE_GAP + 60;
      // The see-through circle makes an apple easy to grab.
      basket.innerHTML =
        `<g transform="translate(${SIZE[0] / 2} ${BASKET_Y})">${basketBack(width)}</g><g class="apples">` +
        Array.from({ length: count }, (_, i) =>
          `<g class="mover glide" data-apple="${i}"><g class="bite"><g class="dealt" style="--i:${i}">` +
          `<circle r="75" fill="transparent"/>${apple()}</g></g></g>`).join('') +
        `</g><g class="over" transform="translate(${SIZE[0] / 2} ${BASKET_Y})">${basketFront(width)}</g>`;
      apples = [...basket.querySelectorAll('.mover')].map((el, i) => {
        const thing = {
          el,
          eaten: false,
          homeX: SIZE[0] / 2 + (i - (count - 1) / 2) * APPLE_GAP,
          homeY: BASKET_Y - 35,
        };
        goHome(thing);
        return thing;
      });
      ask('mad-intro');
    }

    async function feed(thing, guest) {
      if (guest.fed) {
        // One each: a second apple goes back to the basket.
        replay(guest.el, 'wiggle', ['dealt', 'hint', 'cheer']);
        bop();
        goHome(thing);
        return;
      }
      guest.fed = true;
      thing.eaten = true;
      const everyone = hungry().length === 0;
      if (everyone) stopAsking();
      moveTo(thing, guest.x, ROW_Y + MOUTH * BIG);
      const counted = s.say(`tal-${guests.length - hungry().length}`);
      await s.sleep(350);
      thing.el.querySelector('.bite').classList.add('eaten');
      replay(guest.el, 'cheer', ['dealt', 'hint', 'wiggle']);
      await s.sleep(700);
      thing.el.remove();
      guest.bowl.innerHTML = bowl(appleCore());
      if (!everyone) return;
      await counted;
      finishRound();
    }

    async function finishRound() {
      chime();
      s.sparkle(SIZE[0] / 2, ROW_Y);
      await s.say('mad-alle');
      if (rounds[round].question) await question();
      await s.say(s.praise());
      await s.sleep(400);

      field.classList.add('gone');
      await s.sleep(450);
      row.innerHTML = basket.innerHTML = '';
      chooser.clear();
      field.classList.remove('gone');
      basket.classList.remove('gone');
      round++;
      if (round === rounds.length) { s.finale('mad-slut'); return; }
      startRound();
    }

    // Two baskets: one with an apple for each animal, one with one more or one fewer.
    async function question() {
      basket.classList.add('gone');
      await s.sleep(450);
      basket.innerHTML = '';
      const right = guests.length;
      const wrong = right + (Math.random() < 0.5 ? 1 : -1);
      const options = shuffle([right, wrong]).map((n) => ({ key: n, markup: basketPicture(n) }));
      const answered = chooser.ask(options, right, ['mad-kurv']);
      ask('mad-kurv');
      const chosen = await answered;
      stopAsking();
      chime();
      const box = chosen.transform.baseVal.consolidate().matrix;
      s.sparkle(box.e, box.f);
    }

    const dragger = makeDragger(s, {
      // Once everyone has eaten, the apples that are left lie still.
      pick: (element) => {
        const el = hungry().length > 0 && element.closest('.mover');
        return el && apples.find((thing) => thing.el === el && !thing.eaten);
      },
      targets: () => guests,
      reach: () => NEAR,
      drop: feed,
      tap: (thing) => feed(thing, hungry()[0]),
    });

    s.on('pointerdown', () => { reminded = 0; remindLater(); });

    (async () => {
      await s.sleep(300);
      startRound();
    })();
  },
};
