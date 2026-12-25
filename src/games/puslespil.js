// Puslespil (jigsaw): a picture of an animal is cut into square pieces that
// are dragged back into place.

import { animals, puzzle } from '../data.js';
import { picture, room, PICTURE } from '../art.js';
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

  play(s) {
    const { svg } = s;
    const rounds = puzzle.levels[s.level];
    svg.innerHTML = room('#e9e2f5', '#d8cdee', 700) + `<defs></defs><g class="board"></g><g class="pieces"></g>`;
    const cuts = svg.querySelector('defs');
    const board = svg.querySelector('.board');
    const tray = svg.querySelector('.pieces');

    let deck;          // one animal per round
    let round = 0;
    let parts;         // the pieces: { el, x, y, startX, startY, homeX, homeY, placed }
    let size;          // a piece's width and height
    let drag = null;   // set while a finger holds a piece
    let left;          // pieces not yet in place

    function moveTo(part, x, y) {
      part.x = x;
      part.y = y;
      part.el.style.transform = `translate(${x}px, ${y}px)`;
    }

    function startRound() {
      const [cols, rows] = rounds[round];
      const image = picture(deck[round]);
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
          homeX: BOARD[0] + cells[i][0],
          homeY: BOARD[1] + cells[i][1],
          startX: TRAY[0] + (n % cols) * slot[0] + (slot[0] - w) / 2,
          startY: TRAY[1] + Math.floor(n / cols) * slot[1] + (slot[1] - h) / 2,
        };
        parts[i] = part;
        moveTo(part, part.startX, part.startY);
      });
      left = parts.length;
    }

    async function finished() {
      s.sparkle(BOARD[0] + PICTURE / 2, BOARD[1] + PICTURE / 2);
      chime();
      await s.say(s.praise(), `saml-${deck[round]}`);
      await s.sleep(700);
      board.classList.add('gone');
      tray.classList.add('gone');
      await s.sleep(450);
      board.innerHTML = tray.innerHTML = '';
      board.classList.remove('gone');
      tray.classList.remove('gone');
      round++;
      if (round === rounds.length) return s.finale('pus-slut');
      await s.say('pus-nyt');
      startRound();
    }

    // Where a touch is, in scene units.
    const point = (event) => {
      const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
      return [p.x, p.y];
    };

    s.on('pointerdown', (event) => {
      const el = event.target.closest('.piece');
      if (!el || drag) return;
      const part = parts[el.dataset.piece];
      if (part.placed) return;
      const [x, y] = point(event);
      drag = { part, pointer: event.pointerId, dx: part.x - x, dy: part.y - y };
      svg.setPointerCapture(event.pointerId);
      tray.append(el); // the piece in the hand lies on top of the others
      el.classList.remove('glide');
    });

    s.on('pointermove', (event) => {
      if (!drag || event.pointerId !== drag.pointer) return;
      const [x, y] = point(event);
      moveTo(drag.part, x + drag.dx, y + drag.dy);
    });

    const letGo = (event) => {
      if (!drag || event.pointerId !== drag.pointer) return;
      const { part } = drag;
      drag = null;
      part.el.classList.add('glide');
      const off = Math.hypot(part.x - part.homeX, part.y - part.homeY);
      if (off > NEAR * Math.min(...size)) { moveTo(part, part.startX, part.startY); return; }

      part.placed = true;
      part.el.classList.add('placed');
      tray.prepend(part.el); // pieces in place lie under the loose ones
      moveTo(part, part.homeX, part.homeY);
      tick();
      left--;
      if (left === 0) finished();
    };
    s.on('pointerup', letGo);
    s.on('pointercancel', letGo);

    (async () => {
      deck = shuffle(animals.map((animal) => animal.id));
      startRound();
      await s.sleep(300);
      s.say('pus-intro');
    })();
  },
};
