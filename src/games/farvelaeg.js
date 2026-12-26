// Farvelæg (colouring): the child picks a colour and fills in the parts of a
// picture of an animal. Nothing is right or wrong, and the picture is finished
// when the child says so.

import { animals, colours, colouring } from '../data.js';
import { colouringPicture, doneMark, PAPER, room } from '../art.js';
import { makePrompter } from '../prompter.js';
import { chime, tick } from '../sound.js';
import { shuffle, replay } from '../util.js';

const POTS = { x: [1590, 1800], y: 120, step: 172, radius: 72 }; // two columns of colours
const DONE = [1695, 818];                                         // the button that ends the picture

export default {
  name: 'Farvelæg',

  tile() {
    const paint = (id) => colours.find((colour) => colour.id === id).fill;
    return `<svg viewBox="0 0 420 420"><rect width="420" height="420" fill="#fff"/>` +
      `<g transform="translate(180 205) scale(1.05)">${colouringPicture('kanin', { parts: { ears: paint('lyseroed'), head: paint('gul') } })}</g>` +
      ['roed', 'blaa', 'groen', 'orange'].map((id, i) => `<circle cx="355" cy="${66 + i * 96}" r="38" fill="${paint(id)}"/>`).join('') + `</svg>`;
  },

  play(s) {
    const { svg } = s;
    const [{ garden, details }] = colouring.levels[s.level];
    const animal = shuffle(animals)[0].id;
    svg.innerHTML = room('#f3e6d3', '#f3e6d3', 4000) +
      `<g class="picture">${colouringPicture(animal, { page: true, garden, details })}</g>` +
      `<g class="pots">${colours.map(({ id, fill, edge }, i) =>
        `<g class="pot" data-colour="${id}" transform="translate(${POTS.x[i % 2]} ${POTS.y + Math.floor(i / 2) * POTS.step})">` +
        `<g class="animal dealt" style="--i:${i}"><circle class="ring" r="${POTS.radius + 14}"/><circle r="${POTS.radius}" fill="${fill}" stroke="${edge}" stroke-width="6"/>` +
        `<ellipse cx="-24" cy="-32" rx="20" ry="11" transform="rotate(-30 -24 -32)" fill="#fff" opacity=".45"/></g></g>`).join('')}</g>` +
      `<g class="done-place" transform="translate(${DONE.join(' ')})"></g>`;
    const picture = svg.querySelector('.picture');
    const button = svg.querySelector('.done-place');
    const parts = [...picture.querySelectorAll('.part')];

    let colour;           // the colour that is picked
    let coloured = false; // all the parts have a colour
    let finished = false;

    const prompter = makePrompter(s, {
      clip: () => (coloured ? 'farve-klar' : 'farve-intro'),
      nudge() {
        const el = coloured ? button.querySelector('.animal') : svg.querySelector('.pot.picked .animal');
        replay(el, 'hint', ['dealt']);
      },
    });

    function pick(id) {
      colour = colours.find((one) => one.id === id);
      for (const pot of svg.querySelectorAll('.pot')) pot.classList.toggle('picked', pot.dataset.colour === id);
    }

    function fill(part) {
      part.style.fill = colour.fill;
      part.dataset.colour = colour.id;
      tick();
      if (!button.innerHTML) button.innerHTML = `<g class="animal dealt">${doneMark()}</g>`;
      if (!coloured && parts.every((one) => one.dataset.colour)) {
        coloured = true;
        prompter.ask();
      }
    }

    async function finish() {
      finished = true;
      prompter.stop();
      button.innerHTML = '';
      svg.querySelector('.pots').classList.add('gone');
      picture.classList.add('alive');
      replay(picture.querySelector('.animal'), 'cheer');
      chime();
      s.sparkle(PAPER[0] + PAPER[2] / 2, PAPER[1] + PAPER[3] / 2);
      await s.sleep(3000); // time to look at the picture
      s.finale('farve-slut');
    }

    s.on('pointerdown', (event) => {
      if (finished) return;
      const pot = event.target.closest('.pot');
      const part = event.target.closest('.part');
      if (pot) {
        pick(pot.dataset.colour);
        s.say(`det-${colour.id}`);
      } else if (part) fill(part);
      else if (event.target.closest('.done')) finish();
    });

    pick(colours[0].id); // so that the first tap on the picture does something
    prompter.ask();
  },
};
