// Gemmeleg (hide and seek): animals peek out of hiding spots in a garden and
// the voice asks for them one at a time.

import { animals, hideSeek } from '../data.js';
import { garden, gardenPicture, animalArt, peekPicture, spotGeo, toScene, PEEK, EARS } from '../art.js';
import { bop, chime } from '../sound.js';
import { shuffle, replay } from '../util.js';

const HINT_AFTER = 9000; // quiet time before the question is repeated
const MAX_HINTS = 3;     // after this the game stays quiet until a tap
const MOVES = ['hint', 'peek', 'wiggle', 'cheer'];

export default {
  name: 'Gemmeleg',

  tile: () =>
    `<svg viewBox="1220 505 420 420"><rect x="1220" y="505" width="420" height="420" fill="#c9ecff"/>` +
    `<rect x="1220" y="800" width="420" height="125" fill="#8fd16f"/>${peekPicture()}</svg>`,

  choices: hideSeek.choices,
  picture: (choice) => gardenPicture(choice.garden),

  play(s) {
    const { svg } = s;
    const { rounds } = s.choice;
    svg.innerHTML = garden(s.choice.garden);

    const spotEl = (id) => svg.querySelector(`.spot[data-spot="${id}"]`);
    const slotOf = (id) => spotEl(id).querySelector('.slot');
    const animalOf = (id) => spotEl(id).querySelector('.animal');

    for (const [id, geo] of Object.entries(spotGeo)) {
      // The direction an animal moves when it hops or peeks a little further out.
      slotOf(id).style.setProperty('--nx', geo.side ? 1 : 0);
      slotOf(id).style.setProperty('--ny', geo.side ? 0 : -1);
    }

    // Where an animal's head is: 'away' (gone), 'hidden' (peeking) or 'found'.
    // In a round with earsOnly the hidden animals duck lower.
    function pose(spotId, animalId, where) {
      const geo = spotGeo[spotId];
      const duck = rounds[round].earsOnly;
      if (geo.side) {
        if (where === 'found') return [geo.edge + 100, geo.y, 0];
        return [geo.edge - (where === 'away' ? 70 : duck ? 42 : 2), geo.y, 10];
      }
      if (where === 'found') return [geo.x, geo.edge - 78, 0];
      return [geo.x, geo.edge - (duck ? EARS : PEEK)[animalId] + (where === 'away' ? 70 : 0), 0];
    }

    function place(spotId, animalId, where) {
      const [x, y, turn] = pose(spotId, animalId, where);
      const slot = slotOf(spotId);
      slot.style.transform = `translate(${x}px, ${y}px) rotate(${turn}deg)`;
      slot.classList.toggle('away', where === 'away');
    }

    const nudge = (spotId, move) => replay(animalOf(spotId), move, MOVES);

    function wobble(spotId) {
      for (const part of spotEl(spotId).querySelectorAll('.back, .cover')) replay(part, 'wobble');
    }

    let round = 0;     // index into the rounds
    let hiding;        // spot id -> { animal, found }
    let queue;         // animals still to be asked for in this round
    let target;        // the animal being asked for now
    let asking = false; // true while waiting for a tap; otherwise taps only wobble
    let hints = 0;
    let idleTimer;

    async function startRound() {
      asking = false;
      const picks = shuffle(animals.map((animal) => animal.id)).slice(0, rounds[round].hide);
      const places = shuffle(hideSeek.spots.map((spot) => spot.id)).slice(0, picks.length);
      hiding = new Map();
      picks.forEach((animal, i) => {
        hiding.set(places[i], { animal, found: false });
        const el = animalOf(places[i]);
        el.setAttribute('class', 'animal');
        el.style.setProperty('--blink', `${(Math.random() * 4).toFixed(1)}s`);
        el.innerHTML = animalArt[animal]();
        place(places[i], animal, 'away');
      });
      await s.sleep(80);
      for (const [spot, { animal }] of hiding) place(spot, animal, 'hidden');
      await s.sleep(650);
      queue = shuffle(picks);
      askNext();
    }

    async function askNext() {
      target = queue.shift();
      hints = 0;
      asking = true;
      if (await s.say(`hvor-${target}`)) waitForTap();
    }

    function waitForTap() {
      s.cancel(idleTimer);
      if (hints >= MAX_HINTS) return;
      idleTimer = s.later(async () => {
        if (!asking) return;
        hints++;
        const spot = [...hiding].find(([, here]) => here.animal === target)[0];
        nudge(spot, 'hint');
        if (await s.say(`hvor-${target}`)) waitForTap();
      }, HINT_AFTER);
    }

    function tap(spotId) {
      if (!asking) { wobble(spotId); return; }

      s.cancel(idleTimer);
      hints = 0;
      const here = hiding.get(spotId);
      if (!here) {
        wobble(spotId);
        bop();
        waitForTap();
      } else if (here.animal === target) {
        found(spotId, here);
      } else {
        nudge(spotId, here.found ? 'wiggle' : 'peek');
        s.say(`hov-${here.animal}`, `hvor-${target}`).then((finished) => finished && waitForTap());
      }
    }

    async function found(spotId, here) {
      asking = false;
      here.found = true;
      place(spotId, here.animal, 'found');
      const [x, y] = pose(spotId, here.animal, 'found');
      s.sparkle(...toScene(spotId, x, y));
      chime();
      s.later(() => nudge(spotId, 'cheer'), 500);
      await s.sleep(300);
      await s.say(s.praise(), `fandt-${here.animal}`, `sted-${spotId}`);
      await s.sleep(400);
      if (queue.length) return askNext();

      await s.sleep(300);
      for (const [spot, { animal }] of hiding) place(spot, animal, 'away');
      await s.sleep(650);
      round++;
      if (round === rounds.length) return s.finale('gem-slut');
      await s.say('gem-igen');
      startRound();
    }

    s.on('pointerdown', (event) => {
      const spot = event.target.closest('[data-spot]');
      if (spot) tap(spot.dataset.spot);
    });

    (async () => {
      await s.sleep(300);
      await s.say('gem-intro');
      startRound();
    })();
  },
};
