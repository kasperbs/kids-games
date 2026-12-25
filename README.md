# Kids games

Calm browser games for small children. No ads, no purchases, no points or streaks.

Three games for children from about age 3, chosen from a picture menu. They
share six animals and a Danish voice, and each game is a few short rounds and
then it ends.

- **Gemmeleg** (hide and seek): animals hide in a garden with their ears and
  eyes peeking out. The voice asks for one at a time and the child taps where
  it hides.
- **Vendespil** (memory): turn two cards at a time and find two of the same
  animal.
- **Skyggespil** (shadows): drag each animal to its own shadow, or tap the
  shadow.

It is laid out for a phone held sideways and also works on a tablet.

## How it is put together

- `src/data.js`: the animals, each game's settings and every spoken line.
- `src/art.js`: all the drawings.
- `src/app.js`: the menu and what the games share. Each game is one file in
  `src/games/`.

## Run it

It is a static site with no build step. Serve the folder and open it:

    python3 -m http.server 8765

Then open http://127.0.0.1:8765

## Change what is said

All spoken lines live in `src/data.js`. After changing them, make the sound
files for the new and changed lines:

    node scripts/make-voice.mjs

The voice is [Røst v3](https://huggingface.co/CoRal-project/roest-v3-chatterbox-500m),
an open Danish voice model from the Alexandra Institute (OpenRAIL licence). It
runs on this computer and needs a one-time setup, described at the top of
`scripts/make-voice.mjs`. The script needs macOS for the last step, which
packs the sound files.
