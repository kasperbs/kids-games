// A row of cards to choose from, used by the games that ask a question.

import { CARD, SIZE } from './art.js';
import { bop } from './sound.js';
import { replay } from './util.js';

// `layer` is the SVG group the cards are drawn in, `y` the height of the row
// and `size` how big the cards are compared with how they are drawn.
export function makeChooser(s, layer, y, size) {
  let waiting = null; // the question being asked: { right, again, answer }

  s.on('pointerdown', (event) => {
    const card = event.target.closest('.choice');
    if (!card || !waiting || !layer.contains(card)) return;
    if (card.dataset.key === String(waiting.right)) {
      const { answer } = waiting;
      waiting = null;
      answer(card);
    } else {
      // A wrong card only wobbles, and the question is asked again.
      replay(card.querySelector('.shake'), 'wobble', ['dealt']);
      bop();
      s.say('hov-igen', ...waiting.again);
    }
  });

  return {
    // Shows the cards and resolves with the card's element when the right one
    // is tapped. options: [{ key, markup }]. again: the clips that repeat the question.
    ask(options, right, again = []) {
      const step = (CARD[0] + 60) * size;
      layer.innerHTML = options.map(({ key, markup }, i) => {
        const x = SIZE[0] / 2 + (i - (options.length - 1) / 2) * step;
        return `<g class="choice" data-key="${key}" transform="translate(${x} ${y}) scale(${size})">` +
          `<g class="shake dealt" style="--i:${i}">${markup}</g></g>`;
      }).join('');
      return new Promise((answer) => { waiting = { right, again, answer }; });
    },
    clear() {
      waiting = null;
      layer.innerHTML = '';
    },
  };
}
