# Kids games

Calm browser games for small children. No ads, no purchases, no points or streaks.

Eleven games for children of about 3 to 5, chosen from a picture menu. They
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
- **Giv dyrene mad** (feed the animals): give each animal one apple, by
  dragging or tapping it, while the voice counts. On three stars the child
  then picks the basket with as many apples as there are animals.
- **Vaskeleg** (washing): wash the mud off an animal with a sponge while the
  voice names the parts of the body, then dry it with a towel. In between there
  are soap bubbles to pop on two stars, and foam to rinse off with a shower on
  three stars.
- **Påklædning** (dressing): look out of the window at the weather and dress an
  animal for rain, snow or sun. On two and three stars there are also clothes
  that do not fit the weather.
- **Hvad spiser dyrene?** (what do the animals eat): find the food each animal
  likes. On three stars there are three animals at once.
- **Ryd op** (tidy up): put the toys on the floor into the right boxes, sorted
  by colour, or by kind on three stars.
- **Farvelæg** (colouring): choose one of twelve pictures, pick colours and
  fill it in. The child says when it is finished.
- **Cykeltur** (bike ride): steer an animal on a bike around puddles and stones
  and pick up apples on the way home.

It is laid out for a phone held sideways. `Plan.md` describes the games that
are planned next.

## Rules every game follows

- **No reading.** Nothing on screen needs reading, and that includes digits.
  Everything is said aloud in Danish.
- **Nobody loses.** A wrong move wobbles or glides back. No points, timers,
  lives or streaks.
- **Short, with a real ending.** A game is a few rounds of one to two minutes
  in total and ends with `s.finale(...)`. It never loops by itself.
- **Forgiving fingers.** Big targets. A drag that ends near the right place
  counts. Where it makes sense, a tap does the same as a drag.
- **Phone held sideways.** The scene is 2000 x 920 units. Keep the top left
  corner (about 180 x 180 units) free for the home button.
- **Three levels.** One, two and three stars, each a full game. One star suits
  a three-year-old, three stars stretches a five-year-old. A game with its own
  pictures to choose from marks each picture with its stars instead.

## How it is put together

- `src/data.js`: the animals, each game's levels and every spoken line.
- `src/art.js`: all the drawings, except the pictures to colour in, which are
  in `src/motifs.js`.
- `src/app.js`: the menu and what the games share. Each game is one file in
  `src/games/`.
- `src/choices.js`: a row of pictures to choose from, for a game that asks a
  question.
- `src/drag.js`: dragging a thing to a target, or sending it there with a tap.
  It also turns a touch into scene units.
- `src/give.js`: an animal eats what it is given, or says no.
- `src/prompter.js`: says what to do, and says it again when the child does
  nothing.

## Run it

It is a static site with no build step. Serve the folder and open it:

    python3 -m http.server 8765

Then open http://127.0.0.1:8765

## Test it

With the site being served, this plays every game from the menu to its
ending in a headless Chrome and saves screenshots in `tests/shots/`:

    node tests/playall.mjs

It plays the middle level and ends with PASSED or FAILED. To cover all three
levels:

    LEVEL=0 node tests/playall.mjs && LEVEL=1 node tests/playall.mjs && LEVEL=2 node tests/playall.mjs

It cannot hear, so new spoken lines still need a person to listen.

## Add a game

1. **Settings and spoken lines** go in `src/data.js`: an exported object with
   `levels` (three lists of rounds), and the lines in `clips`.
2. **Drawings** go in `src/art.js`, as functions that return SVG text. Animals
   are drawn around the middle of the head: `animalArt[id]()` reaches from
   about -164 (rabbit ears) to +178 (feet), and is about 190 wide.
   `animalArt[id](false)` draws the head only.
3. **The game** is one file in `src/games/` with a default export:
   `{ name, tile: () => svgText, play(s) {} }`. `tile` is the picture on the
   menu. `play` draws into `s.svg` and runs the game.
4. **Register it** in the `games` list in `src/app.js`. The order of the list
   is the order of the menu.
5. **Sound files:** run `node scripts/make-voice.mjs` (see below).
6. **Test driver:** add a driver for the game to `tests/playall.mjs`, at the
   same place in its `drivers` list as the game has in the menu. Then run the
   three-level command above.
7. **This file:** add the game to the list at the top.

What `play(s)` gets to work with:

| | |
|---|---|
| `s.svg` | the scene to draw in |
| `s.level` | 0, 1 or 2: which level was picked, or the number of the picture in a game with `choices` |
| `s.say(...clipIds)` | speak clips in a row; a newer call cuts an older one short; resolves `true` if it finished |
| `s.sleep(ms)`, `s.later(fn, ms)`, `s.cancel(timer)` | waiting; all of them stop when the game is left |
| `s.frame(step)` | calls `step(seconds)` for every picture the screen shows, with the time since the last one; returns a function that stops it |
| `s.on(type, handler)` | listen on the scene; removed when the game is left |
| `s.praise()` | the id of a random praise clip |
| `s.sparkle(x, y, size)` | a burst of stars; `size` is optional, 1 is the normal size |
| `s.finale(endClip)` | the ending: animals cheer, confetti, then the play-again button |

Use only these for waiting and listening, so that a game stops cleanly when
the child presses home.

Things that have bitten before:

- The voice model crashes on a line of only two letters and is weakest on
  one-word lines. Prefer lines of three words or more.
- Things that pop in use the CSS class `dealt`. Remove it before starting
  another animation on the same element (`replay(el, name, ['dealt'])`).
- Move things by the seconds that `s.frame` gives, not by a fixed amount per
  picture. Phones do not all show the same number of pictures a second.
- An invisible element still catches taps. Give it `pointer-events: none`.

## Add a picture to colour in

1. Draw it in `src/motifs.js` as a function that returns SVG text, made of
   parts that each take one colour.
2. Add it to `colouring` in `src/data.js`, among the pictures with as many
   stars. One star means 10 to 15 parts, two stars 18 to 25, three stars 28 or
   more.
3. Run the test for Farvelæg. It tells when a part is too small for a finger.

The page has room for twelve pictures, four for each number of stars. More need
a new layout.

## Change what is said

All spoken lines live in `src/data.js`. After changing them, make the sound
files for the new and changed lines:

    node scripts/make-voice.mjs

The voice is [Røst v3](https://huggingface.co/CoRal-project/roest-v3-chatterbox-500m),
an open Danish voice model from the Alexandra Institute (OpenRAIL licence). It
runs on this computer and needs a one-time setup, described at the top of
`scripts/make-voice.mjs`. The script needs macOS for the last step, which
packs the sound files.
