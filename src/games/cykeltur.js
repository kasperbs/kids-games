// Cykeltur (bike ride): an animal cycles home along a path, and the child
// steers it between the lanes with a finger. Puddles and stones only make it
// wobble, and apples are collected in the basket.

import { biking } from '../data.js';
import { animalArt, bikeBack, bikeFront, bikeWheel, bush, countryside, foodArt, hedgehog, house, puddle, roadside, stone, tree, SIZE } from '../art.js';
import { scenePoint } from '../drag.js';
import { splash } from '../effects.js';
import { makePrompter } from '../prompter.js';
import { bop, chime, crunch } from '../sound.js';
import { replay } from '../util.js';

const RIDER_X = 470;                       // the bike stays here and the world moves past it
const lanes = [520, 670, 820];             // where the wheels touch the ground in each lane
const WHEEL = 50;                          // the radius of a wheel
const WHEELS = [-98, 98];
const FIRST = 7;                           // seconds before the first thing on the path
const LAST = 6;                            // seconds without anything before home
const NEARLY = 9;                          // seconds before home when the voice says so
const FAR = 0.4;                           // how fast the trees move compared with the path
const TOUCH_Y = 65;                        // this far apart, up or down, is still riding into it

// What can be on the path. half: half its width.
const THINGS = {
  puddle: { draw: puddle, half: 105 },
  stone: { draw: stone, half: 60 },
  hedgehog: { draw: hedgehog, half: 230 }, // it sees the bike coming and leaps aside
  apple: { draw: () => `<g transform="translate(0 -50) scale(.85)">${foodArt.aeble()}</g>`, half: 60 },
};

// An animal on a bike that stands still.
const onBike = (animal) => WHEELS.map((x) => `<g transform="translate(${x} ${-WHEEL})">${bikeWheel()}</g>`).join('') +
  `${bikeBack()}<g transform="translate(-14 -214) scale(.95)">${animalArt[animal]()}</g>${bikeFront()}`;

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export default {
  name: 'Cykeltur',

  tile: () => `<svg viewBox="0 0 420 420"><rect width="420" height="420" fill="#c9ecff"/><rect y="250" width="420" height="170" fill="#8fd16f"/><rect y="295" width="420" height="95" fill="#ecd9b0"/>` +
    `<g transform="translate(205 372) scale(.92)">${onBike('raev')}</g></svg>`,

  choices: biking.choices,
  picture: ({ animal }) =>
    `<svg viewBox="-300 -410 621 420"><rect x="-300" y="-410" width="621" height="420" fill="#c9ecff"/><rect x="-300" y="-110" width="621" height="120" fill="#8fd16f"/><rect x="-300" y="-70" width="621" height="80" fill="#ecd9b0"/>` +
    `<g transform="translate(-10 -8)">${onBike(animal)}</g></svg>`,

  play(s) {
    const { svg } = s;
    const { animal, speed, every, hedgehogs } = s.choice;
    const length = speed * biking.seconds;
    const rider = { y: lanes[2], lane: 2 };

    // One thing in the way at a time, so there is always a free lane, and an
    // apple in another lane halfway to the next.
    const things = [];
    for (let time = FIRST, n = 1; time < biking.seconds - LAST; time += every, n++) {
      const lane = Math.floor(Math.random() * lanes.length);
      const crossing = hedgehogs && n % 4 === 0;
      things.push({ type: crossing ? 'hedgehog' : pick(['puddle', 'puddle', 'stone']), at: speed * time, y: lanes[crossing ? 0 : lane], crossing });
      things.push({ type: 'apple', at: speed * (time + every / 2), y: lanes[(lane + 1) % lanes.length] });
    }

    const farLength = length * FAR + SIZE[0];
    const scenery = Array.from({ length: Math.ceil(farLength / 430) }, (_, i) => (i % 3 === 1 ? bush : tree)(i * 430 + 120, 418));
    svg.innerHTML = countryside() + `<g class="far">${scenery.join('')}</g>` +
      `<g class="world">${roadside(length + SIZE[0], lanes)}${house(RIDER_X + length + 560, 425)}` +
      things.map(({ type, at, y }) =>
        `<g class="thing" data-type="${type}" transform="translate(${Math.round(RIDER_X + at)} ${y})"><g class="shake">${THINGS[type].draw()}</g></g>`).join('') +
      `</g><g class="rider"><g class="bike">` +
      WHEELS.map((x) => `<g transform="translate(${x} ${-WHEEL})"><g class="wheel">${bikeWheel()}</g></g>`).join('') +
      `${bikeBack()}<g transform="translate(-14 -214) scale(.95)"><g class="animal">${animalArt[animal]()}</g></g>` +
      `<g class="basket-apples"></g>${bikeFront()}</g></g>`;

    const [far, world, riderEl, bike] = ['.far', '.world', '.rider', '.bike'].map((name) => svg.querySelector(name));
    const wheels = svg.querySelectorAll('.wheel');
    const basket = svg.querySelector('.basket-apples');
    world.querySelectorAll('.thing').forEach((el, i) => { things[i].el = el; });

    let distance = 0;
    let ridden = 0;      // seconds
    let collected = 0;
    let saidNearly = false;

    const prompter = makePrompter(s, {
      clip: () => 'cykel-styr',
      nudge: () => replay(svg.querySelector('.rider .animal'), 'hint'),
    });

    function steer(event) {
      const [, y] = scenePoint(svg, event);
      const distances = lanes.map((lane) => Math.abs(lane - 60 - y)); // a finger aims at the bike, not at the ground
      rider.lane = distances.indexOf(Math.min(...distances));
      prompter.stop(); // the child knows how to steer
    }
    s.on('pointerdown', (event) => { svg.setPointerCapture(event.pointerId); steer(event); });
    s.on('pointermove', (event) => { if (event.buttons) steer(event); });

    function meet(thing) {
      thing.met = true;
      thing.el.classList.add('met');
      if (thing.type === 'apple') {
        crunch();
        thing.el.remove();
        const place = collected++;
        // In rows of three; a full basket stays full.
        if (place < 9) {
          basket.insertAdjacentHTML('afterbegin',
            `<g transform="translate(${134 + (place % 3) * 26} ${-158 - Math.floor(place / 3) * 20}) scale(.27)">${foodArt.aeble()}</g>`);
        }
        s.sparkle(RIDER_X + 160, rider.y - 160, 0.5);
        return;
      }
      bop();
      replay(bike, 'wobble');
      if (thing.type === 'puddle') splash(svg, RIDER_X, rider.y - 20, { color: '#7cc4ea', count: 14, floor: rider.y - 10 });
      else if (thing.type === 'stone') replay(thing.el.querySelector('.shake'), 'wobble');
      else {
        // Away from the bike, to the side where there is room.
        const down = thing.y < (lanes[0] + lanes[2]) / 2;
        const shake = thing.el.querySelector('.shake');
        shake.style.setProperty('--leap', `${down ? 165 : -165}px`);
        shake.classList.add('leap');
      }
    }

    const stop = s.frame((seconds) => {
      ridden += seconds;
      const left = length - distance;
      // Rolls off gently, and slows down in front of the house.
      const pace = speed * Math.min(1, 0.15 + ridden / 1.5, Math.max(0.12, left / speed));
      distance = Math.min(length, distance + pace * seconds);

      const before = rider.y;
      rider.y += (lanes[rider.lane] - rider.y) * (1 - Math.exp(-6 * seconds));
      const lean = Math.max(-9, Math.min(9, ((rider.y - before) / seconds) * 0.02)) || 0;

      world.style.transform = `translateX(${-distance}px)`;
      far.style.transform = `translateX(${-distance * FAR}px)`;
      riderEl.style.transform = `translate(${RIDER_X}px, ${rider.y}px) rotate(${lean}deg)`;
      for (const wheel of wheels) wheel.style.transform = `rotate(${(distance / WHEEL) % (2 * Math.PI)}rad)`;

      for (const thing of things) {
        const ahead = thing.at - distance;
        if (thing.crossing && !thing.met && ahead < SIZE[0] - RIDER_X && ahead > -RIDER_X) {
          // The hedgehog walks across the path while it can be seen.
          const share = 1 - (ahead + RIDER_X) / SIZE[0];
          thing.y = lanes[0] + (lanes[2] - lanes[0]) * share;
          thing.el.setAttribute('transform', `translate(${Math.round(RIDER_X + thing.at)} ${Math.round(thing.y)})`);
        }
        if (!thing.met && Math.abs(ahead) < THINGS[thing.type].half && Math.abs(thing.y - rider.y) < TOUCH_Y) meet(thing);
      }

      if (!saidNearly && left < speed * NEARLY) {
        saidNearly = true;
        prompter.stop();
        s.say('cykel-snart');
      }
      if (distance === length) { stop(); arrive(); }
    });

    async function arrive() {
      chime();
      replay(svg.querySelector('.rider .animal'), 'cheer', ['hint']);
      s.sparkle(RIDER_X, rider.y - 260);
      await s.sleep(1500);
      s.finale('cykel-slut');
    }

    prompter.ask('cykel-intro');
  },
};
