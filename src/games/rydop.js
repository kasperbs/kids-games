// Ryd op (tidy up): toys lie all over the floor and are dragged into the right
// boxes, sorted by colour or by kind.

import { colours, themes, tidying } from '../data.js';
import { boxBack, boxFront, playroom, thumb, toyArt, SIZE } from '../art.js';
import { goHome, makeDragger, moveTo } from '../drag.js';
import { makePrompter } from '../prompter.js';
import { bop, chime, tick } from '../sound.js';
import { shuffle, replay } from '../util.js';

const BIG = 1.7;           // how much bigger the toys are than they are drawn
const IN_BOX = 1.1;        // their size once they lie in a box
const RIM_Y = 300;         // the height of the boxes' upper edge
const NEAR = 330;          // letting go this close to a box counts as putting it in
const FLOOR = [230, 1770]; // the floor from left to right
const ROWS = [635, 815];   // the heights where toys lie

const paint = (id) => colours.find((colour) => colour.id === id);

export default {
  name: 'Ryd op',

  tile: () =>
    `<svg viewBox="0 0 420 420"><rect width="420" height="420" fill="#dcefe6"/><rect y="300" width="420" height="120" fill="#e6c79c"/>` +
    `<g transform="translate(210 205) scale(.95)">${boxBack()}` +
    `<g transform="translate(-60 -32) scale(1.15)">${toyArt.bamse(paint('blaa'))}</g><g transform="translate(62 -14)">${toyArt.klods(paint('groen'))}</g>${boxFront(paint('gul'))}</g>` +
    `<g transform="translate(330 340) scale(1.1)">${toyArt.bold(paint('roed'))}</g></svg>`,

  choices: tidying.choices,
  picture: ({ sort, boxes, wall }) => thumb(wall, `<rect x="-210" y="62" width="420" height="80" fill="#e6c79c"/>` + boxes.map((id, i) => {
    const middle = (i - (boxes.length - 1) / 2) * (396 / boxes.length);
    return `<g transform="translate(${middle} -20) scale(${1.16 / boxes.length})">${boxBack()}${sort === 'colour' ? boxFront(paint(id)) : boxFront(null, id)}</g>`;
  }).join('')),

  play(s) {
    const { svg } = s;
    const { sort, boxes: wanted, toys: toyCount } = s.choice; // sort is 'colour' or 'kind'
    const other = sort === 'colour' ? 'kind' : 'colour';
    svg.innerHTML = playroom(s.choice.wall) + `<g class="field"></g>`;
    const field = svg.querySelector('.field');

    let boxes = [];  // { id, el, x, y, count }
    let toys = [];   // things for the dragger, with their kind and colour, `away` in a box and `busy` on the way out

    const left = () => toys.filter((toy) => !toy.away);
    const boxOf = (toy) => boxes.find((box) => box.id === toy[sort]);

    const prompter = makePrompter(s, {
      clip: () => `ryd-${sort}`,
      nudge() {
        const toy = left().find((one) => !one.busy);
        if (!toy) return;
        for (const el of [toy.el, boxOf(toy).el]) replay(el.querySelector('.animal'), 'hint', ['dealt']);
      },
    });

    // As many of each as there is room for, in a mixed order.
    const spread = (ids, count) => shuffle(Array.from({ length: count }, (_, i) => ids[i % ids.length]));

    function start() {
      const all = { colour: colours.map((colour) => colour.id), kind: themes.find((theme) => theme.id === 'legetoej').members };
      const sorted = spread(wanted, toyCount);
      const mixed = spread(shuffle(all[other]), toyCount);

      boxes = wanted.map((id, i) => ({ id, count: 0, x: Math.round((SIZE[0] * (i + 1)) / (wanted.length + 1)), y: RIM_Y }));
      // Two rows on the floor, each toy a little off its place.
      const upper = Math.ceil(toyCount / 2);
      toys = sorted.map((id, i) => {
        const [row, column, inRow] = i < upper ? [0, i, upper] : [1, i - upper, toyCount - upper];
        const step = (FLOOR[1] - FLOOR[0]) / upper;
        return {
          [sort]: id, [other]: mixed[i], away: false, busy: false,
          homeX: SIZE[0] / 2 + (column - (inRow - 1) / 2 + (row ? 0.15 : -0.15)) * step + (Math.random() - 0.5) * 60,
          homeY: ROWS[row] + (Math.random() - 0.5) * 30,
        };
      });

      field.innerHTML =
        boxes.map(({ id, x, y }) =>
          `<g class="toybox" data-box="${id}" transform="translate(${x} ${y})"><g class="animal"><g class="shake">` +
          `${boxBack()}<g class="inside"></g>${sort === 'colour' ? boxFront(paint(id)) : boxFront(null, id)}</g></g></g>`).join('') +
        toys.map((toy, i) =>
          `<g class="mover glide" data-colour="${toy.colour}" data-kind="${toy.kind}"><g class="animal dealt" style="--i:${i}">` +
          `<circle r="105" fill="transparent"/><g class="size" style="transform:scale(${BIG}) rotate(${Math.round((Math.random() - 0.5) * 30)}deg)">` +
          `${toyArt[toy.kind](paint(toy.colour))}</g></g></g>`).join('');
      boxes.forEach((box, i) => { box.el = field.querySelectorAll('.toybox')[i]; });
      toys.forEach((toy, i) => { toy.el = field.querySelectorAll('.mover')[i]; goHome(toy); });
      prompter.ask('ryd-intro');
    }

    const tell = (toy) => s.say(`det-${toy[sort]}`);

    async function put(toy, box) {
      if (box.id !== toy[sort]) {
        // The wrong box: the toy hops back out.
        toy.busy = true;
        moveTo(toy, box.x, box.y - 70);
        await s.sleep(380);
        replay(box.el.querySelector('.shake'), 'wobble');
        bop();
        goHome(toy);
        prompter.ask('hov-igen');
        await s.sleep(380);
        toy.busy = false;
        return;
      }
      toy.away = true;
      const last = left().length === 0;
      if (last) prompter.stop();
      // The toys in a box lie side by side, in up to two layers.
      const place = box.count++;
      const spot = [((place % 3) - 1) * 78, place < 3 ? -12 : -62];
      moveTo(toy, box.x + spot[0], box.y + spot[1]);
      toy.el.querySelector('.size').style.transform = `scale(${IN_BOX})`;
      const told = tell(toy);
      await s.sleep(370);
      // From here on it is drawn inside the box, behind the front.
      toy.el.remove();
      box.el.querySelector('.inside').insertAdjacentHTML('afterbegin',
        `<g transform="translate(${spot.join(' ')}) scale(${IN_BOX})">${toyArt[toy.kind](paint(toy.colour))}</g>`);
      tick();
      s.sparkle(box.x, box.y, 0.6);
      if (!last) return;

      await told;
      chime();
      boxes.forEach((one) => replay(one.el.querySelector('.animal'), 'cheer', ['hint']));
      await s.say('ryd-paent');
      s.finale('ryd-slut');
    }

    makeDragger(s, {
      pick(element) {
        const el = element.closest('.mover');
        return el && toys.find((toy) => toy.el === el && !toy.away && !toy.busy);
      },
      targets: () => boxes,
      reach: () => NEAR,
      drop: put,
      // A tap does not sort the toy. It tells what to look for.
      tap(toy) {
        goHome(toy);
        replay(toy.el.querySelector('.animal'), 'hint', ['dealt']);
        tell(toy);
      },
    });

    (async () => {
      await s.sleep(300);
      start();
    })();
  },
};
