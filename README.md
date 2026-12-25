# Kids games

Calm browser games for small children. No ads, no purchases, no points or streaks.

Seven games for children of about 3 to 5, chosen from a picture menu. They
share six animals and a Danish voice, and each game is a few short rounds and
then it ends. After picking a game the child picks one, two or three stars:
the easy, the middle or the hard level.

- **Gemmeleg** (hide and seek): animals hide in a garden and peek out. The
  voice asks for one at a time and the child taps where it hides.
- **Vendespil** (memory): turn two cards at a time and find two of the same
  animal.
- **Skyggespil** (shadows): drag each animal to its own shadow, or tap the
  shadow.
- **Puslespil** (jigsaw): drag the pieces of a picture into place.
- **Tælleleg** (counting): count the animals and pick the right number.
- **Hvem mangler?** (who is missing): look at the animals, then work out
  which one left behind the curtain.
- **Mønsterleg** (patterns): pick the animal that comes next in the row.

It is laid out for a phone held sideways.

## How it is put together

- `src/data.js`: the animals, each game's levels and every spoken line.
- `src/art.js`: all the drawings.
- `src/app.js`: the menu and what the games share. Each game is one file in
  `src/games/`.
- `src/choices.js`: the row of cards to choose from, used by the question games.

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
