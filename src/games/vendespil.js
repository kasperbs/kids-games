// Vendespil (memory): cards lie face down, two at a time are turned, and two
// of the same animal stay face up.

import { animals, memory } from '../data.js';
import { cardBack, headCard, room, CARD, SIZE } from '../art.js';
import { chime, tick } from '../sound.js';
import { shuffle } from '../util.js';

const [W, H] = CARD;
const GAP = 50;     // the space between cards
const ROOM = 1640;  // the widest a row of cards may be; longer rows are shrunk to fit
const LOOK = 1500;  // how long two different cards stay face up, in milliseconds

export default {
  name: 'Vendespil',

  tile: () =>
    `<svg viewBox="0 0 420 420"><rect width="420" height="420" fill="#bfe6e0"/>` +
    `<g transform="translate(150 225) rotate(-9) scale(.6)">${cardBack()}</g>` +
    `<g transform="translate(270 200) rotate(7) scale(.6)">${headCard('kat')}</g></svg>`,

  play(s) {
    const { svg } = s;
    const rounds = memory.levels[s.level];
    svg.innerHTML = room('#bfe6e0', '#a9d9d2', 640) + `<g class="table"></g>`;
    const table = svg.querySelector('.table');

    let round = 0;
    let cards;          // { id, el, x, y, up }
    let turned = [];    // the cards turned in this try: none, one or two
    let locked = false; // true while two cards are being compared
    let pairsLeft;

    function deal() {
      const pairs = rounds[round];
      const picks = shuffle(animals.map((animal) => animal.id)).slice(0, pairs);
      const order = shuffle([...picks, ...picks]);
      // Two rows, laid out around the middle of the scene and shrunk if the rows are too long.
      const [midX, midY] = [SIZE[0] / 2, SIZE[1] / 2];
      const fit = Math.min(1, ROOM / (pairs * (W + GAP) - GAP));
      const step = [(W + GAP) * fit, (H + GAP) * fit];
      cards = order.map((id, i) => ({
        id, up: false,
        x: midX + ((i % pairs) - (pairs - 1) / 2) * step[0],
        y: midY + (Math.floor(i / pairs) - 0.5) * step[1],
      }));
      table.innerHTML = cards.map((card, i) =>
        `<g class="card" data-card="${i}" data-animal="${card.id}" transform="translate(${card.x} ${card.y}) scale(${fit})">` +
        `<g class="flip dealt" style="--i:${i}"><g class="side-back">${cardBack()}</g><g class="side-face">${headCard(card.id)}</g></g></g>`).join('');
      cards.forEach((card, i) => { card.el = table.children[i]; });
      turned = [];
      locked = false;
      pairsLeft = pairs;
    }

    function turn(card, up) {
      card.up = up;
      const flip = card.el.querySelector('.flip');
      flip.classList.add('turning');
      s.later(() => {
        card.el.classList.toggle('up', up);
        flip.classList.remove('turning');
      }, 170);
    }

    async function tap(card) {
      if (locked || card.up) return;
      turn(card, true);
      tick();
      turned.push(card);
      if (turned.length < 2) { s.say(`navn-${card.id}`); return; }

      const [first, second] = turned;
      turned = [];
      if (first.id !== second.id) {
        locked = true;
        await Promise.all([s.say(`navn-${second.id}`), s.sleep(LOOK)]);
        turn(first, false);
        turn(second, false);
        await s.sleep(250);
        locked = false;
        return;
      }

      pairsLeft--;
      const lastPair = pairsLeft === 0;
      locked = lastPair; // between pairs the child can carry on straight away
      s.later(() => {
        for (const card of [first, second]) {
          card.el.querySelector('.flip').classList.add('won');
          s.sparkle(card.x, card.y);
        }
        chime();
      }, 350);
      const cheer = s.say(s.praise(), `to-${first.id}`);
      if (!lastPair) return;

      await cheer;
      await s.sleep(500);
      table.classList.add('gone');
      await s.sleep(450);
      round++;
      if (round === rounds.length) return s.finale('vend-slut');
      await s.say('vend-flere');
      table.classList.remove('gone');
      deal();
    }

    s.on('pointerdown', (event) => {
      const el = event.target.closest('.card');
      if (el) tap(cards[el.dataset.card]);
    });

    (async () => {
      deal();
      await s.sleep(300);
      s.say('vend-intro');
    })();
  },
};
