// What happens when the child gives an animal something: it eats it, or it
// says no and the thing glides back. `thing` is a thing for the dragger and
// `animal` the element that is drawn with the class `animal`.

import { goHome, moveTo } from './drag.js';
import { bop } from './sound.js';
import { replay } from './util.js';

// The food goes to the mouth at x, y and is gone after a few bites. Its
// drawing must be in a group with the class `bite`.
export async function eat(s, thing, animal, x, y) {
  moveTo(thing, x, y);
  await s.sleep(350);
  thing.el.querySelector('.bite').classList.add('eaten');
  replay(animal, 'cheer', ['dealt', 'hint', 'wiggle']);
  await s.sleep(700);
  thing.el.remove();
}

export function refuse(thing, animal) {
  replay(animal, 'wiggle', ['dealt', 'hint', 'cheer']);
  bop();
  goHome(thing);
}
