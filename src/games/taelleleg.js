// Tælleleg (counting): some animals stand on the grass and the child picks
// the card with the right number. Then the voice counts them one by one.

import { animals, counting, numbers } from '../data.js';
import { animalArt, numberCard, room, SIZE } from '../art.js';
import { makeChooser } from '../choices.js';
import { chime } from '../sound.js';
import { shuffle, replay } from '../util.js';

const CHOICES_Y = 745;  // the height of the row of number cards
const CHOICE_SIZE = 0.7;

// Where n animals stand, and how big: one row up to five, otherwise two rows.
function places(n) {
  const rows = n > 5 ? [Math.ceil(n / 2), Math.floor(n / 2)] : [n];
  const big = rows.length === 1 ? 1.05 : 0.72;
  const heights = rows.length === 1 ? [300] : [170, 425];
  return rows.flatMap((count, row) => Array.from({ length: count }, (_, i) => ({
    x: SIZE[0] / 2 + (i - (count - 1) / 2) * Math.min(330, 1700 / count),
    y: heights[row],
    big,
  })));
}

export default {
  name: 'Tælleleg',

  tile: () =>
    `<svg viewBox="0 0 420 420"><rect width="420" height="420" fill="#d7efc4"/>` +
    `<g transform="translate(210 215) scale(.95)">${numberCard(3)}</g></svg>`,

  play(s) {
    const { svg } = s;
    const rounds = counting.levels[s.level];
    svg.innerHTML = room('#c9ecff', '#8fd16f', 500) + `<g class="field"></g><g class="choices"></g>`;
    const field = svg.querySelector('.field');
    const chooser = makeChooser(s, svg.querySelector('.choices'), CHOICES_Y, CHOICE_SIZE);

    let deck;
    let round = 0;
    let last = 0; // the number in the question before, so it is not asked twice in a row

    async function question() {
      const [low, high] = rounds[round];
      let n;
      do { n = low + Math.floor(Math.random() * (high - low + 1)); } while (n === last);
      last = n;
      const id = deck[round % deck.length];

      field.innerHTML = places(n).map(({ x, y, big }, i) =>
        `<g class="counted" transform="translate(${x} ${y}) scale(${big})">` +
        `<g class="animal dealt" style="--i:${i};--blink:${(i * 0.7) % 4}s">${animalArt[id]()}</g></g>`).join('');

      // Two wrong numbers close to the right one.
      const near = shuffle([n - 2, n - 1, n + 1, n + 2].filter((m) => m >= 1 && m <= numbers.length)).slice(0, 2);
      const options = [n, ...near].sort((a, b) => a - b).map((m) => ({ key: m, markup: numberCard(m) }));

      s.say(`mange-${id}`);
      await chooser.ask(options, n, [`mange-${id}`]);

      // Count them together, one at a time.
      for (let i = 0; i < n; i++) {
        replay(field.children[i].querySelector('.animal'), 'hint', ['dealt']);
        await s.say(`tal-${i + 1}`);
      }
      chime();
      s.sparkle(SIZE[0] / 2, 300);
      await s.say(s.praise());
      await s.sleep(400);

      field.classList.add('gone');
      await s.sleep(450);
      chooser.clear();
      field.innerHTML = '';
      field.classList.remove('gone');
      round++;
      if (round === rounds.length) return s.finale('tael-slut');
      question();
    }

    (async () => {
      deck = shuffle(animals.map((animal) => animal.id));
      await s.sleep(300);
      await s.say('tael-intro');
      question();
    })();
  },
};
