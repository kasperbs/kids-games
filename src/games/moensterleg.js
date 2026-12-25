// Mønsterleg (patterns): animals stand in a repeating order, and the child
// picks the one that comes next.

import { animals, patterns } from '../data.js';
import { blankCard, headCard, room, CARD, SIZE } from '../art.js';
import { makeChooser } from '../choices.js';
import { chime } from '../sound.js';
import { shuffle, replay } from '../util.js';

const ROW_Y = 285;        // the height of the row of cards
const ROW_ROOM = 1700;    // the widest the row may be
const CHOICES_Y = 720;
const CHOICE_SIZE = 0.72;

export default {
  name: 'Mønsterleg',

  tile: () =>
    `<svg viewBox="0 0 420 420"><rect width="420" height="420" fill="#d6e4ff"/>` +
    `<g transform="translate(88 210) scale(.38)">${headCard('kat')}</g>` +
    `<g transform="translate(210 210) scale(.38)">${headCard('fro')}</g>` +
    `<g transform="translate(332 210) scale(.38)">${blankCard()}</g></svg>`,

  play(s) {
    const { svg } = s;
    const rounds = patterns.levels[s.level];
    svg.innerHTML = room('#d6e4ff', '#bcd0f5', 520) + `<g class="row"></g><g class="choices"></g>`;
    const row = svg.querySelector('.row');
    const chooser = makeChooser(s, svg.querySelector('.choices'), CHOICES_Y, CHOICE_SIZE);

    let round = 0;

    async function question() {
      const pattern = [...rounds[round]];
      const letters = [...new Set(pattern)];
      const cast = shuffle(animals.map((animal) => animal.id));
      const order = pattern.map((letter) => cast[letters.indexOf(letter)]);
      const next = order[order.length - 1];

      // The cards shrink so that the whole row fits.
      const size = Math.min(0.85, ROW_ROOM / (order.length * (CARD[0] + 40)));
      const at = (i) => SIZE[0] / 2 + (i - (order.length - 1) / 2) * (CARD[0] + 40) * size;
      const card = (i, markup, id) =>
        `<g class="link" ${id ? `data-animal="${id}"` : ''} transform="translate(${at(i)} ${ROW_Y}) scale(${size})">` +
        `<g class="shake dealt" style="--i:${i}">${markup}</g></g>`;
      row.innerHTML = order.slice(0, -1).map((id, i) => card(i, headCard(id), id)).join('') +
        card(order.length - 1, blankCard());

      // The cards to pick from: the animals of the pattern, filled up to three.
      const picks = shuffle([...new Set(order), ...cast.slice(letters.length)].slice(0, 3));
      s.say(round === 0 ? 'moen-intro' : 'moen-hvad');
      await chooser.ask(picks.map((id) => ({ key: id, markup: headCard(id) })), next, ['moen-hvad']);

      chooser.clear();
      row.lastElementChild.outerHTML = card(order.length - 1, headCard(next), next);
      chime();
      s.sparkle(at(order.length - 1), ROW_Y);
      // The whole row hops, one card after another.
      [...row.children].forEach((link, i) => {
        s.later(() => replay(link.querySelector('.shake'), 'bounce', ['dealt']), 350 + i * 90);
      });
      await s.say(s.praise());
      await s.sleep(700);

      row.classList.add('gone');
      await s.sleep(450);
      row.innerHTML = '';
      row.classList.remove('gone');
      round++;
      if (round === rounds.length) return s.finale('moen-slut');
      question();
    }

    (async () => {
      await s.sleep(300);
      question();
    })();
  },
};
