// Vendespil (memory): cards lie face down, two at a time are turned, and two
// of the same stay face up.

import { memory, themes } from '../data.js';
import { cardBack, faceCard, room, thumb, CARD, SIZE } from '../art.js';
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
    `<g transform="translate(270 200) rotate(7) scale(.6)">${faceCard('kat')}</g></svg>`,

  choices: memory.choices,
  picture({ theme }) {
    const { members } = themes.find((one) => one.id === theme);
    return thumb('#bfe6e0', `<g transform="translate(-85 6) rotate(-7) scale(.62)">${faceCard(members[0])}</g><g transform="translate(88 2) rotate(7) scale(.62)">${faceCard(members[2])}</g>`);
  },

  play(s) {
    const { svg } = s;
    const { pairs } = s.choice;
    const theme = themes.find((one) => one.id === s.choice.theme);
    svg.innerHTML = room('#bfe6e0', '#a9d9d2', 640) + `<g class="table"></g>`;
    const table = svg.querySelector('.table');

    let cards;          // { id, el, x, y, up }
    let turned = [];    // the cards turned in this try: none, one or two
    let locked = false; // true while two cards are being compared
    let pairsLeft;

    function deal() {
      const picks = shuffle(theme.members).slice(0, pairs);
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
        `<g class="flip dealt" style="--i:${i}"><g class="side-back">${cardBack()}</g><g class="side-face">${faceCard(card.id)}</g></g></g>`).join('');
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
      if (turned.length < 2) { s.say(`${theme.clip}-${card.id}`); return; }

      const [first, second] = turned;
      turned = [];
      if (first.id !== second.id) {
        locked = true;
        await Promise.all([s.say(`${theme.clip}-${second.id}`), s.sleep(LOOK)]);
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
      s.finale('vend-slut');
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
