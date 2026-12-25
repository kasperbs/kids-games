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

// The counting words, from one upwards.
export const numbers = ['en', 'to', 'tre', 'fire', 'fem', 'seks', 'syv', 'otte', 'ni'];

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

// Tælleleg (counting): the fewest and the most animals in each question.
export const counting = {
  levels: [
    [[1, 3], [1, 3], [2, 4], [2, 4], [3, 5]],
    [[1, 3], [2, 4], [3, 5], [4, 6], [6, 9]],
    [[4, 6], [5, 7], [6, 8], [7, 9], [7, 9]],
  ],
};

// Hvem mangler? (who is missing): how many animals stand in the row in each round.
export const missing = { levels: [[3, 3, 4, 4], [3, 4, 4, 5], [4, 5, 5, 5]] };

// Mønsterleg (patterns): one pattern per round. Each letter is an animal, and
// the last one is left for the child to find.
export const patterns = {
  levels: [
    ['ABABA', 'ABABAB', 'ABABA', 'ABABAB'],
    ['ABABAB', 'ABABA', 'AABAAB', 'ABBABB', 'ABCABC'],
    ['AABAAB', 'ABBABB', 'ABCABC', 'ABCABCA', 'AABBAAB'],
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

  'tael-intro': 'Tælleleg! Kan du tælle dyrene?',
  'tael-slut': 'Hurra! Du er god til at tælle!',

  'mangl-intro': 'Hvem mangler? Se godt på dyrene!',
  'mangl-se': 'Se godt på dyrene!',
  'mangl-hvem': 'Hvem mangler?',
  'mangl-slut': 'Hurra! Du huskede dem alle sammen!',

  'moen-intro': 'Mønsterleg! Hvad kommer nu?',
  'moen-hvad': 'Hvad kommer nu?',
  'moen-slut': 'Hurra! Du fandt alle mønstrene!',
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
  clips[`mange-${id}`] = `Hvor mange ${plural} kan du se?`;
  clips[`var-${id}`] = `Det var ${name}!`;
}
for (const { id, where } of hideSeek.spots) {
  clips[`sted-${id}`] = `Den gemte sig ${where}.`;
}
