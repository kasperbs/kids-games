// Celebrations drawn on top of a game: stars, confetti and the animals in a row.

import { animals } from './data.js';
import { animalArt, SIZE, SCALE, star } from './art.js';

const SVG = 'http://www.w3.org/2000/svg';

// A layer on top of the game. It is made the first time it is needed.
function layer(svg, name) {
  let found = svg.querySelector(`:scope > .${name}`);
  if (!found) {
    found = document.createElementNS(SVG, 'g');
    found.setAttribute('class', `${name} over`);
    svg.append(found);
  }
  return found;
}

function add(parent, markup, lifetime) {
  const group = document.createElementNS(SVG, 'g');
  group.innerHTML = markup;
  parent.append(group);
  setTimeout(() => group.remove(), lifetime);
  return group;
}

// A burst of stars around a point in the scene.
export function sparkle(svg, x, y, size = 1) {
  const stars = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2 + 0.3;
    const reach = i % 2 ? 190 : 120;
    const dx = Math.round(Math.cos(angle) * reach);
    const dy = Math.round(Math.sin(angle) * reach * 0.85);
    return `<path class="spark ${i % 2 ? 'pink' : ''}" d="${star}" style="--dx:${dx}px;--dy:${dy}px"/>`;
  }).join('');
  add(layer(svg, 'sparks'), stars, 1200).setAttribute('transform', `translate(${x} ${y}) scale(${SCALE * size})`);
}

// Bits that fly off a point in the scene, fall to the floor and burst there.
export function splash(svg, x, y, { color, count, floor }) {
  const bits = Array.from({ length: count }, () => {
    const dx = Math.round((Math.random() - 0.5) * 420);
    const up = Math.round(30 + Math.random() * 130);
    const fall = Math.round(floor - y + Math.random() * 50);
    const r = Math.round(9 + Math.random() * 13);
    return `<ellipse class="drip" rx="${r}" ry="${Math.round(r * 1.15)}" fill="${color}" ` +
      `style="--dx:${dx}px;--up:${-up}px;--fall:${fall}px;--t:${(0.7 + Math.random() * 0.4).toFixed(2)}s"/>`;
  }).join('');
  add(layer(svg, 'splashes'), bits, 1200).setAttribute('transform', `translate(${Math.round(x)} ${Math.round(y)})`);
}

const COLORS = ['#ff8fb3', '#ffd95a', '#74c24e', '#84aed1', '#ff9f43', '#b79cf0'];

// Paper bits falling down over the whole scene.
export function confetti(svg) {
  const bits = Array.from({ length: 48 }, (_, i) => {
    const x = Math.round(Math.random() * SIZE[0]);
    const fall = (2.2 + Math.random() * 1.6).toFixed(2);
    const wait = (Math.random() * 1.2).toFixed(2);
    const spin = Math.round(360 + Math.random() * 720) * (i % 2 ? 1 : -1);
    return `<rect class="bit" x="${x}" y="-60" width="26" height="14" rx="4" fill="${COLORS[i % COLORS.length]}" style="--t:${fall}s;--d:${wait}s;--r:${spin}deg"/>`;
  }).join('');
  add(layer(svg, 'confetti'), bits, 5500);
}

// All the animals hopping in a row, over a soft white veil.
export function lineUp(svg) {
  const gap = (SIZE[0] - 400) / (animals.length - 1);
  const headY = SIZE[1] - 120 - 174 * SCALE;
  layer(svg, 'finale').innerHTML =
    `<rect class="veil" x="-4000" y="-4000" width="10000" height="10000"/>` +
    animals.map(({ id }, i) =>
      `<g transform="translate(${200 + i * gap} ${headY}) scale(${SCALE})"><g class="animal cheer" style="--blink:${i * 0.6}s;animation-delay:${i * 0.12}s">${animalArt[id]()}</g></g>`).join('');
}
