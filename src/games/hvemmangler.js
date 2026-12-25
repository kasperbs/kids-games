// Hvem mangler? (who is missing): some animals stand in a row, a curtain
// comes down, and when it goes up again one of them has left.

import { animals, missing } from '../data.js';
import { animalArt, blankCard, curtain, headCard, room, SIZE } from '../art.js';
import { makeChooser } from '../choices.js';
import { chime } from '../sound.js';
import { shuffle, replay } from '../util.js';

const BIG = 1.15;        // how much bigger the animals are than they are drawn
const ROW_Y = 300;       // the height of the row (middle of the head)
const CURTAIN = 640;     // how far down the curtain reaches when it is closed
const UP = -CURTAIN - 80; // how far it is pulled up when it is open
const CHOICES_Y = 765;
const CHOICE_SIZE = 0.62;

export default {
  name: 'Hvem mangler?',

  tile: () =>
    `<svg viewBox="0 0 420 420"><rect width="420" height="420" fill="#ffd9d6"/>` +
    `<g transform="translate(105 205) scale(.62)">${animalArt.mus()}</g>` +
    `<g transform="translate(210 215) scale(.42)">${blankCard()}</g>` +
    `<g transform="translate(318 205) scale(.62)">${animalArt.fro()}</g></svg>`,

  play(s) {
    const { svg } = s;
    const rounds = missing.levels[s.level];
    svg.innerHTML = room('#fff1cf', '#e8c98e', 560) +
      // The curtain is wider than the scene, so it also covers the edges of a wide screen.
      `<g class="row"></g><g class="drape" style="transform: translateY(${UP}px)">` +
      `<g transform="translate(-1000 0)">${curtain(SIZE[0] + 2000, CURTAIN)}</g></g>` +
      `<g class="choices"></g>`;
    const row = svg.querySelector('.row');
    const drape = svg.querySelector('.drape');
    const chooser = makeChooser(s, svg.querySelector('.choices'), CHOICES_Y, CHOICE_SIZE);

    let round = 0;

    // Draws the animals side by side around the middle. `fresh` pops them in.
    function line(ids, fresh) {
      row.innerHTML = ids.map((id, i) => {
        const x = SIZE[0] / 2 + (i - (ids.length - 1) / 2) * 330;
        return `<g class="stands" data-animal="${id}" transform="translate(${x} ${ROW_Y}) scale(${BIG})">` +
          `<g class="animal ${fresh ? 'dealt' : ''}" style="--i:${i};--blink:${(i * 0.9) % 4}s">${animalArt[id]()}</g></g>`;
      }).join('');
    }

    async function moveCurtain(down) {
      drape.style.transform = `translateY(${down ? 0 : UP}px)`;
      await s.sleep(750);
    }

    async function question() {
      const everyone = shuffle(animals.map((animal) => animal.id));
      const shown = everyone.slice(0, rounds[round]);
      const others = everyone.slice(shown.length);
      const gone = shown[Math.floor(Math.random() * shown.length)];
      const stays = shown.filter((id) => id !== gone);

      line(shown, true);
      await s.say(round === 0 ? 'mangl-intro' : 'mangl-se');
      await s.sleep(1200 + shown.length * 350); // time to look at them

      await moveCurtain(true);
      line(stays, false);
      await moveCurtain(false);

      // The cards show the one that left and animals that were never there.
      // If too few were never there, one that is still standing fills in.
      const wrong = [...others, ...shuffle(stays)].slice(0, 2);
      const options = shuffle([gone, ...wrong]).map((id) => ({ key: id, markup: headCard(id) }));
      s.say('mangl-hvem');
      await chooser.ask(options, gone, ['mangl-hvem']);

      chooser.clear();
      line([...stays, gone], false);
      const back = row.lastElementChild.querySelector('.animal');
      replay(back, 'dealt');
      s.later(() => replay(back, 'cheer', ['dealt']), 450);
      chime();
      s.sparkle(SIZE[0] / 2 + ((shown.length - 1) / 2) * 330, ROW_Y);
      await s.say(s.praise(), `var-${gone}`);
      await s.sleep(600);

      row.classList.add('gone');
      await s.sleep(450);
      row.innerHTML = '';
      row.classList.remove('gone');
      round++;
      if (round === rounds.length) return s.finale('mangl-slut');
      question();
    }

    (async () => {
      await s.sleep(300);
      question();
    })();
  },
};
