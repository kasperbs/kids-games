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

// Gemmeleg (hide and seek): where animals hide, and how many hide in each
// round. The rounds together use every animal once.
export const hideSeek = {
  spots: [
    { id: 'trae', where: 'bag træet' },
    { id: 'hegn', where: 'bag hegnet' },
    { id: 'busk', where: 'bag busken' },
    { id: 'toende', where: 'i tønden' },
    { id: 'sten', where: 'bag stenen' },
    { id: 'kasse', where: 'i kassen' },
  ],
  rounds: [1, 2, 3],
};

// Vendespil (memory): how many pairs of cards in each round. The last round
// has one pair of every animal.
export const memory = { rounds: [3, 4, 6] };

// Skyggespil (shadows): how many shadows in each round. The rounds together
// use every animal once.
export const shadows = { rounds: [2, 4] };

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
};
praise.forEach((text, i) => { clips[`ros-${i}`] = text; });
for (const { id, name, plural } of animals) {
  clips[`hvor-${id}`] = `Hvor er ${name}?`;
  clips[`fandt-${id}`] = `Du fandt ${name}!`;
  clips[`hov-${id}`] = `Hov, det er ${name}!`;
  clips[`navn-${id}`] = `${capital(name)}!`;
  clips[`to-${id}`] = `To ${plural}!`;
  clips[`skygge-${id}`] = `Find ${name}s skygge!`;
}
for (const { id, where } of hideSeek.spots) {
  clips[`sted-${id}`] = `Den gemte sig ${where}.`;
}
