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

// The colours things are painted in, with a darker one for the edge.
export const colours = [
  { id: 'roed', name: 'rød', fill: '#e5533d', edge: '#a93423' },
  { id: 'blaa', name: 'blå', fill: '#4f9fd0', edge: '#2f6f9c' },
  { id: 'gul', name: 'gul', fill: '#ffd034', edge: '#cf9a10' },
  { id: 'groen', name: 'grøn', fill: '#74c24e', edge: '#4a9330' },
  { id: 'orange', name: 'orange', fill: '#ff9f43', edge: '#d97a1f' },
  { id: 'lyseroed', name: 'lyserød', fill: '#ff9fc0', edge: '#e0708f' },
  { id: 'lilla', name: 'lilla', fill: '#a98be0', edge: '#7a5cb5' },
  { id: 'brun', name: 'brun', fill: '#a9713f', edge: '#74491f' },
];

// Things that are not animals, in the forms the voice needs. src/art.js draws them.
export const things = [
  { id: 'aeble', theme: 'mad', one: 'et æble', its: 'æblets', two: 'to æbler' },
  { id: 'banan', theme: 'mad', one: 'en banan', its: 'bananens', two: 'to bananer' },
  { id: 'gulerod', theme: 'mad', one: 'en gulerod', its: 'gulerodens', two: 'to gulerødder' },
  { id: 'ost', theme: 'mad', one: 'en ost', its: 'ostens', two: 'to oste' },
  { id: 'fisk', theme: 'mad', one: 'en fisk', its: 'fiskens', two: 'to fisk' },
  { id: 'koedben', theme: 'mad', one: 'et kødben', its: 'kødbenets', two: 'to kødben' },
  { id: 'bold', theme: 'legetoej', one: 'en bold', its: 'boldens', two: 'to bolde' },
  { id: 'klods', theme: 'legetoej', one: 'en klods', its: 'klodsens', two: 'to klodser' },
  { id: 'bil', theme: 'legetoej', one: 'en bil', its: 'bilens', two: 'to biler' },
  { id: 'bamse', theme: 'legetoej', one: 'en bamse', its: 'bamsens', two: 'to bamser' },
  { id: 'and', theme: 'legetoej', one: 'en and', its: 'andens', two: 'to ænder' },
  { id: 'ballon', theme: 'legetoej', one: 'en ballon', its: 'ballonens', two: 'to balloner' },
  { id: 'regnhat', theme: 'toej', one: 'en regnhat', its: 'regnhattens', two: 'to regnhatte' },
  { id: 'regnjakke', theme: 'toej', one: 'en regnjakke', its: 'regnjakkens', two: 'to regnjakker' },
  { id: 'gummistoevler', theme: 'toej', one: 'et par gummistøvler', its: 'gummistøvlernes', two: 'to par gummistøvler' },
  { id: 'hue', theme: 'toej', one: 'en hue', its: 'huens', two: 'to huer' },
  { id: 'halstoerklaede', theme: 'toej', one: 'et halstørklæde', its: 'halstørklædets', two: 'to halstørklæder' },
  { id: 'solbriller', theme: 'toej', one: 'et par solbriller', its: 'solbrillernes', two: 'to par solbriller' },
];

// What the cards and the shadows can show: six different ones in each theme.
// `clip` begins the id of the clip that names one of them.
const themed = (theme) => things.filter((thing) => thing.theme === theme).map((thing) => thing.id);
export const themes = [
  { id: 'dyr', name: 'Dyr', clip: 'navn', members: animals.map((animal) => animal.id) },
  { id: 'mad', name: 'Mad', clip: 'det', members: themed('mad') },
  { id: 'legetoej', name: 'Legetøj', clip: 'det', members: themed('legetoej') },
  { id: 'toej', name: 'Tøj', clip: 'det', members: themed('toej') },
];

// The two levels: easy and hard. They are picked by the picture of a girl of
// that age, who is drawn in src/art.js. `name` is for screen readers.
export const levels = [{ name: 'Barn på cirka 3 år' }, { name: 'Barn på 4 til 5 år' }];

// Every game below has `choices`: for each level a list of short games to
// choose from, in the order they are shown. What is in a choice is up to the
// game, except for `name`, which is for screen readers.

// One choice for each animal, with what is given for all of them.
const forEachAnimal = (more) => animals.map(({ id, name }, i) => ({ animal: id, name, ...more(i) }));

// Gemmeleg (hide and seek): where animals hide, and in each choice what the
// garden looks like and how many hide in each round. With earsOnly the animals
// duck lower, so only their ears show.
const gardens = [{ garden: 'sommer', name: 'Sommer' }, { garden: 'sne', name: 'Sne' }, { garden: 'nat', name: 'Nat' }];
export const hideSeek = {
  spots: [
    { id: 'trae', where: 'bag træet' },
    { id: 'hegn', where: 'bag hegnet' },
    { id: 'busk', where: 'bag busken' },
    { id: 'toende', where: 'i tønden' },
    { id: 'sten', where: 'bag stenen' },
    { id: 'kasse', where: 'i kassen' },
  ],
  choices: [
    gardens.map((garden) => ({ ...garden, rounds: [{ hide: 3 }, { hide: 4, earsOnly: true }] })),
    gardens.map((garden) => ({ ...garden, rounds: [{ hide: 4, earsOnly: true }, { hide: 5, earsOnly: true }] })),
  ],
};

// Vendespil (memory): what is on the cards, and how many pairs.
export const memory = { choices: [4, 6].map((pairs) => themes.map(({ id, name }) => ({ theme: id, name, pairs }))) };

// Skyggespil (shadows): what casts the shadows, and how many there are.
export const shadows = { choices: [5, 6].map((count) => themes.map(({ id, name }) => ({ theme: id, name, count }))) };

// Puslespil (jigsaw): which picture, and how many pieces across and down. The
// last three pictures on a level have more pieces than the first three.
export const puzzle = {
  choices: [[[3, 2], [3, 3]], [[4, 3], [4, 4]]].map(([fewer, more]) => forEachAnimal((i) => ({ cut: i < 3 ? fewer : more }))),
};

// Giv dyrene mad (feed the animals): the food, how many animals to feed, how
// many pieces of food there are too many, and whether it ends with the
// question about the two baskets.
const feedable = [{ id: 'aeble', many: 'æbler' }, { id: 'banan', many: 'bananer' }, { id: 'gulerod', many: 'gulerødder' }];
const meals = (counts, more) => counts.map((eaters, i) => {
  const { id, many } = feedable[i % feedable.length];
  return { food: id, eaters, spare: 2, name: `${eaters} dyr, ${many}`, ...more };
});
export const feeding = {
  foods: feedable,
  choices: [meals([3, 3, 4, 4, 5, 5], {}), meals([4, 4, 5, 5, 6, 6], { question: true })],
};

// Vaskeleg (washing): one animal is washed with a sponge and in the end dried
// with a towel. small gives more and smaller spots of mud. In between there
// can be a number of bubbles to pop, or foam to rinse off.
export const washing = {
  parts: [
    { id: 'oerer', name: 'ørerne' },
    { id: 'ansigt', name: 'ansigtet' },
    { id: 'mave', name: 'maven' },
    { id: 'foedder', name: 'fødderne' },
  ],
  choices: [forEachAnimal(() => ({ bubbles: 8 })), forEachAnimal(() => ({ small: true, rinse: true }))],
};

// Påklædning (dressing): the kinds of weather, and three pieces of clothing
// for each. `slot` is where on the body a piece goes. A choice is an animal, a
// kind of weather, and how many pieces that do not fit it lie on the shelf.
const weather = [
  { id: 'regn', line: 'Det regner!' },
  { id: 'sne', line: 'Det sner!' },
  { id: 'sol', line: 'Solen skinner!' },
];
export const dressing = {
  weather,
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
  choices: [2, 6].map((wrong, level) => forEachAnimal((i) => ({ weather: weather[(i + level) % weather.length].id, wrong }))),
};

// Hvad spiser dyrene? (what do the animals eat): the food each animal likes,
// and in each choice which animals are hungry and how many kinds of food there are.
const tables = (groups, kinds) => groups.map((group) => ({
  animals: group, kinds, name: group.map((id) => animals.find((animal) => animal.id === id).name).join(', '),
}));
export const favourites = {
  food: [
    { id: 'fisk', name: 'fisk', eater: 'kat' },
    { id: 'koedben', name: 'kødben', eater: 'hund' },
    { id: 'gulerod', name: 'gulerødder', eater: 'kanin' },
    { id: 'ost', name: 'ost', eater: 'mus' },
    { id: 'baer', name: 'bær', eater: 'raev' },
    { id: 'flue', name: 'fluer', eater: 'fro' },
  ],
  choices: [
    tables([['kat', 'kanin'], ['hund', 'mus'], ['raev', 'fro'], ['kanin', 'hund'], ['fro', 'kat'], ['mus', 'raev']], 4),
    tables([['kat', 'hund', 'kanin'], ['mus', 'raev', 'fro'], ['fro', 'kat', 'mus'], ['hund', 'kanin', 'raev'], ['raev', 'mus', 'kanin'], ['hund', 'fro', 'kat']], 6),
  ],
};

// Ryd op (tidy up): in each choice what the toys are sorted by (colour or
// kind), what the boxes are for, how many toys there are, and the wall.
export const tidying = {
  choices: [
    [
      { name: 'Rød, blå, gul', sort: 'colour', boxes: ['roed', 'blaa', 'gul'], toys: 9, wall: '#dcefe6' },
      { name: 'Bold, bil, bamse', sort: 'kind', boxes: ['bold', 'bil', 'bamse'], toys: 9, wall: '#fdeccb' },
      { name: 'Grøn, orange, lilla', sort: 'colour', boxes: ['groen', 'orange', 'lilla'], toys: 9, wall: '#dcebf7' },
      { name: 'And, klods, ballon', sort: 'kind', boxes: ['and', 'klods', 'ballon'], toys: 9, wall: '#f6dfe6' },
      { name: 'Lyserød, gul, blå', sort: 'colour', boxes: ['lyseroed', 'gul', 'blaa'], toys: 9, wall: '#e9e2f5' },
      { name: 'Bil, and, bold', sort: 'kind', boxes: ['bil', 'and', 'bold'], toys: 9, wall: '#e6f0d6' },
    ],
    [
      { name: 'Bold, klods, bil, bamse', sort: 'kind', boxes: ['bold', 'klods', 'bil', 'bamse'], toys: 12, wall: '#dcefe6' },
      { name: 'Rød, blå, gul, grøn', sort: 'colour', boxes: ['roed', 'blaa', 'gul', 'groen'], toys: 12, wall: '#fdeccb' },
      { name: 'And, ballon, bil, klods', sort: 'kind', boxes: ['and', 'ballon', 'bil', 'klods'], toys: 12, wall: '#dcebf7' },
      { name: 'Orange, lyserød, lilla, brun', sort: 'colour', boxes: ['orange', 'lyseroed', 'lilla', 'brun'], toys: 12, wall: '#e6f0d6' },
      { name: 'Bamse, and, bold, ballon', sort: 'kind', boxes: ['bamse', 'and', 'bold', 'ballon'], toys: 12, wall: '#e9e2f5' },
      { name: 'Ballon, bamse, klods, bil', sort: 'kind', boxes: ['ballon', 'bamse', 'klods', 'bil'], toys: 12, wall: '#f6dfe6' },
    ],
  ],
};

// Farvelæg (colouring): the pictures, which are drawn in src/motifs.js. The
// hard ones have more and smaller parts.
export const colouring = {
  choices: [
    [
      { motif: 'kanin', name: 'Kanin i haven' }, { motif: 'bil', name: 'Kat i bil' },
      { motif: 'fisk', name: 'Fisk' }, { motif: 'is', name: 'Is' },
      { motif: 'hus', name: 'Hus' }, { motif: 'skib', name: 'Hund på skib' },
      { motif: 'tog', name: 'Tog' }, { motif: 'ballon', name: 'Mus i luftballon' },
    ],
    [
      { motif: 'slot', name: 'Slot' }, { motif: 'raket', name: 'Frø i raket' },
      { motif: 'sommerfugl', name: 'Sommerfugl' }, { motif: 'dino', name: 'Dinosaur' },
    ],
  ],
};

// Cykeltur (bike ride): how long a ride takes, and in each choice who rides,
// how fast it goes (in scene units a second), how many seconds there are
// between the things in the way, and whether hedgehogs cross the path.
export const biking = {
  seconds: 55,
  choices: [
    forEachAnimal(() => ({ speed: 290, every: 4.6 })),
    forEachAnimal(() => ({ speed: 330, every: 3.5, hedgehogs: true })),
  ],
};

const capital = (word) => word[0].toUpperCase() + word.slice(1);

// clip id -> the Danish sentence that is spoken.
export const clips = {
  'gem-intro': 'Hej med dig! Dyrene leger gemmeleg. Kan du finde dem?',
  'gem-igen': 'Nu gemmer de sig igen!',
  'gem-slut': 'Hurra! Du fandt alle dyrene!',

  'vend-intro': 'Vendespil! Vend kortene, og find to ens.',
  'vend-slut': 'Hurra! Du fandt dem alle sammen!',

  'skyg-intro': 'Skyggespil! Find den rigtige skygge.',
  'skyg-slut': 'Hurra! Du fandt alle skyggerne!',

  'hov-igen': 'Hov, prøv igen!',

  'pus-intro': 'Puslespil! Sæt brikkerne på plads.',
  'pus-slut': 'Hurra! Du samlede hele billedet!',

  'mad-slut': 'Hurra! Alle dyrene er mætte!',

  'vask-bobler': 'Prik hul på alle sæbeboblerne!',
  'vask-skum': 'Nu skal skummet skylles af!',
  'vask-toer': 'Tør dyret med håndklædet!',
  'vask-slut': 'Hurra! Du er god til at vaske!',

  'toej-klar': 'Så er vi klar til at gå ud!',
  'toej-slut': 'Hurra! Nu kan vi lege udenfor!',

  'livret-intro': 'Hvad spiser dyrene? Giv dem den rigtige mad!',
  'livret-slut': 'Hurra! Du fandt den rigtige mad!',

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
  clips[`beskidt-${id}`] = `Åh nej, ${name} er beskidt! Tag svampen, og vask den!`;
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
for (const { id, one, its, two } of things) {
  clips[`det-${id}`] = `Det er ${one}!`;
  clips[`to-${id}`] = `${capital(two)}!`;
  clips[`skygge-${id}`] = `Find ${its} skygge!`;
}
for (const { id, many } of feeding.foods) {
  const { one } = things.find((thing) => thing.id === id);
  clips[`mad-intro-${id}`] = `Dyrene er sultne! Giv hvert dyr ${one}.`;
  clips[`mad-alle-${id}`] = `Alle fik ${one}!`;
  clips[`mad-kurv-${id}`] = `Hvilken kurv har lige så mange ${many}, som der er dyr?`;
}
for (const { id, where } of hideSeek.spots) {
  clips[`sted-${id}`] = `Den gemte sig ${where}.`;
}
