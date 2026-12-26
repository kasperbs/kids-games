// The pictures to colour in. Each is made of parts: shapes with a dark outline
// that take one colour each. Dark details, such as faces, are fixed and let
// taps through. A part must have room for a fingertip on a phone, also when
// other parts lie on top of it.

import { both, faces, INK, line, shapes } from './art.js';

// The size of a picture. All of them are drawn from (0,0) to this.
export const PAGE = [1270, 860];
const [W, H] = PAGE;

const part = (name, shape, fill) => `<g class="part" data-part="${name}"${fill ? ` style="fill:${fill}"` : ''}>${shape}</g>`;
const ink = (d, width = 7) => `<g class="face">${line(d, INK, width)}</g>`;
const dot = (x, y, r = 9) => `<g class="face"><circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/></g>`;
const at = (x, y, size, content, turn = 0) => `<g transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''} scale(${size})">${content}</g>`;
// What hops when the picture is finished.
const hero = (content) => `<g class="animal">${content}</g>`;

const path = (name, d) => part(name, `<path d="${d}"/>`);
const circle = (name, x, y, r) => part(name, `<circle cx="${x}" cy="${y}" r="${r}"/>`);
const oval = (name, x, y, rx, ry, turn = 0) => part(name, `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"${turn ? ` transform="rotate(${turn} ${x} ${y})"` : ''}/>`);
const box = (name, x, y, w, h, r = 0) => part(name, `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`);

const backdrop = (name) => box(name, -20, -20, W + 40, H + 40);
const cloud = (x, y, size = 1) =>
  part('cloud', at(x, y, size, '<path d="M-115 60 C-180 60 -180 -20 -110 -20 C-105 -85 -5 -95 20 -40 C90 -65 135 60 50 60 Z"/>'));

// The head of one of the animals: ears and head are two parts.
function animalHead(id, x, y, size, fills = {}) {
  const { ears, head, earsInFront } = shapes[id];
  const both = [part('ears', ears, fills.ears), part('head', head, fills.head)];
  return at(x, y, size, (earsInFront ? both.reverse() : both).join('') + `<g class="face">${faces[id]()}</g>`);
}

// A whole animal, drawn around its head like the ones in art.js.
export const wholeAnimal = (id, fills = {}) => hero(
  part('feet', both('<ellipse cx="-34" cy="168" rx="33" ry="19"/>'), fills.feet) +
  part('tummy', '<ellipse cy="112" rx="56" ry="62"/>', fills.tummy) +
  animalHead(id, 0, 0, 1, fills));

const flower = (x, y, size = 1, stem = 105) =>
  (stem ? ink(`M${x} ${y + 60 * size} V${y + 60 * size + stem} M${x} ${y + 30 * size + stem} q34 -7 40 -35`) : '') +
  part('flower', at(x, y, size, `${[0, 72, 144, 216, 288].map((a) => `<circle cy="-44" r="33" transform="rotate(${a})"/>`).join('')}<circle r="25"/>`));

const wheel = (x, y, r) => circle('wheel', x, y, r) + dot(x, y, r * 0.22);

const starShape = 'M0 -60 L18 -24 L57 -18 L28 10 L35 49 L0 30 L-35 49 L-28 10 L-57 -18 L-18 -24 Z';

export const motifs = {
  // ---------- one star ----------

  kanin: () =>
    backdrop('sky') + circle('sun', W - 170, 150, 98) + oval('hill', 500, 730, 860, 270) +
    path('grass', `M-20 660 Q320 610 640 660 T${W + 20} 650 V${H + 20} H-20 Z`) +
    cloud(205, 150) +
    at(W - 210, 400, 1, part('butterfly', '<ellipse cx="-46" cy="-28" rx="46" ry="40"/><ellipse cx="46" cy="-28" rx="46" ry="40"/><ellipse cx="-34" cy="36" rx="34" ry="30"/><ellipse cx="34" cy="36" rx="34" ry="30"/>') +
      ink('M0 -58 V60', 15) + ink('M-2 -58 Q-10 -88 -26 -94 M2 -58 Q10 -88 26 -94', 5), 14) +
    flower(175, 635) + flower(W - 190, 635) + at(W / 2, 385, 2.15, wholeAnimal('kanin')),

  bil: () =>
    backdrop('sky') + circle('sun', 170, 150, 95) + cloud(960, 150) + oval('hill', 850, 700, 900, 290) +
    box('road', -20, 640, W + 40, 260) + ink('M40 785 H210 M330 785 H500 M620 785 H790 M910 785 H1080 M1200 785 H1300', 14) +
    hero(oval('shirt', 545, 480, 115, 145) + animalHead('kat', 545, 245, 1.95) +
      path('window', 'M720 440 L770 235 Q775 218 795 220 L835 226 L800 440 Z') +
      path('car', 'M150 620 V500 Q150 440 215 436 L420 428 H800 L1010 462 Q1110 480 1112 560 V620 Q1112 650 1080 650 H185 Q150 650 150 620 Z') +
      path('door', 'M455 450 H690 V610 H480 Q455 610 455 585 Z') + ink('M625 505 H662', 12) +
      circle('light', 1062, 548, 40) + wheel(330, 655, 88) + wheel(910, 655, 88)),

  fisk: () => {
    // A stripe across the body, between two distances from its middle.
    const [x, y, rx, ry] = [600, 400, 310, 205];
    const edge = (d) => ry * Math.sqrt(1 - (d / rx) ** 2);
    const stripe = (a, b) => path('stripe', `M${x + a} ${y - edge(a)} A${rx} ${ry} 0 0 1 ${x + b} ${y - edge(b)} V${y + edge(b)} A${rx} ${ry} 0 0 1 ${x + a} ${y + edge(a)} Z`);
    return backdrop('sea') + path('sand', `M-20 740 Q260 690 560 735 T${W + 20} 715 V${H + 20} H-20 Z`) +
      path('seaweed', 'M80 780 C20 680 130 630 80 530 C60 460 100 420 130 400 C130 470 190 500 165 580 C145 650 190 700 170 780 Z') +
      path('seaweed', 'M1090 770 C1040 690 1130 640 1085 560 C1070 500 1100 470 1130 440 C1140 510 1200 540 1175 610 C1155 670 1200 710 1185 770 Z') +
      hero(path('tail', 'M870 400 C960 330 1010 250 1080 250 C1060 340 1050 370 1050 400 C1050 430 1060 460 1080 550 C1010 550 960 470 870 400 Z') +
        path('fin', 'M470 225 C520 110 680 80 790 130 C760 180 750 220 740 245 Z') +
        oval('fish', x, y, rx, ry) + stripe(0, 100) + stripe(170, 250) +
        path('fin', 'M520 450 C560 420 640 430 680 480 C640 530 560 540 520 510 Z') +
        `<g class="face"><circle cx="425" cy="350" r="27" fill="${INK}"/><circle cx="434" cy="341" r="9" fill="#fff"/></g>` + ink('M322 440 Q370 475 420 450', 9)) +
      circle('bubble', 210, 230, 58) + circle('bubble', 320, 105, 44) +
      part('starfish', at(610, 780, 1.05, `<path d="${starShape}"/>`, 12));
  },

  is: () =>
    backdrop('wall') + box('table', -20, 700, W + 40, 200) +
    hero(path('straw', 'M800 330 L890 70 L940 88 L855 345 Z') + path('wafer', 'M400 330 L300 110 Q360 60 430 85 L520 310 Z') +
      circle('scoop', 520, 330, 125) + circle('scoop', 750, 330, 125) + circle('scoop', 635, 215, 130) +
      path('sauce', 'M508 190 C520 90 750 90 762 190 C765 240 720 235 712 205 C700 275 655 275 648 215 C635 260 595 255 590 210 C575 240 505 240 508 190 Z') +
      circle('cherry', 635, 78, 46) + ink('M640 40 Q660 10 700 12') +
      path('foot', 'M600 640 H670 L690 720 Q770 735 770 770 H500 Q500 735 580 720 Z') +
      path('glass', 'M385 370 H885 C880 540 780 650 635 650 C490 650 390 540 385 370 Z') + ink('M455 430 Q470 520 530 575', 9)) +
    path('strawberry', 'M1075 795 C1000 740 985 650 1030 625 C1060 612 1090 612 1120 625 C1165 650 1150 740 1075 795 Z') +
    path('leaf', 'M1075 652 L992 642 L1012 572 L1056 594 L1075 540 L1094 594 L1138 572 L1158 642 Z') +
    [[1050, 680], [1098, 680], [1075, 725]].map(([x, y]) => dot(x, y, 5)).join('') +
    oval('cookie', 190, 770, 120, 48) + dot(150, 762, 8) + dot(200, 785, 8) + dot(240, 760, 8),

  // ---------- two stars ----------

  hus: () =>
    backdrop('sky') + circle('sun', 140, 130, 85) + cloud(400, 130, 0.85) + oval('hill', 950, 640, 760, 230) + box('grass', -20, 620, W + 40, 260) +
    path('path', 'M590 690 H710 L800 880 H500 Z') +
    box('trunk', 1040, 470, 70, 210) + part('tree', '<path d="M1075 520 C960 540 900 440 960 370 C920 270 1010 190 1085 220 C1180 180 1260 280 1210 370 C1260 450 1190 540 1075 520 Z"/>') +
    circle('apple', 1020, 340, 38) + circle('apple', 1130, 420, 38) +
    hero(box('chimney', 800, 160, 80, 150) + box('house', 380, 380, 540, 320) + path('roof', 'M320 400 L650 130 L980 400 Z') +
      circle('window', 650, 300, 52) + ink('M650 248 V352 M598 300 H702', 6) +
      path('door', 'M585 700 V540 Q585 480 650 480 Q715 480 715 540 V700 Z') + dot(690, 600) +
      box('window', 425, 460, 115, 115, 10) + ink('M482 460 V575 M425 518 H540', 6) + box('window', 762, 460, 115, 115, 10) + ink('M820 460 V575 M762 518 H877', 6)) +
    path('bush', 'M150 760 C80 760 70 660 140 650 C150 580 250 580 270 640 C350 620 370 740 300 760 Z') +
    flower(430, 740, 0.8, 50) + flower(930, 745, 0.8, 50) + flower(1130, 745, 0.8, 50),

  skib: () =>
    backdrop('sky') + circle('sun', 1110, 130, 90) + cloud(190, 140, 0.95) +
    path('island', 'M900 560 C940 480 1180 470 1260 560 Z') +
    path('trunk', 'M1075 500 C1060 430 1070 380 1090 330 L1135 340 C1115 390 1115 440 1130 500 Z') +
    part('palm', '<path d="M1112 345 C1060 270 980 290 955 350 C1010 330 1050 340 1080 375 C1040 380 1010 410 1010 450 C1050 420 1090 400 1112 370 C1140 400 1180 420 1215 450 C1215 410 1190 380 1150 372 C1180 340 1220 330 1262 350 C1240 290 1165 270 1112 345 Z"/>') +
    box('sea', -20, 550, W + 40, 330) +
    hero(path('flag', 'M575 25 L455 62 L575 100 Z') + ink('M580 20 V590', 13) +
      path('sail', 'M605 95 C680 130 738 180 770 235 H605 Z') + path('sail', 'M605 235 H770 C800 290 815 330 822 370 H605 Z') + path('sail', 'M605 370 H822 C830 420 830 460 822 500 H605 Z') +
      path('sail', 'M555 130 C470 210 420 320 405 480 H555 Z') +
      oval('shirt', 280, 570, 80, 110) + animalHead('hund', 280, 405, 1.3) +
      path('ship', 'M150 570 H960 C945 690 880 760 800 760 H330 C240 760 175 690 150 570 Z') + path('band', 'M150 570 H960 Q955 610 945 640 H168 Q155 610 150 570 Z') +
      circle('porthole', 420, 695, 38) + circle('porthole', 555, 695, 38) + circle('porthole', 690, 695, 38)) +
    path('wave', `M-20 790 Q60 730 140 790 T300 790 T460 790 T620 790 T780 790 T940 790 T1100 790 T1260 790 T1420 790 V${H + 20} H-20 Z`),

  tog: () =>
    backdrop('sky') + oval('hill', 260, 640, 520, 300) + oval('hill', 1050, 660, 560, 260) + box('ground', -20, 640, W + 40, 260) + ink(`M-20 735 H${W + 20}`, 12) +
    cloud(1060, 110, 0.8) +
    hero(animalHead('kanin', 175, 390, 1.55) + animalHead('fro', 495, 410, 1.1) +
      path('wagon', 'M50 470 H300 L285 650 H65 Z') + path('wagon', 'M370 470 H620 L605 650 H385 Z') + ink('M290 600 H380 M610 600 H690', 13) +
      path('chimney', 'M1000 330 L980 215 H1090 L1070 330 Z') + box('boiler', 880, 330, 290, 220, 40) + box('cab', 690, 260, 210, 390) + box('roof', 660, 200, 270, 70, 18) +
      box('window', 735, 310, 120, 120, 10) + path('floor', 'M690 560 H1190 L1230 660 H690 Z') + circle('light', 1165, 425, 42) +
      wheel(120, 680, 52) + wheel(235, 680, 52) + wheel(440, 680, 52) + wheel(555, 680, 52) + wheel(800, 670, 72) + wheel(1070, 670, 72)),

  ballon: () => {
    const [x, y, r] = [635, 252, 235];
    const wedge = (outer, inner, side) => path('stripe',
      `M${x} ${y - r} A${outer} ${r} 0 0 ${side < 0 ? 0 : 1} ${x} ${y + r} A${inner} ${r} 0 0 ${side < 0 ? 1 : 0} ${x} ${y - r} Z`);
    return backdrop('sky') + circle('sun', 1110, 140, 90) + cloud(190, 190) + cloud(1090, 420, 0.8) +
      path('mountain', 'M-20 700 L190 430 L400 700 Z') + path('snow', 'M190 430 L250 508 L215 530 L190 505 L160 532 L130 507 Z') +
      oval('hill', 950, 800, 620, 210) + path('grass', `M-20 700 Q300 640 620 720 T${W + 20} 760 V${H + 20} H-20 Z`) +
      oval('lake', 330, 795, 170, 42) +
      hero(ink(`M${x - 130} 440 L${x - 100} 645 M${x + 130} 440 L${x + 100} 645`) +
        wedge(r, 155, -1) + wedge(155, 55, -1) + oval('stripe', x, y, 55, r) + wedge(155, 55, 1) + wedge(r, 155, 1) +
        animalHead('mus', x, 588, 1.05) +
        path('basket', `M${x - 100} 680 H${x + 100} L${x + 80} 815 H${x - 80} Z`) + box('rim', x - 118, 632, 236, 58, 20)) +
      box('trunk', 1048, 640, 60, 115) + circle('tree', 1077, 590, 82) + flower(870, 800, 0.62, 0) + flower(1190, 800, 0.62, 0);
  },

  // ---------- three stars ----------

  slot: () => {
    const flag = (x, y, side) => ink(`M${x} ${y} V${y - 105}`) + path('flag', `M${x} ${y - 105} L${x + side * 100} ${y - 72} L${x} ${y - 38} Z`);
    const tower = (x, side) =>
      flag(x, 215, side) + box('tower', x - 85, 370, 170, 340) + path('roof', `M${x - 115} 380 L${x} 200 L${x + 115} 380 Z`) +
      path('window', `M${x - 36} 510 V445 Q${x - 36} 410 ${x} 410 Q${x + 36} 410 ${x + 36} 445 V510 Z`) + box('band', x - 85, 560, 170, 50);
    const tree = (x) => box('trunk', x - 30, 660, 60, 95) + path('tree', `M${x} 420 L${x + 88} 680 H${x - 88} Z`);
    return backdrop('sky') + circle('sun', 130, 125, 82) + cloud(1140, 120, 0.8) +
      oval('hill', 160, 720, 420, 260) + oval('hill', 1130, 720, 420, 240) + box('grass', -20, 690, W + 40, 200) +
      path('path', 'M560 700 H710 L800 880 H470 Z') +
      hero(flag(635, 130, 1) + box('keep', 520, 270, 230, 300) + path('roof', 'M485 285 L635 110 L785 285 Z') +
        circle('window', 635, 365, 48) + ink('M635 317 V413 M587 365 H683', 6) +
        tower(330, -1) + tower(940, 1) +
        path('wall', 'M415 710 V480 H480 V515 H540 V480 H605 V515 H665 V480 H730 V515 H790 V480 H855 V710 Z') +
        path('gate', 'M535 710 V640 C535 560 735 560 735 640 V710 Z') + ink('M585 588 V710 M635 580 V710 M685 588 V710 M538 650 H732', 6) +
        circle('shield', 475, 610, 40) + circle('shield', 795, 610, 40)) +
      tree(105) + tree(1165) + flower(330, 790, 0.62, 0) + flower(930, 790, 0.62, 0);
  },

  raket: () => {
    const star = (x, y, size, turn = 0) => part('star', at(x, y, size, `<path d="${starShape}"/>`, turn));
    return backdrop('space') +
      part('ring', '<path fill-rule="evenodd" d="M40 250 C40 180 380 90 400 160 C420 230 60 320 40 250 Z M95 240 C110 262 345 195 345 172 C335 150 105 215 95 240 Z"/>') +
      path('planet', 'M130 212 A95 95 0 0 1 309 165 C290 185 170 215 130 212 Z') + path('planet', 'M133 240 C190 235 290 205 314 190 A95 95 0 0 1 133 240 Z') +
      circle('planet', 1090, 190, 110) + path('band', 'M986 155 C1050 190 1130 190 1194 155 A110 110 0 0 1 1194 225 C1130 260 1050 260 986 225 A110 110 0 0 1 986 155 Z') +
      star(480, 100, 1, 8) + star(870, 100, 1, -10) + star(105, 450, 1, -8) + star(1160, 480, 1, 12) + star(960, 390, 1, 4) +
      path('moon', `M-20 760 Q320 650 640 700 T${W + 20} 740 V${H + 20} H-20 Z`) + oval('crater', 190, 800, 105, 36) + oval('crater', 1090, 795, 110, 36) + oval('crater', 800, 815, 80, 30) +
      hero(path('flame', 'M545 600 C480 710 580 760 635 850 C690 760 790 710 725 600 Z') + path('flame', 'M588 610 C570 680 612 705 635 765 C658 705 700 680 682 610 Z') +
        path('fin', 'M530 430 C440 470 410 540 415 630 L545 580 Z') + path('fin', 'M740 430 C830 470 860 540 855 630 L725 580 Z') +
        path('rocket', 'M535 575 C500 430 510 290 545 205 H725 C760 290 770 430 735 575 Z') +
        path('nose', 'M545 205 C565 130 600 70 635 40 C670 70 705 130 725 205 Z') +
        path('band', 'M524 505 H746 Q742 545 735 575 H535 Q528 545 524 505 Z') +
        circle('window', 635, 355, 112) + animalHead('fro', 635, 372, 1.08) +
        box('engine', 560, 572, 150, 48, 12)) +
      at(235, 610, 1, ink('M-60 0 H60', 10) + box('panel', -135, -38, 80, 76, 6) + box('panel', 55, -38, 80, 76, 6) + box('satellite', -42, -48, 84, 96, 14) + ink('M0 -48 V-80 M-22 -88 Q0 -70 22 -88'), -14);
  },

  sommerfugl: () => {
    const half =
      path('wing', 'M20 -40 C80 -260 280 -330 390 -250 C460 -180 400 -20 250 20 C160 45 60 30 20 -10 Z') +
      path('wing', 'M20 10 C120 40 260 40 310 110 C350 190 270 290 180 270 C90 250 40 130 20 60 Z') +
      path('inside', 'M75 -60 C120 -180 230 -245 300 -215 C350 -180 310 -60 215 -25 C160 -8 100 -10 75 -30 Z') +
      path('inside', 'M85 65 C150 75 230 90 250 135 C265 185 220 225 178 215 C130 200 100 130 85 65 Z') +
      circle('spot', 238, -132, 44) + circle('spot', 368, -190, 37) + circle('spot', 185, 145, 36);
    const corner = (x, y, turn) =>
      [-8, 98].map((aside) => part('leaf', at(x, y, 1.1, '<path d="M30 -10 C90 -60 160 -50 190 -5 C140 40 80 40 30 10 Z"/>', turn + aside))).join('') +
      part('flower', at(x, y, 1.15, [0, 60, 120, 180, 240, 300].map((a) => `<circle cy="-52" r="31" transform="rotate(${a})"/>`).join('') + '<circle r="42"/>')) + circle('middle', x, y, 38);
    return backdrop('sky') + corner(115, 115, 0) + corner(W - 115, 115, 90) + corner(W - 115, H - 115, 180) + corner(115, H - 115, 270) +
      hero(at(W / 2, 430, 1.12, half + `<g transform="scale(-1,1)">${half}</g>` +
        ink('M-12 -150 C-30 -230 -70 -270 -110 -275 M12 -150 C30 -230 70 -270 110 -275', 8) +
        path('body', 'M-34 -70 C-38 -10 -36 50 -30 80 H30 C36 50 38 -10 34 -70 Z') + path('body', 'M-30 80 C-26 170 -14 240 0 265 C14 240 26 170 30 80 Z') +
        circle('head', 0, -112, 52) + dot(-19, -120, 7) + dot(19, -120, 7) + ink('M-18 -96 Q0 -80 18 -96', 6)));
  },

  dino: () => {
    const plate = (x, y, turn, size = 1) => part('plate', at(x, y, size, '<path d="M-52 30 L0 -88 L52 30 Z"/>', turn));
    return backdrop('sky') + circle('sun', 120, 120, 80) +
      path('smoke', 'M905 130 C850 120 850 55 905 55 C920 10 1000 10 1010 50 C1075 40 1085 120 1025 130 Z') +
      path('volcano', 'M700 640 L900 180 H1030 L1290 640 Z') + path('lava', 'M900 180 H1030 L1078 265 C1085 320 1035 325 1025 280 C1020 370 960 370 955 290 C945 330 890 320 880 226 Z') +
      oval('hill', 250, 660, 520, 190) + box('ground', -20, 640, W + 40, 260) + oval('lake', 230, 795, 185, 46) +
      path('trunk', 'M95 640 C105 560 95 500 75 440 L125 425 C150 490 160 560 155 640 Z') +
      path('palm', 'M100 430 C60 350 0 350 -30 400 C10 400 40 420 60 460 Z') + path('palm', 'M95 435 C70 340 110 280 175 275 C155 320 145 370 130 440 Z') + path('palm', 'M115 440 C160 370 230 380 255 440 C215 430 180 440 140 475 Z') +
      hero(box('leg', 610, 590, 95, 165, 30) + box('leg', 850, 570, 90, 170, 30) +
        plate(530, 345, -10, 0.95) + plate(625, 312, -8, 1.05) + plate(728, 306, 0, 1.1) + plate(823, 336, 22, 1.05) + plate(902, 402, 42) + plate(972, 488, 48, 0.9) +
        path('dino', 'M262 232 C255 165 325 135 385 155 C440 172 440 230 432 280 C428 370 470 400 540 375 C660 320 810 345 890 455 C950 545 1060 590 1200 545 C1130 680 970 710 890 660 C770 705 570 705 480 650 C360 580 345 430 345 320 C300 320 268 285 262 232 Z') +
        circle('spot', 610, 480, 48) + circle('spot', 735, 455, 52) + circle('spot', 700, 590, 44) + circle('spot', 845, 565, 46) +
        box('leg', 500, 610, 105, 175, 32) + box('leg', 745, 615, 105, 170, 32) +
        `<g class="face"><circle cx="345" cy="212" r="15" fill="${INK}"/><circle cx="350" cy="207" r="5" fill="#fff"/></g>` + ink('M275 262 Q310 285 350 268', 8)) +
      oval('egg', 1040, 725, 50, 66, -10) + oval('egg', 1150, 725, 50, 66, 10) + path('nest', 'M955 755 H1235 C1230 810 1180 842 1095 842 C1010 842 960 810 955 755 Z');
  },
};
