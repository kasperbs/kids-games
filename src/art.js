// Every drawing in the game, as SVG text.

import { colours } from './data.js';

// Animals are drawn around (0,0), which is the middle of the head.

// The scene, in drawing units. It is as wide as a phone held sideways.
export const SIZE = [2000, 920];

// Hiding spots and animals are shown this much bigger than they are drawn.
export const SCALE = 1.3;

export const INK = '#2b2118';
const STAR = 'M0 -16 L4.7 -6.5 L15.2 -4.9 L7.6 2.5 L9.4 12.9 L0 8 L-9.4 12.9 L-7.6 2.5 L-15.2 -4.9 L-4.7 -6.5 Z';
export const star = STAR;
const PINK = '#f7b9c6';

export const both = (s) => `${s}<g transform="scale(-1,1)">${s}</g>`;

const eye = (x, y, r = 9) =>
  `<g class="eye"><circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>` +
  `<circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.3}" fill="#fff"/></g>`;

const torso = (fur, line, belly) =>
  both(`<ellipse cx="-26" cy="168" rx="20" ry="10" fill="${fur}" stroke="${line}" stroke-width="3"/>`) +
  `<ellipse cx="0" cy="112" rx="56" ry="62" fill="${fur}" stroke="${line}" stroke-width="3"/>` +
  `<ellipse cx="0" cy="124" rx="34" ry="42" fill="${belly}"/>`;

export const line = (d, color = INK, width = 3) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

// The outlines of each animal's ears and head, without colours. The frog has
// its eyes where the others have ears.
export const shapes = {
  kat: { ears: both('<path d="M-60 -24 L-54 -100 L-6 -54 Z"/>'), head: '<ellipse rx="68" ry="60"/>' },
  hund: { ears: both('<ellipse cx="-64" cy="2" rx="22" ry="50" transform="rotate(12 -64 -40)"/>'), head: '<ellipse rx="66" ry="60"/>', earsInFront: true },
  kanin: { ears: both('<ellipse cx="-24" cy="-104" rx="18" ry="58" transform="rotate(-8 -24 -50)"/>'), head: '<ellipse rx="62" ry="58"/>' },
  mus: { ears: both('<circle cx="-56" cy="-46" r="38"/>'), head: '<ellipse rx="60" ry="56"/>' },
  raev: {
    ears: both('<path d="M-64 -20 L-52 -106 L-4 -52 Z"/>'),
    head: '<path d="M0 -58 C42 -58 74 -32 72 -2 C70 26 30 60 0 64 C-30 60 -70 26 -72 -2 C-74 -32 -42 -58 0 -58 Z"/>',
  },
  fro: { ears: both('<circle cx="-34" cy="-46" r="28"/>'), head: '<ellipse cx="0" cy="6" rx="74" ry="52"/>', earsInFront: true },
};
const painted = (shape, fill, edge) => `<g fill="${fill}" stroke="${edge}" stroke-width="3" stroke-linejoin="round">${shape}</g>`;

// Eyes, nose, mouth and whiskers.
export const faces = {
  kat: () =>
    eye(-26, -6) + eye(26, -6) + `<path d="M-8 12 H8 L0 21 Z" fill="#f48fa6"/>` +
    both(line('M-34 20 L-78 12 M-34 28 L-78 32', '#6f7b88', 2.5)),
  hund: () =>
    eye(-26, -8) + eye(26, -8) + `<path d="M-7 37 Q0 58 7 37 Z" fill="#f48fa6"/>` +
    `<ellipse cx="0" cy="13" rx="13" ry="9" fill="${INK}"/>` + line('M0 22 V32 M-14 32 Q-7 42 0 32 Q7 42 14 32'),
  kanin: () =>
    eye(-22, -6) + eye(22, -6) +
    `<rect x="-6" y="29" width="12" height="11" rx="2" fill="#fff" stroke="#cfc6b6" stroke-width="2"/>` +
    `<ellipse cx="0" cy="13" rx="8" ry="6" fill="#f48fa6"/>` + line('M0 19 V26 M-11 27 Q-5 34 0 26 Q5 34 11 27'),
  mus: () =>
    eye(-22, -6) + eye(22, -6) + `<circle cx="0" cy="18" r="9" fill="#f48fa6"/>` + line('M-10 33 Q0 41 10 33') +
    both(line('M-26 20 L-72 12 M-26 27 L-72 31', '#8f8580', 2.5)),
  raev: () =>
    eye(-27, -12) + eye(27, -12) + `<ellipse cx="0" cy="40" rx="11" ry="8" fill="${INK}"/>` + line('M-8 53 Q0 59 8 53'),
  fro: () =>
    both(`<circle cx="-34" cy="-48" r="19" fill="#fff"/>`) + eye(-34, -48, 10) + eye(34, -48, 10) +
    `<circle cx="-8" cy="0" r="2.5" fill="#2f6e1c"/><circle cx="8" cy="0" r="2.5" fill="#2f6e1c"/>` +
    line('M-44 18 Q0 50 44 18', '#2f6e1c', 4),
};

export const animalArt = {
  kat(body = true) {
    const f = '#9aa5b1', l = '#6f7b88';
    return (body ? torso(f, l, '#eef1f4') : '') +
      painted(shapes.kat.ears, f, l) + both(`<path d="M-50 -44 L-47 -82 L-24 -58 Z" fill="${PINK}"/>`) +
      painted(shapes.kat.head, f, l) +
      line('M0 -57 V-40 M-17 -54 V-42 M17 -54 V-42', l, 5) +
      `<ellipse cx="-13" cy="24" rx="17" ry="13" fill="#fff"/><ellipse cx="13" cy="24" rx="17" ry="13" fill="#fff"/>` +
      faces.kat();
  },

  hund(body = true) {
    const f = '#e9bd78', l = '#b98a45', ear = '#8a5a2b';
    return (body ? torso(f, l, '#f8e8cc') : '') +
      painted(shapes.hund.head, f, l) + painted(shapes.hund.ears, ear, '#6b431d') +
      `<circle cx="26" cy="-8" r="23" fill="${ear}" opacity=".5"/>` +
      `<ellipse cx="0" cy="26" rx="32" ry="24" fill="#fbefd9"/>` +
      faces.hund();
  },

  kanin(body = true) {
    const f = '#fbf8f2', l = '#cfc6b6';
    return (body ? torso(f, l, '#ffffff') : '') +
      painted(shapes.kanin.ears, f, l) + both(`<ellipse cx="-24" cy="-104" rx="8" ry="42" transform="rotate(-8 -24 -50)" fill="${PINK}"/>`) +
      painted(shapes.kanin.head, f, l) +
      both(`<circle cx="-38" cy="18" r="11" fill="${PINK}" opacity=".6"/>`) +
      faces.kanin();
  },

  mus(body = true) {
    const f = '#bdb4b0', l = '#8f8580';
    return (body ? torso(f, l, '#ece6e3') : '') +
      painted(shapes.mus.ears, f, l) + both(`<circle cx="-56" cy="-46" r="24" fill="${PINK}"/>`) +
      painted(shapes.mus.head, f, l) +
      faces.mus();
  },

  raev(body = true) {
    const f = '#ee7d2f', l = '#b9571a', cream = '#fff5e8';
    return (body ? torso(f, l, cream) : '') +
      painted(shapes.raev.ears, f, l) +
      both(`<path d="M-52 -40 L-49 -72 L-26 -54 Z" fill="${cream}"/><path d="M-56 -80 L-52 -106 L-38 -90 Z" fill="#3b2a22"/>`) +
      painted(shapes.raev.head, f, 'none') +
      `<path d="M-72 -2 C-48 4 -24 2 0 24 C24 2 48 4 72 -2 C70 26 30 60 0 64 C-30 60 -70 26 -72 -2 Z" fill="${cream}"/>` +
      painted(shapes.raev.head, 'none', l) +
      faces.raev();
  },

  fro(body = true) {
    const f = '#74c24e', l = '#4a9330';
    return (body ? torso(f, l, '#dcf2bd') : '') +
      painted(shapes.fro.head, f, l) + painted(shapes.fro.ears, f, l) +
      both(`<circle cx="-52" cy="14" r="10" fill="${PINK}" opacity=".55"/>`) +
      faces.fro();
  },
};

// The highest point of each animal (the tips of the ears), and the chin.
export const TOP = { kat: -100, hund: -62, kanin: -164, mus: -86, raev: -106, fro: -76 };
export const CHIN = 64;

// An animal, or a thing drawn at about the same size and place as an animal.
export const figure = (id) => (animalArt[id] ? animalArt[id]() : `<g transform="translate(0 18) scale(1.5)">${thingArt(id)}</g>`);

// The same as a flat, dark shape.
export const silhouette = (id) => figure(id)
  .replace(/fill="(?!none)[^"]*"/g, 'fill="#4a4458"')
  .replace(/stroke="[^"]*"/g, 'stroke="#4a4458"')
  .replace(/ opacity="[^"]*"/g, '');

// How far down the face a hiding animal shows: this point of the animal sits
// on the top edge of its cover, so the ears and eyes peek over.
export const PEEK = { kat: 8, hund: 6, kanin: 8, mus: 8, raev: 2, fro: -22 };

// The same for an animal that ducks, so only its ears show.
export const EARS = { kat: -44, hund: -30, kanin: -66, mus: -50, raev: -48, fro: -40 };

// Where each hiding spot is. Listed back row first: that is the drawing order.
// Each spot is drawn in its own coordinates and then moved into the scene:
//   anchor   - the point of the drawing that stands on the ground
//   at       - where that point is in the scene
//   x, edge  - the animal peeks up over the cover's top edge (y = edge)
//   side     - the animal peeks out past the cover's right edge (x = edge)
//   ground   - nothing of the animal is drawn below this line
//   pad      - extra tap area around the spot, for taps that just miss it
export const spotGeo = {
  toende: { x: 560, edge: 722, ground: 912, anchor: [560, 908], at: [715, 600], pad: [440, 500, 240, 420] },
  hegn: { x: 800, edge: 470, ground: 612, anchor: [800, 612], at: [1130, 600], pad: [605, 250, 390, 375] },
  busk: { x: 1310, edge: 434, ground: 625, anchor: [1320, 625], at: [1620, 600], pad: [1115, 215, 405, 425] },
  trae: { side: true, edge: 320, y: 436, ground: 612, anchor: [254, 612], at: [290, 880], pad: [40, 20, 480, 610] },
  sten: { x: 1040, edge: 747, ground: 908, anchor: [1040, 908], at: [930, 880], pad: [850, 530, 380, 395] },
  kasse: { x: 1430, edge: 716, ground: 908, anchor: [1430, 908], at: [1368, 880], pad: [1262, 500, 336, 425] },
};

const move = (id) => {
  const { anchor, at } = spotGeo[id];
  return `translate(${at[0]} ${at[1]}) scale(${SCALE}) translate(${-anchor[0]} ${-anchor[1]})`;
};

// Turns a point in a spot's own coordinates into a point in the scene.
export function toScene(id, x, y) {
  const { anchor, at } = spotGeo[id];
  return [at[0] + SCALE * (x - anchor[0]), at[1] + SCALE * (y - anchor[1])];
}

const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.11}" fill="#3d7a2c" opacity=".28"/>`;

const spotArt = {
  trae: {
    back: shadow(254, 612, 130),
    cover:
      `<path d="M158 614 Q192 560 190 300 L318 300 Q318 560 350 614 Z" fill="#a17148" stroke="#7d5332" stroke-width="3"/>` +
      line('M228 400 q10 45 0 100 M276 370 q-8 55 4 120', '#7d5332', 4) +
      `<circle cx="150" cy="250" r="92" fill="#58a946"/><circle cx="345" cy="235" r="86" fill="#58a946"/>` +
      `<circle cx="250" cy="180" r="146" fill="#62b34f"/>` +
      `<circle cx="205" cy="130" r="62" fill="#78c562" opacity=".75"/>` +
      [[160, 270], [300, 120], [352, 250], [232, 262]].map(([x, y]) =>
        `<circle cx="${x}" cy="${y}" r="14" fill="#e5533d"/><circle cx="${x - 4}" cy="${y - 5}" r="4" fill="#fff" opacity=".6"/>`).join(''),
  },

  hegn: {
    back: shadow(800, 612, 190),
    cover:
      // An unseen sheet behind the pickets, so a tap in a gap still counts as the fence.
      `<rect x="629" y="472" width="342" height="142" fill="transparent"/>` +
      `<rect x="621" y="506" width="358" height="16" rx="6" fill="#577f9f"/>` +
      `<rect x="621" y="568" width="358" height="16" rx="6" fill="#577f9f"/>` +
      Array.from({ length: 6 }, (_, i) => {
        const x = 629 + i * 58;
        return `<path d="M${x} 614 V484 Q${x} 470 ${x + 14} 470 H${x + 38} Q${x + 52} 470 ${x + 52} 484 V614 Z" fill="#84aed1" stroke="#577f9f" stroke-width="3"/>`;
      }).join(''),
  },

  busk: {
    back: shadow(1320, 624, 180),
    cover:
      `<g clip-path="url(#busk-bund)">` +
      [[1205, 565, 72], [1290, 522, 90], [1382, 532, 86], [1445, 578, 62], [1320, 592, 80]].map(([x, y, r]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="#4f9e45"/>`).join('') +
      `<circle cx="1268" cy="500" r="40" fill="#63b356" opacity=".8"/><circle cx="1395" cy="512" r="32" fill="#63b356" opacity=".8"/>` +
      [[1228, 566], [1338, 552], [1424, 590], [1290, 600]].map(([x, y]) =>
        `<circle cx="${x}" cy="${y}" r="11" fill="#ff9fc0"/><circle cx="${x}" cy="${y}" r="4" fill="#ffe27a"/>`).join('') +
      `</g>`,
  },

  toende: {
    back: shadow(560, 908, 120) +
      `<ellipse cx="560" cy="706" rx="86" ry="18" fill="#5a3d22" stroke="#7d5230" stroke-width="3"/>`,
    cover:
      `<path d="M474 706 A86 18 0 0 0 646 706 Q668 806 646 900 A86 14 0 0 1 474 900 Q452 806 474 706 Z" fill="#b9824c" stroke="#7d5230" stroke-width="3"/>` +
      line('M518 722 Q508 806 518 912 M602 722 Q612 806 602 912', '#7d5230', 3) +
      line('M467 748 A92 17 0 0 0 653 748', '#5c6068', 13) +
      line('M467 862 A92 17 0 0 0 653 862', '#5c6068', 13),
  },

  sten: {
    back: shadow(1040, 906, 185),
    cover:
      `<path d="M880 908 Q866 790 960 760 Q1040 730 1130 765 Q1218 800 1202 908 Z" fill="#aab0b8" stroke="#878e97" stroke-width="3"/>` +
      line('M925 806 Q975 768 1040 762', '#cdd2d8', 11) +
      `<ellipse cx="1152" cy="800" rx="34" ry="13" transform="rotate(27 1152 800)" fill="#7dbb5f"/>` +
      line('M960 860 l22 -18 l14 12 M1100 872 l18 -10', '#878e97', 3),
  },

  kasse: {
    back: shadow(1430, 906, 135) +
      `<path d="M1329 718 L1346 694 H1514 L1531 718 Z" fill="#8a6234"/>`,
    cover:
      `<rect x="1325" y="716" width="210" height="192" rx="6" fill="#dcae6e" stroke="#a8793f" stroke-width="3"/>` +
      `<rect x="1418" y="718" width="24" height="188" fill="#c99a58" opacity=".75"/>` +
      `<path d="M1325 718 L1282 700 L1276 718 L1325 744 Z" fill="#c99a58" stroke="#a8793f" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M1535 718 L1578 700 L1584 718 L1535 744 Z" fill="#c99a58" stroke="#a8793f" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M1372 800 l10 -18 l10 18 l-20 -12 h20 Z" fill="#a8793f" opacity=".7"/>`,
  },
};

const flower = (x, y, color) =>
  `<g transform="translate(${x} ${y}) scale(${SCALE})">` +
  line('M0 0 q-4 22 0 40', '#3d8a2f', 4) +
  [0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-11" r="8" fill="${color}" transform="rotate(${a})"/>`).join('') +
  `<circle r="6" fill="#ffe27a"/></g>`;

const tuft = (x, y) => line(`M${x - 14} ${y} l5 -22 M${x} ${y} l0 -30 M${x + 14} ${y} l-5 -22`, '#5fae45', 6);

const cloud = (x, y, s) =>
  `<g class="cloud" transform="translate(${x} ${y}) scale(${s})"><g>` +
  `<ellipse cx="0" cy="0" rx="90" ry="34" fill="#fff"/><ellipse cx="-40" cy="-22" rx="46" ry="32" fill="#fff"/>` +
  `<ellipse cx="24" cy="-30" rx="56" ry="40" fill="#fff"/></g></g>`;

const HORIZON = 540;

// The garden in summer, in snow and at night.
const LAND = {
  sommer: { sky: '#c9ecff', hills: ['#a9dd8f', '#b7e39a'], ground: '#8fd16f', front: '#84c965' },
  sne: { sky: '#cfe2f1', hills: ['#e6f0f8', '#eef5fb'], ground: '#f8fbfe', front: '#e6f0f8' },
  nat: { sky: '#2f3d6e', hills: ['#3f6d5b', '#3a6554'], ground: '#40735a', front: '#386650' },
};

// Snow, rain and the like. from: x, y and width of the line it falls from.
const falling = (count, draw, slowest, [left, top, width], distance) => Array.from({ length: count }, (_, i) => {
  // Spread evenly, but not in an order the eye can see.
  const x = left + ((i * 0.618) % 1) * width;
  const time = slowest * (0.7 + 0.3 * ((i * 0.37) % 1));
  return `<g transform="translate(${Math.round(x)} ${top})"><g class="falling" style="--fall:${distance}px;--t:${time.toFixed(2)}s;--d:${(-time * ((i * 0.77) % 1)).toFixed(2)}s">${draw(i)}</g></g>`;
}).join('');
const flake = (i) => `<circle r="${7 + (i % 3) * 3}" fill="#fff"/>`;

const landscape = (look) => {
  const { sky, hills, ground, front } = LAND[look];
  const above = {
    sommer: () => `<circle cx="1850" cy="105" r="110" fill="#ffe27a" opacity=".35"/><circle cx="1850" cy="105" r="74" fill="#ffd95a"/>`,
    sne: () => `<circle cx="1850" cy="105" r="74" fill="#fff6d6"/>`,
    nat: () => `<circle cx="1830" cy="115" r="112" fill="#fff3c4" opacity=".16"/><path d="M1862 38 A82 82 0 1 0 1905 158 A66 66 0 0 1 1862 38 Z" fill="#fff3c4"/>` +
      [[320, 90, 1.3], [560, 200, 0.9], [760, 70, 1.1], [980, 190, 1.4], [1180, 80, 0.9], [1370, 210, 1.1], [1560, 90, 1.3], [1660, 260, 0.8], [210, 280, 0.9]]
        .map(([x, y, size]) => `<path d="${STAR}" transform="translate(${x} ${y}) scale(${size})" fill="#fff3c4"/>`).join(''),
  }[look]();
  return `<rect x="-4000" y="-4000" width="10000" height="${4000 + HORIZON + 20}" fill="${sky}"/>` + above +
    (look === 'nat' ? '' : cloud(830, 120, 1.2) + cloud(1400, 95, 0.95) + cloud(1120, 250, 0.7)) +
    `<ellipse cx="420" cy="${HORIZON + 70}" rx="780" ry="180" fill="${hills[0]}"/>` +
    `<ellipse cx="1560" cy="${HORIZON + 80}" rx="880" ry="200" fill="${hills[1]}"/>` +
    `<rect x="-4000" y="${HORIZON}" width="10000" height="5000" fill="${ground}"/>` +
    `<ellipse cx="1000" cy="${SIZE[1] + 40}" rx="1900" ry="150" fill="${front}"/>`;
};

const flowers =
  flower(95, 800, '#ff8fb3') + flower(640, 835, '#ffffff') + flower(1190, 850, '#ffb54d') +
  flower(1650, 760, '#ffffff') + flower(1790, 830, '#ffb54d') + flower(1870, 690, '#b79cf0') +
  flower(1560, 850, '#ff8fb3') +
  tuft(560, 900) + tuft(1700, 880) + tuft(1930, 800) + tuft(1480, 640) + tuft(860, 640) + tuft(30, 660);
const decor = (look) => ({ sommer: flowers, sne: '', nat: `<g opacity=".55">${flowers}</g>` }[look]);

// Snow that lies on the hiding spots, in each spot's own coordinates.
const snowOn = {
  trae: '<path d="M108 122 Q140 30 250 30 Q360 30 392 122 Q350 92 305 114 Q255 84 205 114 Q150 92 108 122 Z" fill="#fff"/>',
  hegn: Array.from({ length: 6 }, (_, i) => `<path d="M${627 + i * 58} 492 Q${627 + i * 58} 462 ${655 + i * 58} 462 Q${683 + i * 58} 462 ${683 + i * 58} 492 Q${655 + i * 58} 482 ${627 + i * 58} 492 Z" fill="#fff"/>`).join(''),
  busk: '<path d="M1210 486 Q1290 408 1365 468 Q1325 460 1292 474 Q1250 462 1210 486 Z M1352 462 Q1400 430 1458 498 Q1425 476 1398 482 Q1375 464 1352 462 Z" fill="#fff"/>',
  toende: '',
  sten: '<path d="M915 796 Q965 738 1040 742 Q1115 746 1172 796 Q1130 780 1092 792 Q1040 770 1000 790 Q955 778 915 796 Z" fill="#fff"/>',
  kasse: '',
};

// The garden with nothing in it, for behind the menu.
export const meadow = () => landscape('sommer') + decor('sommer');

// A plain room: a wall and a floor that starts at height y.
export const room = (wall, floor, y) =>
  `<rect x="-4000" y="-4000" width="10000" height="${4000 + y}" fill="${wall}"/>` +
  `<rect x="-4000" y="${y}" width="10000" height="5000" fill="${floor}"/>`;

// A rabbit peeking out of the box, for the menu. Drawn in the box's own coordinates.
export const peekPicture = () =>
  spotArt.kasse.back +
  `<g transform="translate(${spotGeo.kasse.x} ${spotGeo.kasse.edge - PEEK.kanin})">${animalArt.kanin()}</g>` +
  spotArt.kasse.cover;

export function garden(look) {
  const ids = Object.keys(spotGeo);
  const cuts = ids.map((id) =>
    `<clipPath id="skjul-${id}"><rect x="-400" y="-600" width="2400" height="${spotGeo[id].ground + 600}"/></clipPath>`).join('');
  // The pads lie under all the drawings, so they only catch taps on the background.
  const pads = ids.map((id) => {
    const [x, y, w, h] = spotGeo[id].pad;
    return `<rect class="pad" data-spot="${id}" transform="${move(id)}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  }).join('');
  const places = ids.map((id) =>
    `<g class="spot" data-spot="${id}" transform="${move(id)}">` +
    `<g class="back">${spotArt[id].back}</g>` +
    `<g clip-path="url(#skjul-${id})"><g class="slot away"><g class="animal"></g></g></g>` +
    `<g class="cover">${spotArt[id].cover}${look === 'sne' ? snowOn[id] : ''}</g></g>`).join('');
  return `<defs>${cuts}<clipPath id="busk-bund"><rect x="1100" y="300" width="440" height="326"/></clipPath></defs>` +
    landscape(look) + decor(look) + pads + places +
    (look === 'sne' ? `<g class="over">${falling(26, flake, 9, [0, -30, SIZE[0]], 1000)}</g>` : '');
}

// A corner of the garden, for the list of gardens.
export const gardenPicture = (look) =>
  `<svg viewBox="760 60 1240 840">${landscape(look)}${decor(look)}` +
  ['hegn', 'sten'].map((id) => `<g transform="${move(id)}">${spotArt[id].back}${spotArt[id].cover}${look === 'sne' ? snowOn[id] : ''}</g>`).join('') +
  `<g transform="${move('kasse')}">${peekPicture()}</g></svg>`;

// A small picture for a list to choose from, drawn around its middle: 420 x 284.
export const thumb = (background, content) =>
  `<svg viewBox="-210 -142 420 284"><rect x="-210" y="-142" width="420" height="284" fill="${background}"/>${content}</svg>`;

// ---------- cards ----------

// A card's width and height. Cards are drawn around their middle.
export const CARD = [300, 350];
const [CW, CH] = CARD;

const paper = (fill, edge, more = '') =>
  `<rect x="${-CW / 2}" y="${-CH / 2}" width="${CW}" height="${CH}" rx="30" fill="${fill}" stroke="${edge}" stroke-width="6" ${more}/>`;

// The back of a playing card.
export const cardBack = () =>
  paper('#ff9f43', '#d97a1f') +
  `<rect x="${-CW / 2 + 22}" y="${-CH / 2 + 22}" width="${CW - 44}" height="${CH - 44}" rx="16" fill="none" stroke="#ffd9a8" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round"/>` +
  `<path d="${STAR}" transform="scale(5)" fill="#fff5e8"/>`;

// A card with an animal's head. The head sits in the middle, whatever the length of the ears.
const headCard = (id) =>
  paper('#ffffff', '#e3dccd') +
  `<g transform="translate(0 ${-0.65 * (TOP[id] + CHIN)}) scale(1.3)">${animalArt[id](false)}</g>`;

// A card with a thing on it.
const thingCard = (id) => paper('#ffffff', '#e3dccd') + `<g transform="scale(1.95)">${thingArt(id)}</g>`;
export const faceCard = (id) => (animalArt[id] ? headCard(id) : thingCard(id));

// ---------- food ----------

// Drawn around its middle, about 125 wide.
const apple = () =>
  line('M0 -36 Q0 -54 10 -64', '#7d5332', 7) +
  `<ellipse cx="30" cy="-56" rx="20" ry="10" transform="rotate(-18 30 -56)" fill="#58a946"/>` +
  `<path d="M0 -38 C-20 -56 -62 -48 -62 -4 C-62 36 -30 62 0 52 C30 62 62 36 62 -4 C62 -48 20 -56 0 -38 Z" fill="#e5533d" stroke="#b63a28" stroke-width="4"/>` +
  `<ellipse cx="-34" cy="-14" rx="9" ry="16" transform="rotate(18 -34 -14)" fill="#fff" opacity=".55"/>`;

// What the animals like best. Drawn around the middle, about 120 wide.
export const foodArt = {
  aeble: apple,
  banan: () =>
    `<path d="M-52 -40 C-58 18 -8 62 56 40 Q66 34 60 26 C18 28 -22 8 -30 -46 Q-34 -58 -46 -56 Q-52 -50 -52 -40 Z" fill="#ffe05c" stroke="#d9a520" stroke-width="4" stroke-linejoin="round"/>` +
    line('M-44 -32 C-40 14 0 42 46 36', '#e9b930', 4) + `<path d="M-50 -46 Q-52 -66 -40 -68 L-34 -52 Z" fill="#8a6a2b"/><path d="M52 42 Q66 40 66 30 L58 26 Z" fill="#8a6a2b"/>`,
  gulerod: () =>
    `<g transform="rotate(38)">` + line('M0 -44 Q-22 -60 -20 -80 M0 -44 Q-2 -66 4 -86 M0 -44 Q18 -58 26 -74', '#4f9e45', 10) +
    `<path d="M-24 -34 Q-24 -48 0 -48 Q24 -48 24 -34 Q20 24 2 66 Q0 70 -2 66 Q-20 24 -24 -34 Z" fill="#ff9f43" stroke="#d97a1f" stroke-width="3.5" stroke-linejoin="round"/>` +
    line('M-20 -20 H-4 M20 -4 H6 M-15 12 H-3', '#d97a1f', 4) + `</g>`,
  koedben: () =>
    `<g transform="rotate(-28)"><path d="M-34 -13 C-38 -38 -66 -34 -62 -12 C-60 -4 -58 -3 -56 0 C-58 3 -60 4 -62 12 C-66 34 -38 38 -34 13 H34 C38 38 66 34 62 12 C60 4 58 3 56 0 C58 -3 60 -4 62 -12 C66 -34 38 -38 34 -13 Z" fill="#fffaf0" stroke="#bfae92" stroke-width="4" stroke-linejoin="round"/>` +
    line('M-30 -4 H20', '#e9ddc6', 6) + `</g>`,
  ost: () =>
    `<path d="M-60 6 L34 -42 Q60 -30 60 2 Z" fill="#ffe27a" stroke="#d9a520" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M-60 6 L60 2 V42 H-60 Z" fill="#ffd034" stroke="#d9a520" stroke-width="4" stroke-linejoin="round"/>` +
    [[-34, 24, 9], [-2, 28, 7], [30, 20, 11], [16, -16, 7]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.85}" fill="#e3ad1c"/>`).join(''),
  fisk: () =>
    `<path d="M28 0 L64 -30 Q56 0 64 30 Z" fill="#4f9fd0" stroke="#2f6f9c" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M-14 -30 Q6 -52 22 -24 Z" fill="#4f9fd0" stroke="#2f6f9c" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M-62 2 Q-26 -40 34 -2 Q38 0 34 4 Q-26 42 -62 2 Z" fill="#7cc4ea" stroke="#2f6f9c" stroke-width="4" stroke-linejoin="round"/>` +
    line('M-28 -14 Q-18 0 -28 16 M-6 -12 Q4 0 -6 12 M12 -8 Q20 0 12 9', '#2f6f9c', 3.5) +
    `<circle cx="-42" cy="-3" r="5.5" fill="${INK}"/><circle cx="-40" cy="-5" r="1.8" fill="#fff"/>`,
  flue: () =>
    both(`<ellipse cx="-34" cy="-14" rx="32" ry="17" transform="rotate(24 -34 -14)" fill="#dff1fb" stroke="#7aa9c4" stroke-width="3.5"/>` + line('M-14 22 L-30 34 M-15 34 L-26 48', INK, 4)) +
    `<ellipse cx="0" cy="20" rx="20" ry="30" fill="#4a4a5c" stroke="${INK}" stroke-width="3"/>` + line('M-17 14 H17 M-18 28 H18', '#74748a', 5) +
    `<circle cx="0" cy="-20" r="18" fill="#4a4a5c" stroke="${INK}" stroke-width="3"/>` + both(`<circle cx="-11" cy="-25" r="10" fill="#e5533d"/><circle cx="-13" cy="-28" r="3" fill="#fff"/>`),
  baer: () =>
    line('M0 -56 Q-24 -30 -28 0 M0 -56 Q20 -30 28 -4 M0 -56 Q2 -20 0 16', '#4f9e45', 6) +
    `<path d="M0 -54 Q26 -76 50 -56 Q28 -38 0 -54 Z" fill="#62b34f" stroke="#3d8a2f" stroke-width="3" stroke-linejoin="round"/>` +
    [[-30, 10], [30, 6], [0, 34]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="24" fill="#d8345f" stroke="#9c1f41" stroke-width="3.5"/><circle cx="${x - 8}" cy="${y - 9}" r="6" fill="#fff" opacity=".6"/>`).join(''),
};

// A checked picnic blanket.
export const blanket = (x, y, width, height) => {
  const step = 90;
  const stripes = (length, from) => Array.from({ length: Math.ceil(length / step / 2) }, (_, i) => from + i * step * 2);
  return `<clipPath id="taeppe"><rect x="${x}" y="${y}" width="${width}" height="${height}" rx="36"/></clipPath><g clip-path="url(#taeppe)">` +
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#fff8f0"/>` +
    stripes(width, x).map((at) => `<rect x="${at}" y="${y}" width="${step}" height="${height}" fill="#ff8fa3" opacity=".3"/>`).join('') +
    stripes(height, y).map((at) => `<rect x="${x}" y="${at}" width="${width}" height="${step}" fill="#ff8fa3" opacity=".3"/>`).join('') +
    `</g><rect x="${x}" y="${y}" width="${width}" height="${height}" rx="36" fill="none" stroke="#e8788d" stroke-width="7"/>`;
};

// What is left when it has been eaten, drawn from its foot at (0,0).
const appleCore = () =>
  line('M0 -60 Q0 -72 7 -80', '#7d5332', 5) +
  `<path d="M-24 -58 Q0 -70 24 -58 Q4 -32 26 -2 H-26 Q-4 -32 -24 -58 Z" fill="#fff3cf" stroke="#d8b676" stroke-width="3" stroke-linejoin="round"/>` +
  `<path d="M-25 -58 Q0 -71 25 -58 L18 -51 Q0 -60 -18 -51 Z" fill="#e5533d"/>` +
  `<ellipse cx="0" cy="-31" rx="3.5" ry="6" fill="#7d5332"/>`;

export const leftovers = {
  aeble: appleCore,
  banan: () => `<path d="M0 -58 C-6 -40 -34 -30 -40 -6 C-28 -14 -14 -14 -8 -4 C-4 -14 6 -14 10 -4 C16 -14 30 -14 40 -4 C36 -30 10 -40 8 -58 Z" fill="#ffe05c" stroke="#d9a520" stroke-width="3" stroke-linejoin="round"/><path d="M-2 -56 h12 v-9 h-10 Z" fill="#8a6a2b"/>`,
  gulerod: () => line('M0 -26 Q-16 -46 -14 -66 M2 -26 Q2 -50 6 -70 M4 -26 Q18 -42 24 -58', '#4f9e45', 8) + `<path d="M-19 -26 Q0 -36 21 -26 L15 -2 H-13 Z" fill="#ff9f43" stroke="#d97a1f" stroke-width="3" stroke-linejoin="round"/>`,
};

// A bowl, drawn around the middle of its rim, with something in it or empty.
export const bowl = (content = '') =>
  `<ellipse rx="66" ry="15" fill="#2f6f9c"/>` +
  `<g transform="translate(0 8)">${content}</g>` +
  `<path d="M-66 0 A66 15 0 0 0 66 0 Q62 44 34 48 H-34 Q-62 44 -66 0 Z" fill="#5fb0e5" stroke="#2f6f9c" stroke-width="3" stroke-linejoin="round"/>`;

// A basket in two halves, so that things can lie in it. Drawn around the
// middle of its rim, `width` wide and reaching 110 down.
export const basketBack = (width) =>
  `<rect x="${-width / 2}" y="-26" width="${width}" height="60" rx="26" fill="#8a5f34"/>`;
export const basketFront = (width) => {
  const half = width / 2;
  const count = Math.floor((width - 60) / 40) + 1;
  const straws = Array.from({ length: count }, (_, i) => `M${(i - (count - 1) / 2) * 40} 22 V100`).join(' ');
  return `<path d="M${-half} 0 H${half} L${half - 24} 96 Q${half - 27} 110 ${half - 44} 110 H${-half + 44} Q${-half + 27} 110 ${-half + 24} 96 Z" fill="#c98f52" stroke="#8a5f34" stroke-width="4"/>` +
    line(straws, '#a8733c', 6) + line(`M${-half + 14} 62 H${half - 14}`, '#a8733c', 6) +
    `<rect x="${-half - 8}" y="-10" width="${width + 16}" height="30" rx="15" fill="#dba766" stroke="#8a5f34" stroke-width="4"/>`;
};

// A basket with n pieces of a food to count, in two rows. It takes up a card's space.
export const basketPicture = (n, food) => {
  const front = Math.ceil(n / 2);
  const piecesInRow = (count, y) => Array.from({ length: count }, (_, i) =>
    `<g transform="translate(${(i - (count - 1) / 2) * 68} ${y}) scale(.52)">${foodArt[food]()}</g>`).join('');
  return `<rect x="${-CW / 2}" y="${-CH / 2}" width="${CW}" height="${CH}" fill="transparent"/>` +
    line('M-128 60 C-128 -205 128 -205 128 60', '#a8733c', 14) +
    `<g transform="translate(0 60)">${basketBack(280)}</g>` +
    piecesInRow(n - front, -48) + piecesInRow(front, 18) +
    `<g transform="translate(0 60)">${basketFront(280)}</g>`;
};

// ---------- washing ----------

// The middle of the left ear. The frog has none.
const EAR = { kat: [-42, -64], hund: [-73, 4], kanin: [-31, -103], mus: [-56, -46], raev: [-43, -64] };

// Where an animal gets dirty, in its own coordinates: six big spots or ten
// small ones, in the order ears, face, tummy, feet. rx and ry are half the
// width and height. All animals have the same body, so only the head differs.
export function dirtSpots(id, small) {
  const spot = (part, rx, ry = rx) => ([x, y]) => ({ part, x, y, rx, ry });
  const ear = EAR[id];
  const ears = ear ? [ear, [-ear[0], ear[1]]] : [];
  const feet = [[-30, 166], [30, 166]];
  // An animal without ears has those two spots on its face and tummy.
  const face = small
    ? [[0, -30], [-42, 20], [40, 22], ...(ear ? [] : [[0, 38]])]
    : [[38, 22], ...(ear ? [] : [[-44, 10]])];
  const tummy = small
    ? [[-24, 92], [26, 100], [-6, 132], ...(ear ? [] : [[30, 134]])]
    : ear ? [[0, 112]] : [[-26, 88], [24, 130]];
  return [
    ...ears.map(spot('oerer', small ? 15 : 20)),
    ...face.map(spot('ansigt', small ? 17 : 25, small ? 15 : 22)),
    ...tummy.map(spot('mave', small ? 18 : 30, small ? 16 : 26)),
    ...feet.map(spot('foedder', small ? 18 : 24, small ? 12 : 15)),
  ];
}

export const mud = ({ rx, ry }) =>
  `<g transform="scale(${rx / 30} ${ry / 30})">` +
  `<path d="M-28 -8 C-30 -26 -10 -33 0 -26 C14 -36 32 -22 28 -6 C38 8 24 28 8 24 C0 34 -20 32 -22 18 C-36 14 -36 -2 -28 -8 Z" fill="#6b4424" stroke="#4a2c13" stroke-width="3"/>` +
  `<path d="M-14 -14 Q-4 -20 6 -16" fill="none" stroke="#9a6c43" stroke-width="5" stroke-linecap="round"/>` +
  `<circle cx="10" cy="8" r="4" fill="#4a2c13"/><circle cx="-10" cy="10" r="3" fill="#4a2c13"/></g>`;

// A soap bubble with a radius of 1.
export const bubble = () =>
  `<circle r="1" fill="#dff4ff" fill-opacity=".65" stroke="#6fb7dd" stroke-width=".07"/>` +
  `<path d="M-.62 -.2 A.66 .66 0 0 1 -.15 -.64" fill="none" stroke="#fff" stroke-width=".17" stroke-linecap="round"/>` +
  `<circle cx=".42" cy=".45" r=".1" fill="#ffc2dd"/>`;

export const foam = () =>
  [[-17, 5, 17], [16, 7, 18], [-7, -12, 17], [13, -11, 14], [0, 13, 15]].map(([x, y, r]) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#a9cfe4" stroke-width="2.5"/>`).join('') +
  `<circle r="15" fill="#fff"/><circle cx="-10" cy="-14" r="4" fill="#d5ecf7"/><circle cx="14" cy="5" r="5" fill="#d5ecf7"/>`;

export const waterDrop = () =>
  `<path d="M0 -20 C6 -8 13 -1 13 8 A13 13 0 0 1 -13 8 C-13 -1 -6 -8 0 -20 Z" fill="#8fd0f0" stroke="#4a9fce" stroke-width="2.5" stroke-linejoin="round"/>` +
  `<path d="M-7 8 A7 7 0 0 0 -1 15" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;

// The tools are drawn around their middle. What has the class `flow` shows
// only while the tool is in the hand.
export const sponge = () =>
  `<rect x="-98" y="-58" width="196" height="116" rx="34" fill="#ffd34f" stroke="#dba21f" stroke-width="5"/>` +
  `<path d="M-95 14 H95 V24 Q95 55 64 55 H-64 Q-95 55 -95 24 Z" fill="#8fd16f"/>` +
  [[-62, -28, 9], [-22, -14, 7], [14, -34, 10], [52, -16, 8], [-44, -2, 5], [74, -36, 5], [30, -4, 5]].map(([x, y, r]) =>
    `<ellipse cx="${x}" cy="${y}" rx="${r * 1.3}" ry="${r}" fill="#e9b430"/>`).join('') +
  `<g class="flow">${[[-88, 52, 22], [-52, 66, 26], [-10, 60, 22], [30, 68, 27], [72, 56, 24], [98, 34, 16], [-104, 26, 15]].map(([x, y, r]) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#a9cfe4" stroke-width="3"/>`).join('')}</g>`;

export const towel = () =>
  line(Array.from({ length: 10 }, (_, i) => `M${-81 + i * 18} 104 V122`).join(' '), '#3f86b5', 7) +
  `<path d="M-92 -98 Q-46 -110 0 -100 Q46 -90 92 -102 V100 Q46 112 0 102 Q-46 94 -92 106 Z" fill="#6fb7dd" stroke="#3f86b5" stroke-width="5" stroke-linejoin="round"/>` +
  line('M-88 48 Q-46 36 0 44 Q46 54 88 42', '#fff', 14) + line('M-88 74 Q-46 62 0 70 Q46 80 88 68', '#fff', 7) +
  line('M-40 -94 Q-34 -40 -42 20 M36 -88 Q42 -30 34 26', '#5aa3cb', 6);

export const shower = () =>
  `<g class="flow pour">${line('M-60 50 L-72 200 M-30 54 L-36 215 M0 56 V222 M30 54 L36 215 M60 50 L72 200', '#5fb0e5', 9)}</g>` +
  line('M10 -20 Q50 -90 120 -96', '#5c6b7a', 34) + line('M10 -20 Q50 -90 120 -96', '#b9c5d0', 24) +
  `<path d="M-52 -4 Q-46 -48 0 -48 Q46 -48 52 -4 Z" fill="#b9c5d0" stroke="#5c6b7a" stroke-width="5" stroke-linejoin="round"/>` +
  `<rect x="-82" y="-8" width="164" height="38" rx="19" fill="#dfe6ec" stroke="#5c6b7a" stroke-width="5"/>`;

// A tiled wall, a tub and a mat to stand on.
export const bathroom = () => {
  const tiles = Array.from({ length: 29 }, (_, i) => `M${-1000 + i * 140} -1010 V680`).join(' ') +
    Array.from({ length: 13 }, (_, i) => `M-1000 ${-1000 + i * 140} H3000`).join(' ');
  return room('#cfeaf4', '#e8d9c0', 680) + line(tiles, '#e6f5fa', 6) +
    `<rect x="-4000" y="668" width="10000" height="24" fill="#a9d3e2"/>` +
    `<ellipse cx="650" cy="800" rx="46" ry="26" fill="#e0a83c"/><ellipse cx="1350" cy="800" rx="46" ry="26" fill="#e0a83c"/>` +
    `<path d="M470 500 H1530 Q1530 800 1350 800 H650 Q470 800 470 500 Z" fill="#ffc9d6" stroke="#e79bb0" stroke-width="6"/>` +
    `<rect x="440" y="474" width="1120" height="46" rx="23" fill="#ffe1e8" stroke="#e79bb0" stroke-width="6"/>` +
    `<ellipse cx="1000" cy="856" rx="330" ry="46" fill="#7cc4a4"/><ellipse cx="1000" cy="852" rx="290" ry="34" fill="#9ad8bc"/>`;
};

// ---------- clothes ----------

const YELLOW = ['#ffd034', '#cf9a10'];
const boot = (shape, more = '') => both(`<g stroke-width="3" stroke-linejoin="round">${shape}</g>${more}`);

// Drawn around the point where the piece sits on the body (see `fit`).
export const clothesArt = {
  regnhat: () =>
    `<path d="M-40 2 C-42 -62 42 -62 40 2 Z" fill="${YELLOW[0]}" stroke="${YELLOW[1]}" stroke-width="3"/>` +
    `<path d="M-64 10 Q-40 -14 0 -14 Q40 -14 64 10 Q34 20 0 12 Q-34 20 -64 10 Z" fill="${YELLOW[0]}" stroke="${YELLOW[1]}" stroke-width="3" stroke-linejoin="round"/>` +
    line('M-22 -34 Q-16 -42 -6 -44', '#fff3b8', 6),
  regnjakke: () =>
    `<path d="M-30 -50 C-62 -40 -70 0 -67 29 Q0 41 67 29 C70 0 62 -40 30 -50 Q0 -34 -30 -50 Z" fill="${YELLOW[0]}" stroke="${YELLOW[1]}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M-32 -50 Q0 -30 32 -50 L24 -34 Q0 -18 -24 -34 Z" fill="#ffe27a" stroke="${YELLOW[1]}" stroke-width="3" stroke-linejoin="round"/>` +
    line('M0 -24 V34', YELLOW[1], 3) + both(line('M-50 10 H-24', YELLOW[1], 5)) +
    [-14, 4, 22].map((y) => `<circle cx="9" cy="${y}" r="5" fill="#4f7fb0"/>`).join(''),
  gummistoevler: () => boot(
    `<path d="M-43 -26 H-13 V18 H-50 Q-58 4 -43 -2 Z" fill="#e5533d" stroke="#a93423"/>` +
    `<path d="M-45 -28 H-11 V-18 H-45 Z" fill="#ff8a76" stroke="#a93423"/><path d="M-54 14 H-11 V22 H-54 Z" fill="#7c2417" stroke="#7c2417"/>`),
  hue: () =>
    `<circle cy="-56" r="15" fill="#fff" stroke="#c9d6e2" stroke-width="3"/>` +
    `<path d="M-43 2 C-46 -60 46 -60 43 2 Z" fill="#e5533d" stroke="#a93423" stroke-width="3"/>` +
    line('M-36 -22 L-24 -32 L-12 -22 L0 -32 L12 -22 L24 -32 L36 -22', '#fff', 5) +
    `<rect x="-49" y="-10" width="98" height="24" rx="12" fill="#ff8a76" stroke="#a93423" stroke-width="3"/>`,
  halstoerklaede: () =>
    `<path d="M12 8 L38 4 L44 58 L20 62 Z" fill="#4f9fd0" stroke="#2f6f9c" stroke-width="3" stroke-linejoin="round"/>` +
    line('M17 36 L41 32 M19 48 L43 44', '#fff', 5) + line('M23 62 V70 M31 61 V69 M39 60 V68', '#2f6f9c', 4) +
    `<path d="M-46 -12 Q0 14 46 -12 Q56 0 46 10 Q0 36 -46 10 Q-56 0 -46 -12 Z" fill="#4f9fd0" stroke="#2f6f9c" stroke-width="3" stroke-linejoin="round"/>` +
    line('M-28 -2 L-32 15 M-8 4 L-9 21 M12 4 L14 20', '#fff', 6),
  vinterstoevler: () => boot(
    `<path d="M-43 -22 H-13 V18 H-50 Q-58 4 -43 -2 Z" fill="#8a5a2b" stroke="#5c3a19"/><path d="M-54 14 H-11 V22 H-54 Z" fill="#4a2c13" stroke="#4a2c13"/>`,
    [-42, -32, -22, -13].map((x) => `<circle cx="${x}" cy="-24" r="8" fill="#fff8ea" stroke="#d9c9ab" stroke-width="2"/>`).join('') +
    line('M-38 -6 H-20 M-40 3 H-22', '#ffd95a', 3.5)),
  solhat: () =>
    `<ellipse cy="4" rx="74" ry="15" fill="#f3d48a" stroke="#c49a45" stroke-width="3"/>` +
    `<path d="M-36 2 C-38 -54 38 -54 36 2 Q0 12 -36 2 Z" fill="#f3d48a" stroke="#c49a45" stroke-width="3"/>` +
    `<path d="M-36 -12 Q0 -2 36 -12 L36 2 Q0 12 -36 2 Z" fill="#ff8fb3"/>` +
    line('M-62 6 Q0 22 62 6 M-20 -32 Q0 -38 20 -32', '#d9b364', 3),
  solbriller: () =>
    line('M-10 -5 Q0 -13 10 -5', '#ff5f8f', 6) + both(line('M-46 -6 L-60 -10', '#ff5f8f', 6)) +
    both(`<circle cx="-26" cy="0" r="20" fill="#33415e" stroke="#ff5f8f" stroke-width="6"/>` + line('M-36 -4 Q-32 -12 -24 -13', '#9fb4d8', 5)),
  sandaler: () => boot(
    `<path d="M-54 12 Q-54 6 -46 6 H-14 Q-8 6 -8 12 V20 H-54 Z" fill="#b9824c" stroke="#7d5230"/>`,
    line('M-46 8 Q-42 -12 -28 8 M-34 8 Q-24 -12 -14 8', '#3f9a8c', 7) + `<circle cx="-31" cy="0" r="5" fill="#ffd95a"/>`),
};

// Where each kind of piece sits on an animal: x, y and size. All animals have
// the same body, so only what goes on the head differs.
const BODY_FIT = { feet: [0, 158, 1], body: [0, 108, 1], neck: [0, 62, 1] };
const HEAD_FIT = {
  kat: { hat: [0, -40, 1], eyes: [0, -6, 1] },
  hund: { hat: [0, -40, 1], eyes: [0, -8, 1] },
  kanin: { hat: [0, -38, 0.95], eyes: [0, -6, 0.88] },
  mus: { hat: [0, -36, 0.95], eyes: [0, -6, 0.88] },
  raev: { hat: [0, -42, 1], eyes: [0, -12, 1.02] },
  fro: { hat: [0, -75, 0.95], eyes: [0, -48, 1.3] },
};
export const fit = (animal, slot) => BODY_FIT[slot] ?? HEAD_FIT[animal][slot];

// From the innermost layer to the outermost.
export const SLOTS = ['feet', 'body', 'neck', 'eyes', 'hat'];

// A piece of clothing in its place on an animal, in the animal's coordinates.
export function worn(animal, { id, slot }) {
  const [x, y, size] = fit(animal, slot);
  return `<g transform="translate(${x} ${y}) scale(${size})">${clothesArt[id]()}</g>`;
}

// ---------- the room with a window ----------

const WINDOW = [225, 60, 700, 500]; // x, y, width, height

const FROM = [WINDOW[0], WINDOW[1] - 30, WINDOW[2]]; // where rain and snow fall from

const outside = {
  regn: () =>
    `<rect x="200" y="40" width="760" height="540" fill="#a9bccb"/><ellipse cx="380" cy="560" rx="420" ry="120" fill="#7fae78"/><ellipse cx="860" cy="570" rx="380" ry="110" fill="#729f6c"/>` +
    [[340, 130, 1.3], [620, 110, 1.5], [850, 140, 1.2]].map(([x, y, k]) =>
      `<g transform="translate(${x} ${y}) scale(${k})" fill="#7d90a1"><ellipse rx="90" ry="34"/><ellipse cx="-40" cy="-22" rx="46" ry="32"/><ellipse cx="24" cy="-30" rx="56" ry="40"/></g>`).join('') +
    `<ellipse cx="330" cy="520" rx="70" ry="13" fill="#9cc3dc"/><ellipse cx="840" cy="528" rx="60" ry="12" fill="#9cc3dc"/>` +
    falling(34, () => line('M0 0 L-6 34', '#3f86b5', 6), 1, FROM, 560),
  sne: () =>
    `<rect x="200" y="40" width="760" height="540" fill="#b9d3e8"/><ellipse cx="380" cy="570" rx="420" ry="140" fill="#fff"/><ellipse cx="860" cy="580" rx="380" ry="130" fill="#eef5fb"/>` +
    [[300, 440, 1], [860, 430, 1.15]].map(([x, y, k]) =>
      `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-9" y="20" width="18" height="34" fill="#7d5332"/><path d="M0 -110 L52 -30 H26 L64 28 H-64 L-26 -30 H-52 Z" fill="#4f8a6a"/><path d="M0 -110 L26 -70 Q0 -56 -26 -70 Z M-52 -30 L-30 -62 Q0 -38 30 -62 L52 -30 Q0 -12 -52 -30 Z" fill="#fff"/></g>`).join('') +
    falling(30, flake, 5, FROM, 560),
  sol: () =>
    `<rect x="200" y="40" width="760" height="540" fill="#9fdcff"/><ellipse cx="380" cy="560" rx="420" ry="120" fill="#a9dd8f"/><ellipse cx="860" cy="570" rx="380" ry="110" fill="#8fd16f"/>` +
    `<g transform="translate(790 185)"><g class="sunbeams">${line(Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return `M${Math.round(Math.cos(a) * 92)} ${Math.round(Math.sin(a) * 92)} L${Math.round(Math.cos(a) * 122)} ${Math.round(Math.sin(a) * 122)}`;
    }).join(' '), '#ffd95a', 13)}</g><circle r="74" fill="#ffd95a"/></g>` +
    cloud(400, 150, 0.8) + flower(300, 500, '#ff8fb3') + flower(850, 505, '#ffffff'),
};

// The weather outside, for the list of outfits, with something in front of it.
export const weatherPicture = (weather, content) =>
  `<svg viewBox="${WINDOW[0]} ${WINDOW[1] + 13} ${WINDOW[2]} 474">${outside[weather]()}<g transform="translate(${WINDOW[0] + WINDOW[2] / 2} 300)">${content}</g></svg>`;

// The weather is seen through a big window. The wall beside it is for a shelf.
export const windowRoom = (weather) => {
  const [x, y, w, h] = WINDOW;
  return `<defs><clipPath id="rude"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20"/></clipPath></defs>` +
    room('#fdeccb', '#dcb98a', 690) + `<rect x="-4000" y="680" width="10000" height="20" fill="#fff8ea"/>` +
    `<g clip-path="url(#rude)">${outside[weather]()}</g>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="none" stroke="#fff" stroke-width="26"/>` +
    line(`M${x + w / 2} ${y} V${y + h}`, '#fff', 16) +
    `<rect x="${x - 40}" y="${y + h + 4}" width="${w + 80}" height="28" rx="12" fill="#fff" stroke="#e6d3ad" stroke-width="4"/>` +
    `<ellipse cx="${x + w / 2}" cy="812" rx="330" ry="58" fill="#c9a0dc"/><ellipse cx="${x + w / 2}" cy="808" rx="270" ry="42" fill="#dcc0ea"/>`;
};

// A shelf plank from x, `width` wide, with its top at y.
export const plank = (x, y, width) =>
  `<path d="M${x + 60} ${y + 20} v34 h22 Z M${x + width - 60} ${y + 20} v34 h-22 Z" fill="#a8733c"/>` +
  `<rect x="${x}" y="${y}" width="${width}" height="24" rx="8" fill="#c98f52" stroke="#a8733c" stroke-width="4"/>`;

// ---------- toys ----------

// Drawn around the middle, about 100 wide, in any colour from data.js.
export const toyArt = {
  and: ({ fill, edge }) =>
    `<path d="M-52 6 C-46 14 -34 14 -26 6 C-18 -2 -6 0 6 2 C28 6 44 -4 56 -16 C62 22 40 46 2 46 C-32 46 -52 32 -52 6 Z" fill="${fill}" stroke="${edge}" stroke-width="4" stroke-linejoin="round"/>` +
    `<circle cx="-24" cy="-22" r="27" fill="${fill}" stroke="${edge}" stroke-width="4"/><path d="M-47 -26 L-68 -20 Q-70 -10 -58 -10 L-45 -12 Z" fill="#ff9f43" stroke="#d97a1f" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M4 16 Q22 34 42 10 Q30 8 24 12 Q14 8 4 16 Z" fill="#fff" opacity=".5"/><circle cx="-31" cy="-28" r="4.5" fill="${INK}"/>`,
  ballon: ({ fill, edge }) =>
    line('M0 34 Q-12 46 2 54 Q12 60 2 68', '#7a6f63', 3) +
    `<path d="M0 26 C-28 18 -42 -4 -40 -26 C-38 -52 -20 -64 0 -64 C20 -64 38 -52 40 -26 C42 -4 28 18 0 26 Z" fill="${fill}" stroke="${edge}" stroke-width="4"/>` +
    `<path d="M0 24 L-8 37 H8 Z" fill="${fill}" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="-17" cy="-38" rx="8" ry="13" transform="rotate(24 -17 -38)" fill="#fff" opacity=".6"/>`,
  bold: ({ fill, edge }) =>
    `<circle r="48" fill="${fill}" stroke="${edge}" stroke-width="4"/>` +
    `<path d="M-46 -13 Q0 12 46 -13 L47 8 Q0 34 -47 8 Z" fill="#fff"/><circle r="48" fill="none" stroke="${edge}" stroke-width="4"/>` +
    `<ellipse cx="-20" cy="-28" rx="11" ry="7" transform="rotate(-30 -20 -28)" fill="#fff" opacity=".6"/>`,
  klods: ({ fill, edge }) =>
    `<rect x="-44" y="-44" width="88" height="88" rx="12" fill="${fill}" stroke="${edge}" stroke-width="4"/>` +
    `<rect x="-31" y="-31" width="62" height="62" rx="8" fill="#fff" opacity=".55"/><path d="${STAR}" transform="scale(1.7)" fill="${edge}"/>`,
  bil: ({ fill, edge }) =>
    `<path d="M-60 24 V2 Q-60 -8 -48 -9 L-38 -11 L-24 -36 Q-21 -41 -14 -41 H16 Q23 -41 27 -36 L42 -11 L52 -8 Q62 -5 62 6 V24 Z" fill="${fill}" stroke="${edge}" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M-26 -11 L-15 -31 H-3 V-11 Z M7 -11 V-31 H16 L29 -11 Z" fill="#dff1fb" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/>` +
    [-32, 34].map((x) => `<circle cx="${x}" cy="26" r="17" fill="#4a4458"/><circle cx="${x}" cy="26" r="7" fill="#e6e2ee"/>`).join('') +
    `<circle cx="56" cy="6" r="5" fill="#fff3b8"/>`,
  bamse: ({ fill, edge }) =>
    `<g stroke="${edge}" stroke-width="4" fill="${fill}">${both('<ellipse cx="-22" cy="44" rx="15" ry="11"/><ellipse cx="-34" cy="16" rx="11" ry="16" transform="rotate(28 -34 16)"/><circle cx="-24" cy="-46" r="13"/>')}` +
    `<ellipse cy="22" rx="30" ry="29"/><circle cy="-22" r="33"/></g><ellipse cy="25" rx="17" ry="18" fill="#fff" opacity=".55"/>` +
    `<ellipse cy="-13" rx="15" ry="11" fill="#fff" opacity=".8"/><ellipse cy="-18" rx="6" ry="4.5" fill="${INK}"/>` +
    both(`<circle cx="-13" cy="-28" r="4" fill="${INK}"/>`) + line('M0 -14 V-9 M-6 -8 Q0 -4 6 -8', INK, 2.5),
};

// Any thing from data.js, drawn around its middle and about 125 wide.
const TOY_COLOURS = { bold: 'roed', klods: 'blaa', bil: 'groen', bamse: 'brun', and: 'gul', ballon: 'lilla' };
// Clothes are drawn around where they sit on the body: how far down to move them, and their size.
const CLOTHES_MIDDLE = { regnhat: [20, 1], regnjakke: [4, 0.95], gummistoevler: [3, 1.2], hue: [26, 0.95], halstoerklaede: [-26, 1.1], solbriller: [4, 1.1] };
export const thingArt = (id) => {
  if (foodArt[id]) return foodArt[id]();
  if (toyArt[id]) return `<g transform="scale(1.2)">${toyArt[id](colours.find((colour) => colour.id === TOY_COLOURS[id]))}</g>`;
  const [down, size] = CLOTHES_MIDDLE[id];
  return `<g transform="scale(${size}) translate(0 ${down})">${clothesArt[id]()}</g>`;
};

// A box in two halves, so that toys can lie in it. Drawn around the middle of
// its upper edge, 300 wide and reaching 175 down.
export const boxBack = () => `<path d="M-150 0 L-132 -34 H132 L150 0 V30 H-150 Z" fill="#8a6234" stroke="#6b4a24" stroke-width="4" stroke-linejoin="round"/>`;

// The front is painted in a colour, or shows the kind of toy that belongs in it.
export const boxFront = (colour, kind) => {
  const { fill, edge } = colour ?? { fill: '#dcae6e', edge: '#a8793f' };
  return `<path d="M-154 0 H154 L142 164 Q141 175 130 175 H-130 Q-141 175 -142 164 Z" fill="${fill}" stroke="${edge}" stroke-width="5" stroke-linejoin="round"/>` +
    `<rect x="-160" y="-10" width="320" height="28" rx="12" fill="${fill}" stroke="${edge}" stroke-width="5"/>` +
    (kind
      ? `<circle cy="97" r="68" fill="#fff8ea" stroke="${edge}" stroke-width="5"/><g transform="translate(0 97) scale(.92)">${toyArt[kind]({ fill: '#c9c3d6', edge: '#6d6580' })}</g>`
      : `<ellipse cx="-84" cy="50" rx="34" ry="10" transform="rotate(-4 -84 50)" fill="#fff" opacity=".35"/>`);
};

// A children's room: flags on the wall and a rug on the floor.
export const playroom = (wall) => {
  const flags = ['#f7b9c6', '#ffe7a3', '#bfe0f2', '#d3ecc0'];
  return room(wall, '#e6c79c', 480) + `<rect x="-4000" y="466" width="10000" height="22" fill="#fff8ea"/>` +
    line('M-1000 640 H3000 M-1000 800 H3000 M260 480 V640 M1240 480 V640 M700 640 V800 M1620 640 V800 M340 800 V1000 M1320 800 V1000', '#d9b684', 4) +
    line('M200 40 Q1100 190 2000 40', '#b9a58a', 5) +
    Array.from({ length: 13 }, (_, i) => {
      const x = 260 + i * 138;
      const y = 40 + 150 * (1 - ((x - 1100) / 900) ** 2) / 2;
      return `<path d="M${x - 38} ${Math.round(y)} h76 l-38 66 Z" fill="${flags[i % 4]}"/>`;
    }).join('') +
    `<ellipse cx="1000" cy="735" rx="620" ry="150" fill="#cfc1e6"/><ellipse cx="1000" cy="735" rx="520" ry="118" fill="#ded4f0"/>`;
};

// ---------- the levels: a girl who grows ----------

const SKIN = ['#ffd9b8', '#dba277'];
const HAIR = ['#8a5a2b', '#64401c'];
const girlFace = (eyeY, apart, size, cheekY) =>
  eye(-apart, eyeY, size) + eye(apart, eyeY, size) + both(`<circle cx="${-apart - 12}" cy="${cheekY}" r="8.5" fill="${PINK}" opacity=".8"/>`);
const bow = (x, y, size) =>
  `<g transform="translate(${x} ${y}) scale(${size})" fill="#ff5f8f" stroke="#c93b68" stroke-width="3" stroke-linejoin="round"><path d="M0 0 L-22 -13 V13 Z M0 0 L22 -13 V13 Z"/><circle r="6"/></g>`;
// An arm or a leg from one point to another, with a round end.
const limb = (d, width) => line(d, SKIN[1], width + 5) + line(d, SKIN[0], width);

// Her head at each level, drawn around its middle and about 130 wide.
const girlHead = [
  // A toddler: a fringe and two short pigtails.
  () =>
    both(`<path d="M-46 -26 C-80 -58 -98 -22 -76 2 C-66 8 -52 -4 -46 -26 Z" fill="${HAIR[0]}" stroke="${HAIR[1]}" stroke-width="3"/>`) +
    `<ellipse rx="54" ry="51" fill="${SKIN[0]}" stroke="${SKIN[1]}" stroke-width="3"/>` +
    `<path d="M-55 2 C-62 -72 62 -72 55 2 C48 -16 40 -24 30 -28 Q0 -14 -30 -28 C-40 -24 -48 -16 -55 2 Z" fill="${HAIR[0]}" stroke="${HAIR[1]}" stroke-width="3" stroke-linejoin="round"/>` +
    both(`<circle cx="-50" cy="-26" r="8" fill="#ff5f8f" stroke="#c93b68" stroke-width="2.5"/>`) +
    girlFace(4, 21, 8.5, 20) + line('M-13 24 Q0 38 13 24', '#b5563f', 4),
  // A bigger girl: long braids with bows, and a wide smile.
  () =>
    both([[-56, 22, 15], [-61, 46, 14], [-63, 69, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${HAIR[0]}" stroke="${HAIR[1]}" stroke-width="3"/>`).join('') +
      line('M-64 88 L-66 100 M-60 88 L-58 100', HAIR[0], 7)) +
    `<ellipse rx="50" ry="50" fill="${SKIN[0]}" stroke="${SKIN[1]}" stroke-width="3"/>` +
    `<path d="M-52 24 C-72 -76 72 -76 52 24 C50 0 40 -18 6 -34 C-10 -16 -42 -8 -52 24 Z" fill="${HAIR[0]}" stroke="${HAIR[1]}" stroke-width="3" stroke-linejoin="round"/>` +
    both(bow(-63, 84, 0.55)) + girlFace(4, 19, 7.5, 19) +
    `<path d="M-15 21 Q0 26 15 21 Q12 39 0 39 Q-12 39 -15 21 Z" fill="#fff" stroke="#b5563f" stroke-width="3" stroke-linejoin="round"/>`,
];

// All of her, standing on the ground at (0,0). She is drawn to the same scale
// at every level, so it shows how much she has grown.
export const girl = [
  () =>
    limb('M-14 -34 V-10', 15) + limb('M14 -34 V-10', 15) + both('<path d="M-30 0 Q-32 -14 -16 -14 H-5 V0 Z" fill="#e5533d" stroke="#a93423" stroke-width="3" stroke-linejoin="round"/>') +
    limb('M-24 -84 L-48 -52', 13) +
    `<path d="M-24 -96 H24 L46 -34 Q0 -22 -46 -34 Z" fill="#ff8fb3" stroke="#d9608a" stroke-width="3" stroke-linejoin="round"/>` +
    [[-18, -52], [6, -46], [22, -62], [-6, -72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff"/>`).join('') +
    `<g transform="translate(58 -48) rotate(10) scale(.62)">${toyArt.bamse({ fill: '#c98f52', edge: '#8a5f34' })}</g>` + limb('M24 -84 L46 -58', 13) +
    `<g transform="translate(0 -136)">${girlHead[0]()}</g>`,
  () =>
    limb('M-15 -76 V-10', 15) + limb('M15 -76 V-10', 15) + both('<path d="M-32 0 Q-34 -14 -18 -14 H-6 V0 Z" fill="#4f9fd0" stroke="#2f6f9c" stroke-width="3" stroke-linejoin="round"/><rect x="-24" y="-30" width="18" height="13" rx="4" fill="#fff" stroke="#c9d6e2" stroke-width="2.5"/>') +
    limb('M-24 -138 L-50 -92', 13) + limb('M24 -136 L88 -172', 13) +
    `<path d="M-25 -150 H25 L30 -112 L52 -58 Q0 -44 -52 -58 L-30 -112 Z" fill="#a98be0" stroke="#7a5cb5" stroke-width="3" stroke-linejoin="round"/>` +
    line('M-30 -110 Q0 -102 30 -110', '#7a5cb5', 6) + `<path d="${STAR}" transform="translate(0 -128) scale(.8)" fill="#ffd95a"/>` +
    `<g transform="translate(0 -196)">${girlHead[1]()}</g>`,
];

// The button that says something is finished: a green tick.
export const doneMark = () =>
  `<g class="done"><circle r="88" cy="8" fill="#4a9330"/><circle r="88" fill="#74c24e"/>${line('M-40 4 L-12 34 L42 -30', '#fff', 22)}</g>`;

// ---------- the bike ride ----------

// The bike is seen from the side, drawn from the ground under its middle at (0,0).
export const bikeWheel = () =>
  `<circle r="46" fill="none" stroke="#4a4458" stroke-width="9"/>` +
  line('M-41 0 H41 M0 -41 V41 M-29 -29 L29 29 M29 -29 L-29 29', '#b8b3c6', 3) + `<circle r="7" fill="#4a4458"/>`;
export const bikeBack = () =>
  line('M-98 -50 L-30 -112 L64 -122 L-8 -46 L-98 -50 M-30 -112 L-8 -46 M98 -50 L62 -128', '#ff5f6d', 11) +
  line('M62 -128 L54 -166', '#8d99a6', 9) + line('M-50 -116 H-4', '#4a4458', 15);
// The handlebar and the basket, in front of the animal.
export const bikeFront = () =>
  line('M54 -166 Q38 -176 26 -166', '#4a4458', 10) + line('M62 -140 H122', '#8d99a6', 7) +
  `<path d="M116 -160 H206 L196 -104 Q195 -98 188 -98 H134 Q127 -98 126 -104 Z" fill="#dba766" stroke="#8a5f34" stroke-width="4" stroke-linejoin="round"/>` +
  line('M121 -134 H201 M124 -116 H198 M143 -156 L147 -100 M161 -156 V-100 M179 -156 L175 -100', '#a8733c', 4);

// Things on the path, drawn from the ground at (0,0).
export const puddle = () =>
  `<path d="M-104 -10 C-112 -30 -60 -36 -30 -30 C0 -44 70 -38 84 -24 C120 -22 112 4 74 6 C40 18 -20 14 -44 8 C-80 14 -100 4 -104 -10 Z" fill="#6fb7dd" stroke="#4a9fce" stroke-width="4"/>` +
  line('M-62 -16 Q-40 -24 -18 -18 M14 -8 Q36 -16 60 -10', '#d5eefa', 6);
export const stone = () =>
  `<ellipse cy="2" rx="68" ry="10" fill="#8a7448" opacity=".3"/><path d="M-60 0 Q-66 -44 -26 -58 Q14 -74 44 -46 Q68 -26 58 0 Z" fill="#aab0b8" stroke="#878e97" stroke-width="4" stroke-linejoin="round"/>` +
  line('M-34 -36 Q-18 -50 6 -52', '#d5dae0', 8);
export const hedgehog = () =>
  `<ellipse cy="2" rx="62" ry="9" fill="#8a7448" opacity=".3"/>` + line('M-26 -4 V4 M4 -4 V4 M30 -4 V4', '#7a5a3c', 9) +
  `<path d="M-60 -6 L-66 -22 L-52 -26 L-58 -42 L-42 -42 L-42 -60 L-26 -54 L-20 -72 L-6 -62 L6 -74 L14 -58 L30 -60 L30 -44 L42 -38 V-4 Z" fill="#7a5a3c" stroke="#553b24" stroke-width="4" stroke-linejoin="round"/>` +
  `<path d="M22 -42 Q48 -44 70 -14 Q66 -4 40 -4 H16 Z" fill="#e8c9a0" stroke="#553b24" stroke-width="3" stroke-linejoin="round"/>` +
  `<circle cx="70" cy="-14" r="6" fill="${INK}"/><circle cx="46" cy="-26" r="4.5" fill="${INK}"/>`;

// Scenery with its foot at x, y.
export const tree = (x, y) => `<g transform="translate(${x} ${y}) scale(.6) translate(-254 -612)">${spotArt.trae.cover}</g>`;
export const bush = (x, y) =>
  `<g transform="translate(${x} ${y}) scale(.62)"><circle cx="-70" cy="-42" r="50" fill="#4f9e45"/><circle cx="70" cy="-40" r="48" fill="#4f9e45"/><circle cy="-70" r="66" fill="#4f9e45"/>` +
  `<path d="M-118 -40 Q-120 0 -90 0 H90 Q118 0 117 -40 Z" fill="#4f9e45"/><circle cx="-20" cy="-90" r="30" fill="#63b356" opacity=".8"/></g>`;
export const house = (x, y) =>
  `<g transform="translate(${x} ${y})"><rect x="90" y="-352" width="46" height="96" fill="#b5654a" stroke="#8a4632" stroke-width="5"/>` +
  `<rect x="-190" y="-220" width="380" height="228" fill="#fff3d6" stroke="#d9b98a" stroke-width="6"/>` +
  `<path d="M-232 -208 L0 -372 L232 -208 Z" fill="#e5533d" stroke="#a93423" stroke-width="7" stroke-linejoin="round"/>` +
  `<path d="M-46 8 V-110 Q-46 -152 0 -152 Q46 -152 46 -110 V8 Z" fill="#4f9fd0" stroke="#2f6f9c" stroke-width="6"/><circle cx="26" cy="-66" r="8" fill="#ffd95a"/>` +
  [-124, 122].map((at) => `<rect x="${at - 40}" y="-156" width="80" height="76" rx="8" fill="#bfe6f7" stroke="#fff" stroke-width="10"/>` + line(`M${at} -152 V-84 M${at - 36} -118 H${at + 36}`, '#fff', 6)).join('') +
  `<path d="M0 -262 C-14 -284 -44 -274 -34 -250 Q-26 -234 0 -218 Q26 -234 34 -250 C44 -274 14 -284 0 -262 Z" fill="#fff"/></g>`;

const PATH = [440, 890]; // the path from its upper to its lower edge
export const countryside = () =>
  `<rect x="-4000" y="-4000" width="10000" height="4400" fill="#c9ecff"/><circle cx="1750" cy="120" r="110" fill="#ffe27a" opacity=".35"/><circle cx="1750" cy="120" r="74" fill="#ffd95a"/>` +
  cloud(620, 130, 1) + cloud(1250, 95, 0.85) +
  `<ellipse cx="420" cy="430" rx="900" ry="150" fill="#b7e39a"/><ellipse cx="1600" cy="430" rx="960" ry="180" fill="#a9dd8f"/>` +
  `<rect x="-4000" y="390" width="10000" height="5000" fill="#8fd16f"/>` +
  `<rect x="-4000" y="${PATH[0]}" width="10000" height="${PATH[1] - PATH[0]}" fill="#ecd9b0"/>` +
  line(`M-4000 ${PATH[0]} H6000 M-4000 ${PATH[1]} H6000`, '#d3b981', 8);

// What moves past with the path: the marks between the lanes, and flowers.
export const roadside = (length, lanes) =>
  line(lanes.slice(1).map((y, i) => `M-600 ${(y + lanes[i]) / 2 - 8} H${length + 800}`).join(' '), '#fff8e6', 9).replace('/>', ' stroke-dasharray="70 90"/>') +
  Array.from({ length: Math.ceil(length / 520) }, (_, i) =>
    flower(i * 520 + 60, 408, ['#ff8fb3', '#ffffff', '#ffb54d', '#b79cf0'][i % 4]) + tuft(i * 520 + 330, 432) + tuft(i * 520 + 200, 918)).join('');

// ---------- the jigsaw picture ----------

// The side of the square picture that the jigsaw is cut from.
export const PICTURE = 660;

// An animal standing in the garden, drawn from (0,0) to (PICTURE, PICTURE).
export const picture = (id) =>
  `<rect width="${PICTURE}" height="${PICTURE}" fill="#c9ecff"/>` +
  `<circle cx="560" cy="100" r="92" fill="#ffe27a" opacity=".4"/><circle cx="560" cy="100" r="62" fill="#ffd95a"/>` +
  `<ellipse cx="130" cy="120" rx="90" ry="34" fill="#fff"/><ellipse cx="96" cy="98" rx="46" ry="32" fill="#fff"/><ellipse cx="154" cy="90" rx="56" ry="40" fill="#fff"/>` +
  `<ellipse cx="${PICTURE / 2}" cy="520" rx="${PICTURE / 2}" ry="130" fill="#a9dd8f"/>` +
  `<rect y="470" width="${PICTURE}" height="${PICTURE - 470}" fill="#8fd16f"/>` +
  // A butterfly, a bird and a small cloud, so that no two pieces of sky look the same.
  `<g transform="translate(72 262) rotate(-18)"><ellipse cx="-13" cy="-6" rx="15" ry="20" fill="#ff8fb3"/><ellipse cx="13" cy="-6" rx="15" ry="20" fill="#ff8fb3"/>` +
  `<ellipse cx="-9" cy="14" rx="9" ry="11" fill="#ffb54d"/><ellipse cx="9" cy="14" rx="9" ry="11" fill="#ffb54d"/><rect x="-3" y="-16" width="6" height="36" rx="3" fill="${INK}"/></g>` +
  line('M560 262 q14 -18 28 0 q14 -18 28 0', INK, 5) +
  `<ellipse cx="250" cy="62" rx="52" ry="20" fill="#fff"/><ellipse cx="262" cy="46" rx="30" ry="22" fill="#fff"/>` +
  flower(80, 560, '#ff8fb3') + flower(590, 540, '#ffffff') + flower(520, 600, '#ffb54d') + flower(160, 610, '#b79cf0') +
  tuft(250, 640) + tuft(430, 645) + tuft(40, 500) + tuft(620, 640) +
  `<ellipse cx="330" cy="612" rx="130" ry="16" fill="#3d7a2c" opacity=".25"/>` +
  `<g transform="translate(330 300) scale(1.75)">${animalArt[id]()}</g>`;
