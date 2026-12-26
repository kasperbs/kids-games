// The one home for game content: the animals, the settings of each game and
// every spoken line. The games read it, and scripts/make-voice.mjs turns
// `clips` into the sound files in audio/.

export const animals = [
  { id: 'kat', name: 'katten', plural: 'katte' },
  { id: 'hund', name: 'hunden', plural: 'hunde' },
  { id: 'kanin', name: 'kaninen', plural: 'kaniner' },
  { id: 'mus', name: 'musen', plural: 'mus' },
  { id: 'raev', name: 'ræven', plural: 'ræve' },
  { id: 'fro', name: 'frøen', plural: 'frøer' },
];

// Said when the child gets something right. One is picked at random.
export const praise = ['Sådan!', 'Flot klaret!', 'Super!', 'Godt gået!', 'Ja, rigtigt!', 'Hvor er du dygtig!'];

// The counting words, from one upwards. A game cannot count further than this.
export const numbers = ['en', 'to', 'tre', 'fire', 'fem', 'seks'];

// The colours things are painted in, with a darker one for the edge. `toys`
// marks the ones that are used for toys and boxes.
export const colours = [
  { id: 'roed', name: 'rød', fill: '#e5533d', edge: '#a93423', toys: true },
  { id: 'blaa', name: 'blå', fill: '#4f9fd0', edge: '#2f6f9c', toys: true },
  { id: 'gul', name: 'gul', fill: '#ffd034', edge: '#cf9a10', toys: true },
  { id: 'groen', name: 'grøn', fill: '#74c24e', edge: '#4a9330', toys: true },
  { id: 'orange', name: 'orange', fill: '#ff9f43', edge: '#d97a1f' },
  { id: 'lyseroed', name: 'lyserød', fill: '#ff9fc0', edge: '#e0708f' },
  { id: 'lilla', name: 'lilla', fill: '#a98be0', edge: '#7a5cb5' },
  { id: 'brun', name: 'brun', fill: '#a9713f', edge: '#74491f' },
];

// Every game has three levels, picked with one, two or three stars. A level
// is a list of rounds, from the first round to the last.

// Gemmeleg (hide and seek): where animals hide, and how many hide in each
// round. With earsOnly the animals duck lower, so only their ears show.
export const hideSeek = {
  spots: [
    { id: 'trae', where: 'bag træet' },
    { id: 'hegn', where: 'bag hegnet' },
    { id: 'busk', where: 'bag busken' },
    { id: 'toende', where: 'i tønden' },
    { id: 'sten', where: 'bag stenen' },
    { id: 'kasse', where: 'i kassen' },
  ],
  levels: [
    [{ hide: 1 }, { hide: 2 }, { hide: 3 }],
    [{ hide: 2 }, { hide: 3 }, { hide: 4, earsOnly: true }],
    [{ hide: 3, earsOnly: true }, { hide: 4, earsOnly: true }, { hide: 5, earsOnly: true }],
  ],
};

// Vendespil (memory): how many pairs of cards in each round.
export const memory = { levels: [[2, 3, 4], [3, 4, 6], [4, 6, 6]] };

// Skyggespil (shadows): how many shadows in each round.
export const shadows = { levels: [[2, 3], [3, 6], [6, 6]] };

// Puslespil (jigsaw): how many pieces across and down in each round.
export const puzzle = {
  levels: [
    [[2, 2], [2, 2], [3, 2]],
    [[2, 2], [3, 2], [3, 3]],
    [[3, 3], [4, 3], [4, 4]],
  ],
};

// Giv dyrene mad (feed the animals): how many animals to feed in each round,
// how many apples there are too many, and whether the round ends with the
// question about the two baskets.
export const feeding = {
  levels: [
    [{ eaters: 2, spare: 0 }, { eaters: 2, spare: 0 }, { eaters: 3, spare: 0 }],
    [{ eaters: 3, spare: 2 }, { eaters: 4, spare: 2 }, { eaters: 5, spare: 2 }],
    [{ eaters: 4, spare: 2, question: true }, { eaters: 5, spare: 2, question: true }, { eaters: 6, spare: 2, question: true }],
  ],
};

// Vaskeleg (washing): one animal in each round. It is washed with a sponge and
// in the end dried with a towel. small gives more and smaller spots of mud. In
// between there can be a number of bubbles to pop, or foam to rinse off.
export const washing = {
  parts: [
    { id: 'oerer', name: 'ørerne' },
    { id: 'ansigt', name: 'ansigtet' },
    { id: 'mave', name: 'maven' },
    { id: 'foedder', name: 'fødderne' },
  ],
  levels: [
    [{}, {}],
    [{ bubbles: 8 }, { bubbles: 8 }],
    [{ small: true, rinse: true }, { small: true, rinse: true }, { small: true, rinse: true }],
  ],
};

// Påklædning (dressing): the kinds of weather, and three pieces of clothing
// for each. `slot` is where on the body a piece goes. A game has one round for
// each kind of weather, and the levels say how many pieces that do not fit the
// weather lie on the shelf in each round.
export const dressing = {
  weather: [
    { id: 'regn', line: 'Det regner!' },
    { id: 'sne', line: 'Det sner!' },
    { id: 'sol', line: 'Solen skinner!' },
  ],
  clothes: [
    { id: 'regnhat', name: 'regnhatten', weather: 'regn', slot: 'hat' },
    { id: 'regnjakke', name: 'regnjakken', weather: 'regn', slot: 'body' },
    { id: 'gummistoevler', name: 'gummistøvlerne', weather: 'regn', slot: 'feet' },
    { id: 'hue', name: 'huen', weather: 'sne', slot: 'hat' },
    { id: 'halstoerklaede', name: 'halstørklædet', weather: 'sne', slot: 'neck' },
    { id: 'vinterstoevler', name: 'vinterstøvlerne', weather: 'sne', slot: 'feet' },
    { id: 'solhat', name: 'solhatten', weather: 'sol', slot: 'hat' },
    { id: 'solbriller', name: 'solbrillerne', weather: 'sol', slot: 'eyes' },
    { id: 'sandaler', name: 'sandalerne', weather: 'sol', slot: 'feet' },
  ],
  levels: [[0, 0, 0], [2, 2, 2], [6, 6, 6]],
};

// Hvad spiser dyrene? (what do the animals eat): the food each animal likes,
// and for each round how many animals and how many kinds of food there are.
const one = (food) => Array.from({ length: animals.length }, () => ({ eaters: 1, food }));
export const favourites = {
  food: [
    { id: 'fisk', name: 'fisk', eater: 'kat' },
    { id: 'koedben', name: 'kødben', eater: 'hund' },
    { id: 'gulerod', name: 'gulerødder', eater: 'kanin' },
    { id: 'ost', name: 'ost', eater: 'mus' },
    { id: 'baer', name: 'bær', eater: 'raev' },
    { id: 'flue', name: 'fluer', eater: 'fro' },
  ],
  levels: [one(2), one(4), [{ eaters: 3, food: 6 }, { eaters: 3, food: 6 }]],
};

// Ryd op (tidy up): the kinds of toys, and for each round what the toys are
// sorted by, how many boxes there are and how many toys.
export const tidying = {
  kinds: [
    { id: 'bold', name: 'en bold' },
    { id: 'klods', name: 'en klods' },
    { id: 'bil', name: 'en bil' },
    { id: 'bamse', name: 'en bamse' },
  ],
  levels: [
    [{ sort: 'colour', boxes: 2, toys: 6 }, { sort: 'colour', boxes: 2, toys: 6 }],
    [{ sort: 'colour', boxes: 3, toys: 9 }, { sort: 'colour', boxes: 3, toys: 9 }],
    [{ sort: 'kind', boxes: 4, toys: 8 }, { sort: 'kind', boxes: 4, toys: 8 }],
  ],
};

// Farvelæg (colouring): the pictures to choose from, from easy to hard. More
// stars means more and smaller parts. They are drawn in src/motifs.js.
export const colouring = [
  { id: 'kanin', name: 'Kanin i haven', stars: 1 },
  { id: 'bil', name: 'Kat i bil', stars: 1 },
  { id: 'fisk', name: 'Fisk', stars: 1 },
  { id: 'is', name: 'Is', stars: 1 },
  { id: 'hus', name: 'Hus', stars: 2 },
  { id: 'skib', name: 'Hund på skib', stars: 2 },
  { id: 'tog', name: 'Tog', stars: 2 },
  { id: 'ballon', name: 'Mus i luftballon', stars: 2 },
  { id: 'slot', name: 'Slot', stars: 3 },
  { id: 'raket', name: 'Frø i raket', stars: 3 },
  { id: 'sommerfugl', name: 'Sommerfugl', stars: 3 },
  { id: 'dino', name: 'Dinosaur', stars: 3 },
];

// Cykeltur (bike ride): how long a ride takes, and for each level one ride:
// how many lanes, how fast (in scene units a second), how many seconds there
// are between the things in the way, and whether hedgehogs cross the path.
export const biking = {
  seconds: 55,
  levels: [
    [{ lanes: 2, speed: 240, every: 6.5 }],
    [{ lanes: 3, speed: 290, every: 4.6 }],
    [{ lanes: 3, speed: 330, every: 3.5, hedgehogs: true }],
  ],
};

const capital = (word) => word[0].toUpperCase() + word.slice(1);

// clip id -> the Danish sentence that is spoken.
export const clips = {
  tak: 'Tak for legen!',

  'gem-intro': 'Hej med dig! Dyrene leger gemmeleg. Kan du finde dem?',
  'gem-igen': 'Nu gemmer de sig igen!',
  'gem-slut': 'Hurra! Du fandt alle dyrene!',

  'vend-intro': 'Vendespil! Vend kortene, og find to ens dyr.',
  'vend-flere': 'Nu kommer der flere kort!',
  'vend-slut': 'Hurra! Du fandt dem alle sammen!',

  'skyg-intro': 'Skyggespil! Hjælp dyrene med at finde deres skygge.',
  'skyg-flere': 'Her kommer flere skygger!',
  'skyg-slut': 'Hurra! Alle dyrene fandt deres skygge!',

  'hov-igen': 'Hov, prøv igen!',

  'pus-intro': 'Puslespil! Sæt brikkerne på plads.',
  'pus-nyt': 'Her kommer et nyt puslespil!',
  'pus-slut': 'Hurra! Du samlede dem alle sammen!',

  'mad-intro': 'Dyrene er sultne! Giv hvert dyr et æble.',
  'mad-alle': 'Alle fik et æble!',
  'mad-kurv': 'Hvilken kurv har lige så mange æbler, som der er dyr?',
  'mad-slut': 'Hurra! Alle dyrene er mætte!',

  'vask-intro': 'Åh nej, dyrene er beskidte! Tag svampen, og vask dem!',
  'vask-bobler': 'Prik hul på alle sæbeboblerne!',
  'vask-skum': 'Nu skal skummet skylles af!',
  'vask-toer': 'Tør dyret med håndklædet!',
  'vask-slut': 'Hurra! Alle dyrene er rene!',

  'toej-klar': 'Så er vi klar til at gå ud!',
  'toej-slut': 'Hurra! Alle dyrene fik tøj på!',

  'livret-intro': 'Hvad spiser dyrene? Giv dem den rigtige mad!',
  'livret-slut': 'Hurra! Alle dyrene fik den rigtige mad!',

  'ryd-intro': 'Sikke et rod! Kan du rydde op?',
  'ryd-colour': 'Læg legetøjet i kassen med samme farve!',
  'ryd-kind': 'Læg legetøjet i den rigtige kasse!',
  'ryd-paent': 'Hvor er her pænt!',
  'ryd-slut': 'Hurra! Du har ryddet det hele op!',

  'farve-intro': 'Farvelæg! Vælg en farve og mal.',
  'farve-klar': 'Tryk på den grønne knap, når du er færdig!',
  'farve-slut': 'Hurra! Sikke et flot billede!',

  'cykel-intro': 'Cykeltur! Styr uden om vandpytterne.',
  'cykel-styr': 'Brug fingeren til at styre cyklen!',
  'cykel-snart': 'Nu er vi snart hjemme!',
  'cykel-slut': 'Hurra! Vi kom helt hjem!',
};
// The voice model cannot speak a line of only two letters, so the two shortest
// counting words are written in a way it can: with an accent, and after a dash.
const shortWords = { en: 'Én.', to: '- To.' };
numbers.forEach((word, i) => { clips[`tal-${i + 1}`] = shortWords[word] ?? `${capital(word)}.`; });
praise.forEach((text, i) => { clips[`ros-${i}`] = text; });
for (const { id, name, plural } of animals) {
  clips[`hvor-${id}`] = `Hvor er ${name}?`;
  clips[`fandt-${id}`] = `Du fandt ${name}!`;
  clips[`hov-${id}`] = `Hov, det er ${name}!`;
  clips[`navn-${id}`] = `${capital(name)}!`;
  clips[`to-${id}`] = `To ${plural}!`;
  clips[`skygge-${id}`] = `Find ${name}s skygge!`;
  clips[`saml-${id}`] = `Du samlede ${name}!`;
  clips[`ren-${id}`] = `Nu er ${name} ren!`;
  clips[`sulten-${id}`] = `${capital(name)} er sulten. Hvad spiser ${name}?`;
  clips[`spiser-${id}`] = `${capital(name)} spiser ${favourites.food.find((food) => food.eater === id).name}!`;
}
for (const { id, name } of washing.parts) {
  clips[`vask-${id}`] = `Vask ${name}!`;
}
for (const { id, line } of dressing.weather) {
  clips[`vejr-${id}`] = `${line} Hvad skal vi have på?`;
}
for (const { id, name } of dressing.clothes) {
  clips[`paa-${id}`] = `Nu er ${name} på!`;
}
for (const { id, name } of colours) {
  clips[`det-${id}`] = `Den er ${name}!`;
}
for (const { id, name } of tidying.kinds) {
  clips[`det-${id}`] = `Det er ${name}!`;
}
for (const { id, where } of hideSeek.spots) {
  clips[`sted-${id}`] = `Den gemte sig ${where}.`;
}
