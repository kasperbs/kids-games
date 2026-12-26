// Vaskeleg (washing): an animal is covered in mud. The child picks up a sponge
// and washes it, and in the end dries it with a towel. In between there are
// soap bubbles to pop on the middle level, and foam to rinse off with a shower
// on the hard level.

import { washing } from '../data.js';
import { animalArt, bathroom, bubble, dirtSpots, foam, mud, shower, sponge, towel, waterDrop, SIZE } from '../art.js';
import { goHome, makeDragger, scenePoint } from '../drag.js';
import { splash } from '../effects.js';
import { makePrompter } from '../prompter.js';
import { chime, tick } from '../sound.js';
import { shuffle, replay } from '../util.js';

const BIG = 2.3;                // how much bigger the animal is than it is drawn
const AT = [SIZE[0] / 2, 455];  // where it stands (middle of the head)
const FLOOR = 845;              // where things that fall off land
const NEAR = 125;               // a tool this close to the middle of a spot rubs it
const STEP = 25;                // a fast stroke is followed in steps this long
const CRUMB = 90;               // something falls off each time a spot is rubbed this far

// home: where the tool waits. below: how far under its middle it works.
const TOOLS = {
  sponge: { draw: sponge, home: [1420, 415], below: 0 },
  shower: { draw: shower, home: [1560, 330], below: 150 },
  towel: { draw: towel, home: [1420, 565], below: 0 },
};

// What can be on the animal. rub: how far to rub one to remove it. bits: the
// colour of what falls off. Without a tool it is removed with a finger.
const KINDS = {
  bigMud: { draw: mud, rub: 480, bits: '#6b4424', tool: 'sponge' },
  smallMud: { draw: mud, rub: 320, bits: '#6b4424', tool: 'sponge' },
  bubble: { draw: () => `<g transform="scale(27)">${bubble()}</g>`, rub: 0, bits: '#bfe6f7' },
  foam: { draw: foam, rub: 220, bits: '#ffffff', tool: 'shower' },
  water: { draw: waterDrop, rub: 360, bits: '#8fd0f0', tool: 'towel' },
};

const placed = (spot, art) => `<g transform="translate(${spot.x} ${spot.y})">${art}</g>`;

export default {
  name: 'Vaskeleg',

  tile: () =>
    `<svg viewBox="0 0 420 420"><rect width="420" height="420" fill="#bfe3f2"/>` +
    `<g transform="translate(190 205) scale(1.05)">${animalArt.mus()}` +
    `${dirtSpots('mus', false).slice(1).map((spot) => placed(spot, mud(spot))).join('')}</g>` +
    `<g transform="translate(320 285) rotate(-14) scale(.72)">${sponge()}</g>` +
    `<g transform="translate(70 320) scale(36)">${bubble()}</g><g transform="translate(345 90) scale(50)">${bubble()}</g></svg>`,

  choices: washing.choices,
  picture: ({ animal, small }) =>
    `<svg viewBox="-210 -170 582 394"><rect x="-210" y="-170" width="582" height="394" fill="#bfe3f2"/><g transform="translate(20 20)">${animalArt[animal]()}` +
    `${dirtSpots(animal, small).map((spot) => placed(spot, mud(spot))).join('')}</g><g transform="translate(230 110) rotate(-14) scale(.8)">${sponge()}</g></svg>`,

  play(s) {
    const { svg } = s;
    svg.innerHTML = bathroom() + `<g class="field"></g><g class="tools"></g>`;
    const field = svg.querySelector('.field');
    const tools = svg.querySelector('.tools');

    let dirt = [];         // what is left to remove: { el, kind, part, x, y, left, crumb }
    let ask;               // gives the clip that says what to do now
    let done;              // called when all the dirt is gone
    let tool = null;       // the tool to use now: a thing for the dragger, with its `below`
    let inHand = null;     // the tool a finger holds, which can be one from before
    let last;              // where the tool in the hand worked last
    const fingers = new Map(); // where each finger was last, when no tool is needed

    // The tool hops, to say that it is to be picked up.
    function beckon() {
      if (tool && inHand !== tool) replay(tools.querySelector('.animal'), 'hint', ['dealt']);
    }
    const prompter = makePrompter(s, { clip: () => ask(), nudge: beckon });

    function bring(name) {
      const { draw, home, below } = TOOLS[name];
      tools.innerHTML = `<g class="mover glide" data-tool="${name}"><g class="animal dealt"><g class="tool">` +
        `<circle r="125" fill="transparent"/>${draw()}</g></g></g>`;
      tools.classList.remove('gone');
      tool = { el: tools.firstElementChild, below, homeX: home[0], homeY: home[1] };
      goHome(tool);
      s.later(beckon, 700);
    }

    // Puts things on the animal and resolves when they have all been removed.
    async function remove(name, spots, clip, ...first) {
      const kind = KINDS[name];
      const animal = field.querySelector('.animal');
      animal.insertAdjacentHTML('beforeend', `<g class="spots">${spots.map((spot, i) =>
        placed(spot, `<g class="dirt" data-kind="${name}"><g class="dealt" style="--i:${i}">${kind.draw(spot)}</g></g>`)).join('')}</g>`);
      const drawn = animal.lastElementChild.querySelectorAll('.dirt');
      dirt = spots.map((spot, i) => ({
        el: drawn[i], kind, part: spot.part, x: AT[0] + spot.x * BIG, y: AT[1] + spot.y * BIG, left: kind.rub, crumb: 0,
      }));
      ask = clip;
      fingers.clear(); // a finger that is still down has to start again
      if (kind.tool) bring(kind.tool);
      prompter.ask(...first);
      await new Promise((resolve) => { done = resolve; });
      prompter.stop();
      tool = null;
      tools.classList.add('gone');
      await s.sleep(500);
    }

    function nearest(x, y) {
      let found = null;
      let distance = NEAR;
      for (const spot of dirt) {
        const d = Math.hypot(spot.x - x, spot.y - y);
        if (d < distance) { found = spot; distance = d; }
      }
      return found;
    }

    // A tool or a finger moved in a straight line. Only movement wears a spot
    // away, so holding still does nothing.
    function rub(from, to) {
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
      const steps = Math.max(1, Math.ceil(length / STEP));
      for (let i = 1; i <= steps; i++) {
        const spot = nearest(from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps);
        if (spot) wear(spot, length / steps);
      }
    }

    function wear(spot, by) {
      const { rub: whole, bits: color } = spot.kind;
      spot.left -= by;
      spot.crumb += by;
      if (spot.left > 0) {
        const share = spot.left / whole;
        spot.el.style.opacity = 0.45 + 0.55 * share;
        spot.el.style.transform = `scale(${0.6 + 0.4 * share})`;
        if (spot.crumb > CRUMB) {
          spot.crumb = 0;
          splash(svg, spot.x, spot.y, { color, count: 2, floor: FLOOR });
        }
        return;
      }
      spot.el.remove();
      dirt = dirt.filter((other) => other !== spot);
      splash(svg, spot.x, spot.y, { color, count: 7, floor: FLOOR });
      s.sparkle(spot.x, spot.y, 0.5);
      tick();
      if (!dirt.length) done();
      else if (spot.part && !dirt.some((other) => other.part === spot.part)) prompter.ask(); // on to the next part
    }

    async function wash({ animal: id, small, bubbles, rinse }) {
      field.innerHTML = `<g transform="translate(${AT[0]} ${AT[1]}) scale(${BIG})"><g class="animal dealt">${animalArt[id]()}</g></g>`;
      await remove(small ? 'smallMud' : 'bigMud', dirtSpots(id, small), () => `vask-${dirt[0].part}`, `beskidt-${id}`);

      const all = (many) => dirtSpots(id, many).map(({ x, y }) => ({ x, y }));
      if (bubbles) await remove('bubble', shuffle(all(true)).slice(0, bubbles), () => 'vask-bobler');
      if (rinse) await remove('foam', all(true), () => 'vask-skum');
      await remove('water', all(false), () => 'vask-toer');

      chime();
      replay(field.querySelector('.animal'), 'cheer', ['dealt', 'hint']);
      for (const [x, y] of [[-190, -120], [190, -60], [-150, 260], [170, 280]]) s.sparkle(AT[0] + x, AT[1] + y);
      await s.say(`ren-${id}`);
      s.finale('vask-slut');
    }

    // Things that need no tool are removed with a finger.
    s.on('pointerdown', (event) => {
      if (tool || !dirt.length) return;
      svg.setPointerCapture(event.pointerId);
      const at = scenePoint(svg, event);
      fingers.set(event.pointerId, at);
      rub(at, at);
    });
    s.on('pointermove', (event) => {
      const from = fingers.get(event.pointerId);
      if (!from) return;
      const to = scenePoint(svg, event);
      fingers.set(event.pointerId, to);
      rub(from, to);
    });
    for (const type of ['pointerup', 'pointercancel']) s.on(type, (event) => fingers.delete(event.pointerId));

    const worksAt = (thing) => [thing.x, thing.y + thing.below];
    makeDragger(s, {
      pick: (element) => tool && element.closest('.mover') === tool.el && tool,
      targets: () => [], // a tool always goes back to its place
      reach: () => 0,
      elsewhere: beckon,
      lifted(thing) {
        inHand = thing;
        last = worksAt(thing);
        thing.el.classList.add('running');
      },
      missed(thing) {
        inHand = null;
        thing.el.classList.remove('running');
      },
    });
    // The dragger listens first, so the tool has already moved.
    s.on('pointermove', () => {
      if (!tool || inHand !== tool) return;
      const to = worksAt(tool);
      rub(last, to);
      last = to;
    });

    (async () => {
      await s.sleep(300);
      wash(s.choice);
    })();
  },
};
