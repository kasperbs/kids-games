// Puslespil (jigsaw): a picture of an animal is cut into square pieces that
// are dragged back into place.

import { puzzle } from '../data.js';
import { picture, room, PICTURE } from '../art.js';
import { goHome, makeDragger, moveTo } from '../drag.js';
import { chime, tick } from '../sound.js';
import { shuffle } from '../util.js';

const BOARD = [190, 130];          // the top left corner of the finished picture
const TRAY = [950, 60, 950, 800];  // where the loose pieces lie: x, y, width, height
const NEAR = 0.6;                  // letting go within this share of a piece's size counts as in place

export default {
  name: 'Puslespil',

  tile: () =>
    `<svg viewBox="0 0 ${PICTURE} ${PICTURE}">${picture('hund')}` +
    `<path d="M${PICTURE / 2} 0 V${PICTURE} M0 ${PICTURE / 2} H${PICTURE}" stroke="#fff" stroke-width="16"/></svg>`,

  choices: puzzle.choices,
  picture({ animal, cut: [cols, rows] }) {
    const lines = [...Array.from({ length: cols - 1 }, (_, i) => `M${((i + 1) * PICTURE) / cols} 0 V${PICTURE}`),
      ...Array.from({ length: rows - 1 }, (_, i) => `M0 ${((i + 1) * PICTURE) / rows} H${PICTURE}`)];
    return `<svg viewBox="-180 -30 1063 720"><rect x="-180" y="-30" width="1063" height="720" fill="#e9e2f5"/><g transform="translate(22 0)">${picture(animal)}` +
      `<path d="${lines.join(' ')}" stroke="#fff" stroke-width="12"/></g></svg>`;
  },

  play(s) {
    const { svg } = s;
    const { animal, cut: [cols, rows] } = s.choice;
    svg.innerHTML = room('#e9e2f5', '#d8cdee', 700) + `<defs></defs><g class="board"></g><g class="pieces"></g>`;
    const cuts = svg.querySelector('defs');
    const board = svg.querySelector('.board');
    const tray = svg.querySelector('.pieces');

    let parts;         // the pieces: things for the dragger, with their goal in the picture
    let size;          // a piece's width and height
    let left;          // pieces not yet in place

    function start() {
      const image = picture(animal);
      size = [PICTURE / cols, PICTURE / rows];
      const [w, h] = size;
      const cells = Array.from({ length: cols * rows }, (_, i) => [(i % cols) * w, Math.floor(i / cols) * h]);

      cuts.innerHTML = cells.map(([x, y], i) =>
        `<clipPath id="brik-${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16"/></clipPath>`).join('');
      // The board shows the picture faintly, so there is something to aim for.
      board.innerHTML =
        `<g transform="translate(${BOARD[0]} ${BOARD[1]})">` +
        `<rect class="frame" x="-16" y="-16" width="${PICTURE + 32}" height="${PICTURE + 32}" rx="28"/>` +
        `<g opacity=".2">${image}</g>` +
        cells.map(([x, y], i) => `<rect class="cell" data-cell="${i}" x="${x}" y="${y}" width="${w}" height="${h}" rx="16"/>`).join('') +
        `</g>`;

      // Each piece starts in its own part of the tray, in a mixed-up order.
      const slot = [TRAY[2] / cols, TRAY[3] / rows];
      const order = shuffle(cells.map((_, i) => i));
      tray.innerHTML = order.map((i, n) =>
        `<g class="piece glide" data-piece="${i}"><g class="dealt" style="--i:${n}">` +
        `<g transform="translate(${-cells[i][0]} ${-cells[i][1]})"><g clip-path="url(#brik-${i})">${image}</g></g>` +
        `<rect class="edge" width="${w}" height="${h}" rx="16"/></g></g>`).join('');
      parts = [];
      order.forEach((i, n) => {
        const part = {
          el: tray.children[n],
          placed: false,
          goal: { x: BOARD[0] + cells[i][0], y: BOARD[1] + cells[i][1] },
          homeX: TRAY[0] + (n % cols) * slot[0] + (slot[0] - w) / 2,
          homeY: TRAY[1] + Math.floor(n / cols) * slot[1] + (slot[1] - h) / 2,
        };
        parts[i] = part;
        goHome(part);
      });
      left = parts.length;
    }

    async function finished() {
      s.sparkle(BOARD[0] + PICTURE / 2, BOARD[1] + PICTURE / 2);
      chime();
      await s.say(s.praise(), `saml-${animal}`);
      await s.sleep(500);
      s.finale('pus-slut');
    }

    makeDragger(s, {
      pick(element) {
        const el = element.closest('.piece');
        return el && !parts[el.dataset.piece].placed && parts[el.dataset.piece];
      },
      targets: (part) => [part.goal],
      reach: () => NEAR * Math.min(...size),
      lifted(part) {
        // Moving an element starts its animations over, so the pop has to go first.
        part.el.querySelector('.dealt')?.classList.remove('dealt');
        tray.append(part.el); // the piece in the hand lies on top of the others
      },
      drop(part, goal) {
        part.placed = true;
        part.el.classList.add('placed');
        tray.prepend(part.el); // pieces in place lie under the loose ones
        moveTo(part, goal.x, goal.y);
        tick();
        left--;
        if (left === 0) finished();
      },
    });

    (async () => {
      start();
      await s.sleep(300);
      s.say('pus-intro');
    })();
  },
};
