# Plan: the next games

Eight pieces of work, each its own entry below: one rework of an existing
game, one clean-up, and six new games. A new session can pick up any entry and
build it.

Read `README.md` first. It holds the rules every game follows, the steps for
adding a game, and how to test. `CLAUDE.md` says what may go in this public
repository.

## Why these games

This comes from watching the games being played:

- The two logic games (who is missing, patterns) were too hard and not fun
  enough for a child of about four. They have been removed.
- The counting game uses written numbers, which a child that age does not
  know yet.
- Doing things with a finger was asked for instead: cleaning, dressing,
  steering a bike round obstacles.

## Recommended order

1, 2, 3, 4, 7, 6, 5, 8. This is a recommendation, not a decision.

- The feeding rework first, because it fixes a game that is live and brings
  the shared drag code that the later games use.
- Washing and dressing next: they build on dragging and rubbing only.
- The bike ride late, because it is the only one that needs a running game
  loop.
- It is worth building one game at a time and letting a child try it before
  starting the next, since two games have already been built and removed.

## Shared: one home for dragging

`src/drag.js` is the one home for dragging. It covers picking a thing up,
following the finger, finding the nearest target within reach when the finger
lets go, gliding back when there is none, and sending a thing to a target with
a tap. It also turns a touch into scene units. The comments in the file
describe how a game uses it.

Entries 4, 6 and 7 use it for dragging. Entry 3 uses it to turn touches into
scene units.

---

## 1. Giv dyrene mad (feed the animals): rework of Tælleleg

**Status.** Built, including `src/drag.js`.

**Idea.** Counting by doing, with no written numbers. Each animal gets one
apple. This teaches "one for each" and "the same amount", which come before
knowing the digits.

**How it plays.**
- Some animals sit in a row, each with an empty bowl. A basket of apples
  stands at the bottom.
- The child drags an apple to an animal. The animal eats it and hops, and the
  voice counts along: "Én", "to", "tre".
- An animal that has eaten sends a second apple back to the basket.
- A tap on an apple sends it to the next hungry animal, for small fingers.
- When every animal has eaten: praise, then the next round.

**Levels.**
- One star: 2 to 3 animals, and exactly as many apples as animals.
- Two stars: 3 to 5 animals, and a few apples too many.
- Three stars: 4 to 6 animals. After feeding, one question: two baskets are
  shown, and the child taps the one with as many apples as there are animals.
  The baskets show apples, never digits.

**Spoken lines (new).**
- "Dyrene er sultne! Giv hvert dyr et æble."
- "Alle fik et æble!"
- For the three-star question: "Hvilken kurv har lige så mange æbler, som der
  er dyr?"
- An ending line.

The counting words `tal-1` to `tal-9` exist.

**To draw.** An apple, a bowl, a basket.

**To build besides the game.** `src/drag.js`, described above.

**To remove.** The number cards (`numberCard` in `src/art.js`), the
`mange-...` lines, and the `counting` ranges in their present form.
`src/choices.js` stays, for the three-star question.

**Done when.** No digit is shown anywhere, all three levels play to the
ending, and the README's line about this game is brought up to date.

---

## 2. Move the two drag games onto the shared drag code

**Status.** Built.

**Idea.** A clean-up with nothing new to see. `skyggespil.js` and
`puslespil.js` stop carrying their own copies of the drag code and use
`src/drag.js` from entry 1.

**Done when.** Both games play exactly as before, shown by the play-through
test passing on all three levels, and neither file handles touches itself.

---

## 3. Vaskeleg (washing)

**Status.** Built.

**Idea.** An animal comes in covered in mud and the child washes it clean.
Rubbing something clean is satisfying at this age, and the voice names the
parts of the body.

**How it plays.**
- One animal, drawn large in the middle, with mud spots on ears, face, tummy
  and feet.
- The child picks up a sponge and rubs a spot with it. The mud fades, and bits
  of it splash off and fall to the floor. When it is gone there is a small
  sparkle.
- The voice can point the way: "Vask ørerne!", "Vask maven!".
- In the end the animal is wet, and the child dries it with a towel. Then it
  shines and hops: "Nu er katten ren!".

**Levels.**
- One star: mud only, about six big spots, two animals in a game.
- Two stars: mud, then soap bubbles all over that are popped with taps.
- Three stars: mud, then foam that is rinsed off by dragging a shower head
  over the animal, with more and smaller spots, three animals in a game.

**Spoken lines (new).** An intro ("Åh nej, dyrene er beskidte! Tag svampen,
og vask dem!"), body parts (ørerne, ansigtet, maven, fødderne), "Prik hul på
alle sæbeboblerne!", "Nu skal skummet skylles af!", "Tør dyret med
håndklædet!", "Nu er katten ren!" for each animal, an ending line.

**To draw.** Mud spots, a sponge, soap bubbles, foam, a shower head with
drops, water drops, a towel, a bathroom backdrop (tiles and a tub are enough).

**Technical notes.** A spot loses opacity by how far the sponge has moved over
it, not by time, so that holding still does nothing. Decide which spot is
under the sponge by distance to the spot's middle; that is more forgiving than
exact shapes.

**Done when.** Every spot can be rubbed away with one finger on a phone, and
nothing is left that cannot be reached.

---

## 4. Påklædning (dressing)

**Status.** Built.

**Idea.** The weather is shown and the child dresses the animal for it.
Everyday logic, done with the hands.

**How it plays.**
- The animal stands indoors by a big window that shows the weather: rain,
  snow or sun.
- The animal stands in the middle. Clothes lie on a shelf at the side.
- The child drags clothes onto the animal. The right ones snap on: a hat on
  the head, a scarf round the neck, a jacket on the body, boots on the feet.
- A piece that does not fit the weather glides back to the shelf.
- When the animal is dressed it walks out happy: "Så er vi klar til at gå ud!".

**Clothes.** Three for each kind of weather, nine in all.
- Rain: rain hat, raincoat, rubber boots.
- Snow: woolly hat, scarf, winter boots.
- Sun: sun hat, sunglasses, sandals.

**Levels.**
- One star: only the three right pieces are on the shelf. Pure dressing.
- Two stars: the three right pieces and two wrong ones.
- Three stars: all nine pieces are on the shelf.

A game is three rounds, one for each kind of weather, in a mixed order.

**Spoken lines (new).** One per weather ("Det regner! Hvad skal vi have på?"),
the name of each piece when it goes on, the "ready" line, an ending line.

**To draw.** Nine pieces of clothing and three weather backdrops.

**Technical notes.** All animals share the same body, so jackets, scarves and
boots fit every animal. Heads differ: hats need a place per animal (the ears
get in the way), and so do sunglasses (the frog's eyes sit on top of its
head). Keep those places in one table in `src/art.js`.

**Done when.** Every piece sits right on all six animals.

---

## 5. Cykeltur (bike ride)

**Idea.** An animal cycles along a path and the child steers it around
puddles and stones. The most game-like of the set, so keep it slow and gentle.

**How it plays.**
- Side view. The path scrolls from right to left and the animal cycles on the
  spot.
- The animal follows the finger up and down between the lanes of the path.
- Riding through a puddle makes a splash and a wobble, nothing more. Apples on
  the path are picked up with a crunch and collect in a basket on the bike.
- After about a minute the animal reaches home: a finish with a cheer.

**Levels.**
- One star: two lanes, slow, few obstacles.
- Two stars: three lanes, a little faster.
- Three stars: three lanes, more obstacles, and now and then one that moves (a
  hedgehog crossing the path).

**Spoken lines (new).** An intro ("Cykeltur! Styr uden om vandpytterne."), a
line near home ("Nu er vi snart hjemme!"), an ending line.

**To draw.** A bike with turning wheels, the path, a puddle, a stone, an
apple, a house, and scenery that scrolls past (trees and bushes exist).

**Technical notes.** This is the first game with a running loop. Add a
`s.frame(fn)` to the session in `src/app.js` that calls `fn` every frame and
stops when the game is left; do not call `requestAnimationFrame` directly.
Move things by elapsed time, not per frame, so the speed is the same on every
phone. The home button sits in the top left corner: keep the lanes below it.

**Open question.** This is the most arcade-like game, and whether it fits the
calm rule is easiest to judge once it can be played. The recommendation is to
build it slow and let a parent decide then.

**Done when.** A ride can be finished without touching the screen (nobody
loses), and the speed is the same on a fast and a slow device.

---

## 6. Ryd op (tidy up)

**Idea.** The room is a mess and the toys go back into the right boxes.
Sorting by colour, then by kind.

**How it plays.**
- Toys lie scattered on the floor. Boxes stand along the wall, each marked
  with a colour or a picture.
- The child drags a toy to its box. In the wrong box it hops back out.
- When the floor is clear: "Hvor er her pænt!".

**Levels.**
- One star: two colours, six toys.
- Two stars: three colours, nine toys.
- Three stars: four boxes sorted by kind (balls, blocks, cars, teddies), and
  the colours are mixed, so colour no longer helps.

**Spoken lines (new).** An intro ("Sikke et rod! Kan du rydde op?"), the
colour or kind as each toy lands, the "pænt" line, an ending line.

**To draw.** Four kinds of toy that can be drawn in any colour, a box, a
children's room backdrop.

**Done when.** A toy dropped between two boxes goes to the nearer one, and no
toy can end up where it cannot be reached.

---

## 7. Hvad spiser dyrene? (what do the animals eat)

**Status.** Built.

**Idea.** Each animal has a favourite food. The child gives the right food to
the right animal.

**Food.** Rabbit: carrot. Dog: bone. Mouse: cheese. Cat: fish. Frog: fly.
Fox: berries.

**How it plays.**
- A hungry animal sits on one side and food lies on the other.
- The voice asks: "Katten er sulten. Hvad spiser katten?".
- The right food is eaten with a happy hop: "Katten spiser fisk!". Other food
  is turned down with a shake of the head and glides back.

**Levels.**
- One star: one animal, two kinds of food.
- Two stars: one animal, four kinds of food.
- Three stars: three animals at once and six kinds of food; each food goes to
  its own animal.

**Spoken lines (new).** For each animal: the question and the answer. An
intro and an ending line.

**To draw.** Six kinds of food.

**Technical notes.** Shares the eating animation with entry 1, in
`src/give.js`.

**Done when.** All six animals can be fed on every level.

---

## 8. Farvelæg (colouring)

**Idea.** Free play with no right answer: pick a colour and fill in a picture
of an animal.

**How it plays.**
- A line drawing of an animal, all white, with dark outlines.
- Colours stand in a row at the side. A tap picks a colour, a tap on a part of
  the drawing fills it. A part can be coloured again and again.
- A big "finished" button ends the picture: the animal comes alive and hops.
  A game is one picture.

**Levels.**
- One star: the animal alone, in four big parts: ears, head, tummy, feet.
- Two stars: the animal and the big parts of the garden: sky, sun, hill,
  grass.
- Three stars: the same, plus smaller parts such as the flowers, the cloud
  and the butterfly. No part is smaller than a fingertip on a phone.

**Spoken lines (new).** An intro ("Farvelæg! Vælg en farve og mal."), the
name of a colour when it is picked, an ending line.

**To draw.** This is real drawing work. The existing animal drawings cannot
be turned into a colouring picture by a rule: most of their shapes have no
outline, so they vanish when filled white, and some (the eye highlights) are
only a few pixels wide. Each picture needs its own short list of parts that
can be filled, each with a dark outline. Eyes, nose and mouth stay as fixed
dark details that ignore taps.

**Technical notes.** There is no right or wrong, so there is no praise for a
"correct" tap. The ending comes from the finished button, never by itself.

**Done when.** Every part of the picture can be filled with a finger on a
phone, and no tap lands on something that cannot be seen.

---

## The menu

The menu fits eight games: four tiles in a row, two rows, on a phone held
sideways. The ninth game arrives with entry 6 in the recommended order.
Whichever entry adds the ninth game also changes the menu to smaller tiles,
six in a row in two rows. That holds twelve games, and a tile is still a big
target at about 115 points wide. A second page is not recommended: it adds
navigation that a small child does not need.
