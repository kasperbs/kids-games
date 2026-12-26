# Kids games

Calm browser games for small children. No ads, no purchases, no points or streaks.

Eleven games for children of about 3 to 5, chosen from a picture menu. They
share six animals and a Danish voice.

The child picks a game, then how hard it should be, and then one short game
from a list of pictures. Everything in the list can be picked from the start,
and what has been finished gets a tick until the page is closed. An arrow under
the home button goes one step back.

The two levels are picked by the picture of a girl of about 3 or of 4 to 5
years.

- **Gemmeleg** (hide and seek): animals hide in a garden and peek out. The
  voice asks for one at a time and the child taps where it hides. The list has
  the garden in summer, in snow and at night.
- **Vendespil** (memory): turn two cards at a time and find two of the same.
  The list has animals, food, toys and clothes.
- **Skyggespil** (shadows): drag each animal or thing to its own shadow, or tap
  the shadow. The list is the same as in Vendespil.
- **Puslespil** (jigsaw): drag the pieces of a picture into place.
- **Giv dyrene mad** (feed the animals): give each animal one piece of food, by
  dragging or tapping it, while the voice counts. On the hard level the child
  then picks the basket with as many pieces as there are animals.
- **Vaskeleg** (washing): wash the mud off an animal with a sponge while the
  voice names the parts of the body, then dry it with a towel. In between there
  are soap bubbles to pop on the easy level, and foam to rinse off with a shower
  on the hard level.
- **Påklædning** (dressing): look out of the window at the weather and dress an
  animal for rain, snow or sun. Some clothes on the shelf do not fit the
  weather.
- **Hvad spiser dyrene?** (what do the animals eat): find the food each animal
  likes, for two animals or for three.
- **Ryd op** (tidy up): put the toys on the floor into the right boxes, sorted
  by colour or by kind.
- **Farvelæg** (colouring): pick colours and fill in a picture. The child says
  when it is finished.
- **Cykeltur** (bike ride): steer an animal on a bike around puddles and stones
  and pick up apples on the way home.

It is laid out for a phone held sideways. `Plan.md` is the plan that the last
seven of the games were built from.

## Rules every game follows

- **No reading.** Nothing on screen needs reading, and that includes digits.
  Everything is said aloud in Danish.
- **Nobody loses.** A wrong move wobbles or glides back. No points, timers,
  lives or streaks.
- **Short, with a real ending.** What is picked in a list takes about a minute
  and ends with `s.finale(...)`. Then the child can play it again, go to the
  list, or take the next one. When nothing is picked for five seconds the next
  one starts, and after the last one the list comes.
- **Nothing is locked.** No part of a game depends on having finished another.
- **Forgiving fingers.** Big targets. A drag that ends near the right place
  counts. Where it makes sense, a tap does the same as a drag.
- **Phone held sideways.** The scene is 2000 x 920 units. Keep the top left
  corner (about 170 wide and 310 high) free for the home and back buttons.
- **Two levels.** Easy suits a child of about 3, hard a child of 4 to 5.

## How it is put together

- `src/data.js`: the animals and other things, each game's lists and every
  spoken line.
- `src/art.js`: all the drawings, except the pictures to colour in, which are
  in `src/motifs.js`.
- `src/app.js`: the menu, the levels, the lists, the ending and what the games
  share. Each game is one file in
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

It plays the first short game in every list on the easy level, and ends with
PASSED or FAILED. This plays everything on both levels, about 120 short games,
which takes a long time:

    CHOICES=all LEVEL=0 node tests/playall.mjs && CHOICES=all LEVEL=1 node tests/playall.mjs

The top of the file says how to play only some of it.

It cannot hear, so new spoken lines still need a person to listen.

## Add a game

1. **Settings and spoken lines** go in `src/data.js`: an exported object with
   `choices` (a list of short games for each of the two levels, each with a
   `name` for screen readers), and the lines in `clips`. A list can have up to
   twelve.
2. **Drawings** go in `src/art.js`, as functions that return SVG text. Animals
   are drawn around the middle of the head: `animalArt[id]()` reaches from
   about -164 (rabbit ears) to +178 (feet), and is about 190 wide.
   `animalArt[id](false)` draws the head only.
3. **The game** is one file in `src/games/` with a default export:
   `{ name, tile: () => svgText, choices, picture: (choice) => svgText, play(s) {} }`.
   `tile` is the picture on the menu, and `picture` the one in the list. `play`
   draws into `s.svg` and runs what was picked.
4. **Register it** in the `games` list in `src/app.js`. The order of the list
   is the order of the menu.
5. **Sound files:** run `node scripts/make-voice.mjs` (see below).
6. **Test driver:** add a driver for the game to `tests/playall.mjs`, at the
   same place in its `drivers` list as the game has in the menu. Then run the
   test on both levels.
7. **This file:** add the game to the list at the top.

What `play(s)` gets to work with:

| | |
|---|---|
| `s.svg` | the scene to draw in |
| `s.choice` | what was picked in the list: one of the game's `choices` |
| `s.say(...clipIds)` | speak clips in a row; a newer call cuts an older one short; resolves `true` if it finished |
| `s.sleep(ms)`, `s.later(fn, ms)`, `s.cancel(timer)` | waiting; all of them stop when the game is left |
| `s.frame(step)` | calls `step(seconds)` for every picture the screen shows, with the time since the last one; returns a function that stops it |
| `s.on(type, handler)` | listen on the scene; removed when the game is left |
| `s.praise()` | the id of a random praise clip |
| `s.sparkle(x, y, size)` | a burst of stars; `size` is optional, 1 is the normal size |
| `s.finale(endClip)` | the ending: animals cheer, confetti, then the child picks what comes next |

Use only these for waiting and listening, so that a game stops cleanly when
the child presses home or back.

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
2. Add it to `colouring` in `src/data.js`. Easy means 10 to 25 parts, hard 28
   or more.
3. Run the test for Farvelæg. It tells when a part is too small for a finger.

## Change what is said

All spoken lines live in `src/data.js`. After changing them, make the sound
files for the new and changed lines:

    node scripts/make-voice.mjs

The voice is [Røst v3](https://huggingface.co/CoRal-project/roest-v3-chatterbox-500m),
an open Danish voice model from the Alexandra Institute (OpenRAIL licence). It
runs on this computer and needs a one-time setup, described at the top of
`scripts/make-voice.mjs`. The script needs macOS for the last step, which
packs the sound files.
