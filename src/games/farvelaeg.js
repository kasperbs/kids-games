// Farvelæg (colouring): the child chooses a picture, picks colours and fills in
// its parts. Nothing is right or wrong, and the picture is finished when the
// child says so.

import { colours, colouring } from '../data.js';
import { doneMark, INK, room } from '../art.js';
import { motifs, PAGE, wholeAnimal } from '../motifs.js';
import { makePrompter } from '../prompter.js';
import { chime, tick } from '../sound.js';
import { replay } from '../util.js';

const PAPER = [215, 30];                                          // the upper left corner of the picture
const POTS = { x: [1590, 1800], y: 120, step: 172, radius: 72 }; // two columns of colours
const DONE = [1695, 818];                                         // the button that ends the picture

const frame = (attributes) => `<rect width="${PAGE[0]}" height="${PAGE[1]}" rx="26" ${attributes}/>`;

export default {
  name: 'Farvelæg',

  tile() {
    const paint = (id) => colours.find((colour) => colour.id === id).fill;
    return `<svg viewBox="0 0 420 420"><rect width="420" height="420" fill="#fff"/>` +
      `<g transform="translate(180 205) scale(1.05)">${wholeAnimal('kanin', { ears: paint('lyseroed'), head: paint('gul') })}</g>` +
      ['roed', 'blaa', 'groen', 'orange'].map((id, i) => `<circle cx="355" cy="${66 + i * 96}" r="38" fill="${paint(id)}"/>`).join('') + `</svg>`;
  },

  // The pictures to choose from, instead of the three star levels.
  choices: colouring.map(({ id, name, stars }) => ({
    name, stars, picture: () => `<svg viewBox="0 0 ${PAGE.join(' ')}">${motifs[id]()}</svg>`,
  })),

  play(s) {
    const { svg } = s;
    svg.innerHTML = room('#f3e6d3', '#f3e6d3', 4000) +
      `<defs><clipPath id="papir">${frame('')}</clipPath></defs>` +
      `<g class="picture" transform="translate(${PAPER.join(' ')})"><g transform="translate(10 12)">${frame('fill="#d9c6a8"')}</g>` +
      `<g clip-path="url(#papir)">${motifs[colouring[s.level].id]()}</g>${frame(`fill="none" stroke="${INK}" stroke-width="7"`)}</g>` +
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
      s.sparkle(PAPER[0] + PAGE[0] / 2, PAPER[1] + PAGE[1] / 2);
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
