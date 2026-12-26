// Plays the games from the menu to their endings in headless Chrome, the way a
// child would, and saves screenshots in tests/shots/. Needs macOS with Google
// Chrome, and the site being served (see README.md).
//
//   node tests/playall.mjs [size] [name for the screenshots] [game numbers]
//   node tests/playall.mjs                    the first choice of every game, phone size, easy level
//   node tests/playall.mjs 844x390 phone 0,2  only the first and the third game
//
// It ends with PASSED or FAILED, and with an error code when it failed.
// Game numbers follow the order of the menu, from 0. Settings by environment:
//   LEVEL=0|1          which level to play: easy or hard (default 0)
//   CHOICES=0,2|all    which short games in the list to play (default 0, the first)
//   SITE=<url>         play another address than the local one
//
// Each game has a driver below. A driver may read the page to know the right
// answer; it must only act through taps and drags.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';

const OUT = new URL('./shots/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const [W, H] = (process.argv[2] || '844x390').split('x').map(Number);
const TAG = process.argv[3] || 'phone';
const PORT = Number(process.env.CDP_PORT || 9333);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--window-size=${W},${H}`,
  `--user-data-dir=${mkdtempSync(tmpdir() + '/playtest-')}`,
  '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--mute-audio', 'about:blank',
], { stdio: 'ignore' });

let ws, nextId = 1;
const pending = new Map();
const problems = [];
const log = [];
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = nextId++;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
  return r.result.value;
};
const shot = async (name) => {
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${OUT}${TAG}-${name}.png`, Buffer.from(data, 'base64'));
};
const mouse = (type, x, y, extra = {}) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, ...extra });
const click = async (x, y) => { await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); };
const drag = async (x0, y0, x1, y1) => {
  await mouse('mousePressed', x0, y0);
  for (let i = 1; i <= 10; i++) {
    await mouse('mouseMoved', x0 + ((x1 - x0) * i) / 10, y0 + ((y1 - y0) * i) / 10, { buttons: 1 });
    await sleep(20);
  }
  await mouse('mouseReleased', x1, y1);
};
const LEVEL = Number(process.env.LEVEL || 0);
const finaleUp = () => evaluate(`!!document.querySelector('.finale')`);

// ---------- gemmeleg ----------
async function gemmeleg(tag) {
  const board = () => evaluate(`(async () => {
    const { spotGeo } = await import('/src/art.js');
    return Object.keys(spotGeo).map((id) => {
      const slot = document.querySelector('.spot[data-spot="' + id + '"] .slot');
      const m = /translate\\(([-\\d.]+)px, ([-\\d.]+)px\\)/.exec(slot.style.transform) || [];
      const g = spotGeo[id];
      const r = document.querySelector('.spot[data-spot="' + id + '"] .cover').getBoundingClientRect();
      const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height * 0.6);
      const hits = top && top.closest('[data-spot]') ? top.closest('[data-spot]').dataset.spot : null;
      const found = g.side ? +m[1] === g.edge + 100 : +m[2] === g.edge - 78;
      return { id, here: !slot.classList.contains('away') && !!slot.querySelector('.animal').innerHTML, found,
               x: r.x + r.width / 2, y: r.y + r.height * 0.6, hits,
               wobbling: !!document.querySelector('.spot[data-spot="' + id + '"] .cover.wobble') };
    });
  })()`);
  let seen = 0, turn = 0, wobbleTested = false;
  const deadline = Date.now() + 240000;
  while (Date.now() < deadline && !(await finaleUp())) {
    const b = await board();
    const hiding = b.filter((s) => s.here && !s.found);
    const present = b.filter((s) => s.here);
    if (!hiding.length) { await sleep(400); continue; }
    if (present.length !== seen) {
      seen = present.length;
      await sleep(2500);
      await shot(`${tag}-round-${seen}`);
      if (!wobbleTested) {
        const empty = b.find((s) => !s.here);
        await click(empty.x, empty.y);
        await sleep(120);
        log.push(`  empty tap on ${empty.id}: wobble=${(await board()).find((s) => s.id === empty.id).wobbling}`);
        wobbleTested = true;
        await sleep(700);
      }
    }
    const pick = hiding[turn++ % hiding.length];
    if (pick.hits !== pick.id) log.push(`  !! middle of ${pick.id} is covered by ${pick.hits}`);
    await click(pick.x, pick.y);
    await sleep(900);
    const now = (await board()).find((s) => s.id === pick.id);
    log.push(`  tap ${pick.id}: ${now.found ? 'FOUND' : 'not the one asked for'}`);
    await sleep(now.found ? 6500 : 4200);
  }
}

// ---------- vendespil ----------
async function vendespil(tag) {
  const state = () => evaluate(`({
    gone: document.querySelector('.table').classList.contains('gone'),
    cards: [...document.querySelectorAll('.card')].map((c) => { const r = c.getBoundingClientRect(); return {
      i: +c.dataset.card, animal: c.dataset.animal, up: c.classList.contains('up'), won: !!c.querySelector('.flip.won'),
      x: r.x + r.width / 2, y: r.y + r.height / 2 }; }) })`);
  let mismatchTested = false, dealt = 0;
  const deadline = Date.now() + 240000;
  await sleep(1200);
  while (Date.now() < deadline && !(await finaleUp())) {
    const st = await state();
    const down = st.cards.filter((c) => !c.up);
    // The round is over. Forget its cards, as the next round may have just as many.
    if (st.gone || !down.length) { dealt = 0; await sleep(500); continue; }
    if (st.cards.length !== dealt) { dealt = st.cards.length; await sleep(900); await shot(`${tag}-${dealt}-cards`); }
    if (!mismatchTested) {
      const a = down[0], b = down.find((c) => c.animal !== a.animal);
      await click(a.x, a.y); await sleep(450); await click(b.x, b.y); await sleep(700);
      let now = (await state()).cards;
      const bothUp = now[a.i].up && now[b.i].up;
      await shot(`${tag}-two-different`);
      await sleep(2300);
      now = (await state()).cards;
      log.push(`  two different cards: both face up=${bothUp}, turned back=${!now[a.i].up && !now[b.i].up}`);
      mismatchTested = true;
      continue;
    }
    const a = down[0], b = down.find((c) => c.animal === a.animal && c.i !== a.i);
    await click(a.x, a.y); await sleep(450); await click(b.x, b.y); await sleep(1100);
    const now = (await state()).cards;
    const ok = now.length === st.cards.length && now[a.i]?.won && now[b.i]?.won;
    log.push(`  pair of ${a.animal}: ${ok ? 'MATCHED' : 'not registered (or round already changed)'}`);
  }
}

// ---------- skyggespil ----------
async function skyggespil(tag) {
  const state = () => evaluate(`(() => {
    const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
    const movers = [...document.querySelectorAll('.mover')];
    const last = movers[movers.length - 1];
    const waiting = last && !last.querySelector('.animal.cheer') ? { animal: last.dataset.animal, ...box(last.querySelector('circle')) } : null;
    return { placed: document.querySelectorAll('.mover .animal.cheer').length, waiting,
      shades: [...document.querySelectorAll('.shade')].map((s) => ({ animal: s.dataset.animal, ...box(s) })) };
  })()`);
  let wrongTested = false, dragTested = false, missTested = false, shown = 0;
  const deadline = Date.now() + 240000;
  while (Date.now() < deadline && !(await finaleUp())) {
    const st = await state();
    if (!st.waiting || !st.shades.length) { await sleep(400); continue; }
    await sleep(700);
    if (st.shades.length !== shown) { shown = st.shades.length; await sleep(600); await shot(`${tag}-${shown}-shadows`); }
    const me = (await state()).waiting;
    if (!me) continue;
    const right = st.shades.find((s) => s.animal === me.animal);
    if (!wrongTested) {
      const wrong = st.shades.find((s) => s.animal !== me.animal);
      await click(wrong.x, wrong.y); await sleep(700);
      log.push(`  tap on the wrong shadow: animal stays put=${(await state()).placed === st.placed}`);
      wrongTested = true;
      await sleep(1800);
    }
    if (!missTested) {
      await drag(me.x, me.y, me.x + 250, me.y - 40); await sleep(900);
      const back = (await state()).waiting;
      log.push(`  dragged to nowhere: animal glides back=${Math.abs(back.x - me.x) < 3 && Math.abs(back.y - me.y) < 3}`);
      missTested = true;
    }
    if (!dragTested) {
      await drag(me.x, me.y, right.x + 30, right.y + 40);
      dragTested = true;
      await sleep(600);
      await shot(`${tag}-dragged`);
      log.push(`  drag ${me.animal} to its shadow: ${(await state()).placed === st.placed + 1 ? 'PLACED' : 'not placed'}`);
    } else {
      await click(right.x, right.y); await sleep(900);
      log.push(`  tap the shadow of ${me.animal}: ${(await state()).placed === st.placed + 1 ? 'PLACED' : 'not placed'}`);
    }
    await sleep(1500);
  }
}


// ---------- puslespil ----------
async function puslespil(tag) {
  const state = () => evaluate(`(() => {
    const mid = (el) => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
    return { pieces: [...document.querySelectorAll('.piece')].map((p) => ({ i: +p.dataset.piece, placed: p.classList.contains('placed'), ...mid(p.querySelector('.edge')) })),
             cells: [...document.querySelectorAll('.cell')].map((c) => ({ i: +c.dataset.cell, ...mid(c) })) };
  })()`);
  let missTested = false, shown = 0;
  const deadline = Date.now() + 300000;
  await sleep(1500);
  while (Date.now() < deadline && !(await finaleUp())) {
    const st = await state();
    const loose = st.pieces.filter((p) => !p.placed);
    if (!loose.length || !st.cells.length) { await sleep(500); continue; }
    if (st.pieces.length !== shown) { shown = st.pieces.length; await sleep(1200); await shot(`${tag}-${shown}-pieces`); continue; }
    const piece = loose[0];
    if (!missTested) {
      const wrong = st.cells.find((c) => c.i !== piece.i);
      await mouse('mousePressed', piece.x, piece.y);
      const width = await evaluate(`document.querySelector('.piece[data-piece="${piece.i}"] .edge').getBoundingClientRect().width`);
      await mouse('mouseReleased', piece.x, piece.y);
      log.push(`  piece just picked up: can be seen=${width > 10}`);
      await drag(piece.x, piece.y, wrong.x, wrong.y); await sleep(800);
      const back = (await state()).pieces.find((p) => p.i === piece.i);
      log.push(`  piece dropped on the wrong place: goes back=${!back.placed && Math.abs(back.x - piece.x) < 3 && Math.abs(back.y - piece.y) < 3}`);
      missTested = true;
      continue;
    }
    const home = st.cells.find((c) => c.i === piece.i);
    await drag(piece.x, piece.y, home.x + 25, home.y - 20); await sleep(600);
    const now = (await state()).pieces.find((p) => p.i === piece.i);
    if (!now || !now.placed) log.push(`  !! piece ${piece.i} was not placed`);
    if (loose.length === 1) { log.push(`  ${st.pieces.length} pieces: all placed`); await shot(`${tag}-${shown}-done`); }
  }
}

// ---------- games with cards to choose from ----------
const choices = () => evaluate(`[...document.querySelectorAll('.choice')].map((c) => { const r = c.getBoundingClientRect(); return { key: c.dataset.key, x: r.x + r.width / 2, y: r.y + r.height / 2 }; })`);

async function answer(tag, name, rightKey, state) {
  const cards = await choices();
  if (!state.wrongTested) {
    const wrong = cards.find((c) => c.key !== String(rightKey));
    await click(wrong.x, wrong.y); await sleep(600);
    log.push(`  wrong basket: question stays=${(await choices()).length === cards.length}`);
    state.wrongTested = true;
    await sleep(2500);
  }
  const right = cards.find((c) => c.key === String(rightKey));
  if (!right) { log.push(`  !! no card for the right answer ${rightKey} among ${cards.map((c) => c.key)}`); await sleep(1500); return; }
  if (!state.shot) { await shot(`${tag}-question`); state.shot = true; }
  await click(right.x, right.y); await sleep(700);
  log.push(`  ${name}: answered ${rightKey}: ${(await choices()).length === 0 || (await choices()).some((c, i) => c.key !== cards[i]?.key) ? 'ACCEPTED' : 'accepted, cards cleared later'}`);
}

// ---------- giv dyrene mad ----------
async function givmad(tag, { eaters: wantedEaters, spare, question }, first) {
  const state = () => evaluate(`(() => {
    const mid = (el) => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
    return {
      round: document.querySelector('.field.gone') ? [] : [...document.querySelectorAll('.guest')].map((g) => ({
        ...mid(g.querySelector('.animal')), fed: g.querySelectorAll('.bowl path').length > 1,
        wiggling: !!g.querySelector('.animal.wiggle') })),
      apples: [...document.querySelectorAll('.mover')].filter((a) => !a.querySelector('.eaten')).map((a) => ({ i: a.dataset.piece, ...mid(a.querySelector('circle')) })),
      digit: /[0-9]/.test(document.body.innerText + document.getElementById('scene').textContent) };
  })()`);
  const answers = {};
  let missTested = false, secondTested = false, tapTested = false, digitSeen = false, rounds = 0, started = false;
  const deadline = Date.now() + 300000;

  // Without a touch the reminder comes three times and then stays quiet; a touch brings it back.
  if (LEVEL === 0 && first) {
    await evaluate(`(() => {
      window.reminders = 0;
      new MutationObserver((changes) => {
        // One reminder makes the animals hop once, however many changes that takes.
        const first = document.querySelector('.guest .animal');
        if (changes.some(({ target, oldValue }) => target === first && target.matches('.hint') && !/hint/.test(oldValue))) window.reminders++;
      }).observe(document.getElementById('scene'), { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    })()`);
    await sleep(63000); // a fourth reminder would come after about 59 seconds
    const quiet = await evaluate('window.reminders');
    await click(W / 2, H * 0.68); // on the grass
    await sleep(11500);
    const touched = await evaluate('window.reminders');
    log.push(`  untouched for a minute: ${quiet} reminders, as it should be=${quiet === 3}; after a touch: ${touched}, one more=${touched === 4}`);
  }

  while (Date.now() < deadline && !(await finaleUp())) {
    const st = await state();
    digitSeen ||= st.digit;
    const eaters = st.round.length;
    const hungry = st.round.filter((g) => !g.fed);

    if ((await choices()).length) {
      await sleep(900);
      await answer(tag, `basket for ${eaters} animals`, eaters, answers);
      for (let i = 0; i < 40 && !(await finaleUp()); i++) await sleep(200);
      continue;
    }
    if (!hungry.length || !st.apples.length) { await sleep(300); continue; }

    if (hungry.length < eaters) started = false;
    else if (!started) {
      started = true;
      rounds++;
      await sleep(1000);
      await shot(`${tag}-${rounds}-hungry`);
      log.push(`  round ${rounds}: ${eaters} animals, ${st.apples.length} apples`);
      if (eaters !== wantedEaters || st.apples.length !== eaters + spare) log.push(`  !! expected ${wantedEaters} animals and ${wantedEaters + spare} pieces of food`);
    }
    const [one] = (await state()).apples;
    if (!missTested) {
      await drag(one.x, one.y, one.x, one.y - 50); await sleep(700);
      const back = (await state()).apples.find((a) => a.i === one.i);
      log.push(`  dragged to nowhere: apple glides back=${!!back && Math.abs(back.x - one.x) < 3 && Math.abs(back.y - one.y) < 3}`);
      missTested = true;
      continue;
    }
    const fed = st.round.find((g) => g.fed);
    if (fed && !secondTested) {
      await drag(one.x, one.y, fed.x, fed.y); await sleep(200);
      const { wiggling } = (await state()).round.find((g) => Math.abs(g.x - fed.x) < 20);
      await sleep(500);
      const now = await state();
      const back = now.apples.find((a) => a.i === one.i);
      log.push(`  second apple for the same animal: animal says no=${wiggling}, apple goes back=${!!back && Math.abs(back.y - one.y) < 3 && now.apples.length === st.apples.length}`);
      secondTested = true;
      continue;
    }
    // The first is dragged to the last animal, so that a tap has to find the next hungry one.
    const byTap = hungry.length < eaters;
    const goal = hungry[hungry.length - 1];
    if (byTap) await click(one.x, one.y); else await drag(one.x, one.y, goal.x + 20, goal.y + 30);
    await sleep(1400);
    const after = await state();
    const more = after.round.filter((g) => g.fed).length === eaters - hungry.length + 1;
    const right = byTap || after.round[after.round.length - 1]?.fed;
    if (!more || !right) log.push(`  !! apple ${one.i} was not eaten after a ${byTap ? 'tap' : 'drag'}`);
    if (byTap && !tapTested) { log.push('  tap on an apple: goes to the next hungry animal'); tapTested = true; }
    if (hungry.length === 1) await shot(`${tag}-${rounds}-fed`);
  }
  digitSeen ||= (await state()).digit;
  log.push(`  one round played=${rounds === 1}, the question about baskets came ${answers.wrongTested ? 'too' : 'not'}, as planned=${!!answers.wrongTested === !!question}`);
  log.push(`  no digit on screen=${!digitSeen}`);
}

// ---------- vaskeleg ----------
async function vaskeleg(tag) {
  const state = () => evaluate(`(() => {
    const mid = (el) => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
    const tool = document.querySelector('.tools:not(.gone) .mover');
    return { dirt: document.querySelector('.field.gone') ? [] : [...document.querySelectorAll('.dirt')].map((d) => ({ kind: d.dataset.kind, opacity: Number(d.style.opacity || 1), ...mid(d) })),
             drips: document.querySelectorAll('.drip').length,
             tool: tool && { name: tool.dataset.tool, ...mid(tool.querySelector('circle')) } };
  })()`);
  const move = (x, y) => mouse('mouseMoved', x, y, { buttons: 1 });
  // Strokes to and fro over a point with the button held down.
  const scrub = async (x, y, times) => { for (let i = 0; i < times; i++) await move(x + (i % 2 ? -25 : 25), y); };
  const earless = await evaluate(`import('/src/art.js').then((art) => !art.dirtSpots('fro', true).concat(art.dirtSpots('fro', false)).some((spot) => spot.part === 'oerer'))`);
  log.push(`  the frog is never asked to wash its ears=${earless}`);
  const tools = { bigMud: 'sponge', smallMud: 'sponge', foam: 'shower', water: 'towel' };
  const tested = {};
  const kinds = [];
  let phase = null;
  const deadline = Date.now() + 240000;
  while (Date.now() < deadline && !(await finaleUp())) {
    let st = await state();
    if (!st.dirt.length) { phase = null; await sleep(150); continue; }
    const { kind } = st.dirt[0];
    if (kind !== phase) {
      phase = kind;
      await sleep(1700);
      st = await state();
      kinds.push(`${st.dirt.length} ${kind}`);
      if (!tested[kind]) await shot(`${tag}-${kind}`);
    }
    const [spot] = st.dirt;
    const count = st.dirt.length;
    if (kind === 'bubble') {
      await click(spot.x, spot.y);
      await sleep(60);
      if ((await state()).dirt.length !== count - 1) log.push('  !! a tapped bubble did not pop');
      continue;
    }
    if (st.tool?.name !== tools[kind]) { log.push(`  !! ${kind} came with ${st.tool?.name}`); await sleep(1000); continue; }
    const first = !tested[kind];
    tested[kind] = true;
    if (first) {
      await mouse('mousePressed', spot.x, spot.y); await scrub(spot.x, spot.y, 12); await mouse('mouseReleased', spot.x, spot.y);
      const same = await state();
      log.push(`  ${kind} without the ${st.tool.name}: nothing comes off=${same.dirt.length === count && same.dirt[0].opacity === 1}`);
      await sleep(1400); // the tool hops to be noticed
    }
    // The shower works below itself, the other tools right where they are.
    const below = kind === 'foam' ? 150 * (H / 920) : 0;
    const { x, y } = (await state()).tool;
    await mouse('mousePressed', x, y);
    for (const target of st.dirt) {
      await move(target.x, target.y - below);
      if (first && target === spot) {
        await scrub(target.x, target.y - below, 1);
        const before = await state();
        await shot(`${tag}-${kind}-${st.tool.name}`);
        await sleep(800);
        const after = await state();
        log.push(`  ${kind} with the ${st.tool.name}: it comes off=${before.dirt[0].opacity < 1 || before.dirt.length < count}, bits fall off=${before.drips > 0}, holding still does nothing=${before.dirt[0].opacity === after.dirt[0].opacity}`);
      }
      await scrub(target.x, target.y - below, 11);
      if (first && target === st.dirt[1]) await shot(`${tag}-${kind}-falling`);
    }
    const left = (await state()).dirt.filter((d) => d.kind === kind).length;
    await mouse('mouseReleased', x, y);
    if (left) log.push(`  !! the ${st.tool.name} left ${left} of ${count} ${kind}`);
  }
  const expected = [['6 bigMud', '8 bubble', '6 water'], ['10 smallMud', '10 foam', '6 water']][LEVEL];
  log.push(`  washed: ${kinds.join(', ')}: as planned=${kinds.join() === expected.join()}`);
}

// ---------- påklædning ----------
async function paaklaedning(tag, choice) {
  const state = () => evaluate(`import('/src/data.js').then(({ dressing }) => {
    const field = document.querySelector('.field:not(.gone)');
    const guest = field?.querySelector('.guest:not(.leaving) .animal');
    if (!guest) return null;
    const mid = (el) => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
    const { weather } = field.dataset;
    return { weather, guest: mid(guest), saysNo: guest.classList.contains('wiggle'),
      worn: field.querySelectorAll('[data-slot] > g').length,
      shelf: [...field.querySelectorAll('.mover')].map((m) => ({ id: m.dataset.piece, ...mid(m.querySelector('.pad')),
        fits: dressing.clothes.find((c) => c.id === m.dataset.piece).weather === weather })) };
  })`);
  const seen = [];
  const tested = {};
  const deadline = Date.now() + 240000;
  while (Date.now() < deadline && !(await finaleUp())) {
    let st = await state();
    if (!st || !st.shelf.some((p) => p.fits)) { await sleep(300); continue; }
    if (!seen.includes(st.weather)) {
      seen.push(st.weather);
      await sleep(1600);
      st = await state();
      await shot(`${tag}-${st.weather}`);
      const expected = 3 + choice.wrong;
      if (st.shelf.length !== expected) log.push(`  !! ${st.shelf.length} pieces on the shelf, expected ${expected}`);
      const outside = st.shelf.filter((p) => p.x < 0 || p.x > W || p.y < 0 || p.y > H);
      if (outside.length) log.push(`  !! outside the screen: ${outside.map((p) => p.id)}`);
    }
    const same = (now, piece) => { const p = now.shelf.find((q) => q.id === piece.id); return !!p && Math.abs(p.x - piece.x) < 3 && Math.abs(p.y - piece.y) < 3; };
    const piece = st.shelf.find((p) => p.fits);
    if (!tested.miss) {
      tested.miss = true;
      await drag(piece.x, piece.y, piece.x - 40, piece.y - 30); await sleep(700);
      log.push(`  let go in the air: piece glides back=${same(await state(), piece)}`);
      continue;
    }
    const wrong = st.shelf.find((p) => !p.fits);
    if (wrong && !tested.wrong) {
      tested.wrong = true;
      await drag(wrong.x, wrong.y, st.guest.x, st.guest.y); await sleep(200);
      const { saysNo } = await state();
      await sleep(700);
      const now = await state();
      log.push(`  ${wrong.id} for ${st.weather}: animal says no=${saysNo}, piece goes back=${same(now, wrong) && now.worn === st.worn}`);
      continue;
    }
    // The first piece in a round is dragged, the others are tapped.
    if (st.worn === 0) await drag(piece.x, piece.y, st.guest.x + 30, st.guest.y - 20); else await click(piece.x, piece.y);
    await sleep(800);
    const worn = await evaluate(`document.querySelectorAll('[data-slot] > g').length`);
    if (worn !== st.worn + 1) log.push(`  !! ${piece.id} was not put on (${st.worn === 0 ? 'drag' : 'tap'})`);
    if (worn === 3) await shot(`${tag}-${st.weather}-dressed`);
    await sleep(500);
  }
  log.push(`  dressed for ${seen.join(', ')}, as chosen=${seen.join() === choice.weather}`);
}

// ---------- hvad spiser dyrene ----------
async function livret(tag, { animals: hungry, kinds }) {
  const state = () => evaluate(`import('/src/data.js').then(({ favourites }) => {
    const field = document.querySelector('.field:not(.gone)');
    const mid = (el) => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
    return { guests: [...field?.querySelectorAll('.guest') ?? []].map((g) => ({ id: g.dataset.animal, saysNo: !!g.querySelector('.animal.wiggle'), ...mid(g) })),
             food: [...field?.querySelectorAll('.mover') ?? []].filter((m) => !m.querySelector('.eaten')).map((m) => ({
               id: m.dataset.food, eater: favourites.food.find((f) => f.id === m.dataset.food).eater, ...mid(m.querySelector('circle')) })) };
  })`);
  const eaters = hungry.length;
  const fed = [];
  let round = '', missTested = false, wrongTested = false, byTap = false;
  const deadline = Date.now() + 240000;
  while (Date.now() < deadline && !(await finaleUp())) {
    let st = await state();
    const next = st.guests.find((g) => !fed.includes(g.id));
    if (!next) { await sleep(250); continue; }
    const now = st.guests.map((g) => g.id).join();
    if (now !== round) {
      round = now;
      await sleep(1300);
      st = await state();
      await shot(`${tag}-${now}`);
      if (st.guests.length !== eaters || st.food.length !== kinds) log.push(`  !! ${st.guests.length} animals and ${st.food.length} kinds of food, expected ${eaters} and ${kinds}`);
    }
    const back = async (food) => { const f = (await state()).food.find((o) => o.id === food.id); return !!f && Math.abs(f.x - food.x) < 3 && Math.abs(f.y - food.y) < 3; };
    const right = st.food.find((f) => f.eater === next.id);
    if (!right) { log.push(`  !! no food for ${next.id}`); await sleep(1000); continue; }
    if (!missTested) {
      missTested = true;
      await drag(right.x, right.y, right.x + 45, right.y - 10); await sleep(700);
      log.push(`  let go in the air: food glides back=${await back(right)}`);
    }
    if (!wrongTested) {
      wrongTested = true;
      const wrong = st.food.find((f) => f.eater !== next.id);
      await drag(wrong.x, wrong.y, next.x, next.y); await sleep(200);
      const { saysNo } = (await state()).guests.find((g) => g.id === next.id);
      await sleep(700);
      log.push(`  ${wrong.id} for ${next.id}: animal says no=${saysNo}, food goes back=${await back(wrong)}`);
    }
    if (byTap) await click(right.x, right.y); else await drag(right.x, right.y, next.x + 15, next.y - 10);
    await sleep(500);
    if ((await state()).food.some((f) => f.id === right.id)) log.push(`  !! ${next.id} did not eat ${right.id} (${byTap ? 'tap' : 'drag'})`);
    fed.push(next.id);
    byTap = !byTap;
    await sleep(700);
  }
  log.push(`  fed ${fed.join(', ')}: everyone who was chosen=${[...fed].sort().join() === [...hungry].sort().join()}`);
}

// ---------- ryd op ----------
async function rydop(tag, { sort, boxes: wanted, toys: toyCount }) {
  const state = () => evaluate(`(() => {
    const field = document.querySelector('.field:not(.gone)');
    const mid = (el) => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
    return { boxes: [...field?.querySelectorAll('.toybox') ?? []].map((b) => ({ id: b.dataset.box, holds: b.querySelectorAll('.inside > g').length, ...mid(b) })),
             toys: [...field?.querySelectorAll('.mover') ?? []].map((m, i) => ({ i, colour: m.dataset.colour, kind: m.dataset.kind, at: m.style.transform, ...mid(m.querySelector('circle')) })) };
  })()`);
  const boxCount = wanted.length;
  let rounds = 0, tested = false;
  const deadline = Date.now() + 240000;
  while (Date.now() < deadline && !(await finaleUp())) {
    let st = await state();
    if (!st.toys.length) { await sleep(250); continue; }
    if (!st.boxes.some((b) => b.holds)) {
      rounds++;
      await sleep(1500);
      st = await state();
      await shot(`${tag}-${rounds}`);
      if (st.boxes.length !== boxCount || st.toys.length !== toyCount) log.push(`  !! ${st.boxes.length} boxes and ${st.toys.length} toys, expected ${boxCount} and ${toyCount}`);
      const outside = st.toys.filter((t) => t.x < 30 || t.x > W - 30 || t.y < 30 || t.y > H - 30);
      if (outside.length) log.push(`  !! ${outside.length} toys lie too close to the edge`);
    }
    const [toy] = st.toys;
    const box = st.boxes.find((b) => b.id === toy[sort]);
    const others = st.boxes.filter((b) => b !== box);
    if (!tested) {
      tested = true;
      const back = async () => (await state()).toys[0]?.at === toy.at && (await state()).toys.length === st.toys.length;
      await drag(toy.x, toy.y, W / 2, H * 0.75); await sleep(600);
      log.push(`  let go on the floor: toy glides back=${await back()}`);
      await drag(toy.x, toy.y, others[0].x, others[0].y); await sleep(1200);
      log.push(`  the wrong box: toy hops back out=${await back()}`);
      await click(toy.x, toy.y); await sleep(500);
      log.push(`  a tap leaves the toy where it is=${await back()}`);
    }
    // Let go between the two boxes, a little nearer to the right one.
    const beside = others.sort((a, b) => Math.abs(a.x - box.x) - Math.abs(b.x - box.x))[0];
    await drag(toy.x, toy.y, box.x + (beside.x - box.x) * 0.4, box.y);
    // It lands after a short glide, which takes longer on a busy computer.
    let now = await state();
    const landed = () => (now.boxes.find((b) => b.id === box.id)?.holds ?? 0) === box.holds + 1;
    for (let i = 0; i < 15 && !landed(); i++) { await sleep(100); now = await state(); }
    if (!landed()) log.push(`  !! ${toy.colour} ${toy.kind} did not land in ${box.id}`);
    if (now.toys.length === 0) await shot(`${tag}-${rounds}-tidy`);
  }
  log.push(`  the room is tidy=${rounds === 1}`);
}

// ---------- farvelæg ----------
const FINGER = 11; // every part has room for a circle with this radius, in points on a phone

async function farvelaeg(tag, { motif: id }) {
  // For every part the point with the most room around it.
  const parts = () => evaluate(`[...document.querySelectorAll('#scene .part')].map((p, i) => {
    const r = p.getBoundingClientRect(), mine = (x, y) => document.elementFromPoint(x, y)?.closest('.part') === p;
    let best = { room: 0, at: [0, 0] };
    for (let x = r.left + 2; x < r.right; x += 4) for (let y = r.top + 2; y < r.bottom; y += 4) {
      if (!mine(x, y)) continue;
      let room = best.room;
      while (room < 30 && [0, 45, 90, 135, 180, 225, 270, 315].every((a) => mine(x + (room + 1) * Math.cos(a * Math.PI / 180), y + (room + 1) * Math.sin(a * Math.PI / 180)))) room++;
      if (room > best.room) best = { room, at: [x, y] };
    }
    return { i, name: p.dataset.part, colour: p.dataset.colour ?? null, ...best };
  })`);
  const colourOf = (i) => evaluate(`document.querySelectorAll('#scene .part')[${i}].dataset.colour ?? null`);
  const middle = (selector) => evaluate(`(() => { const e = document.querySelector('${selector}'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);

  await sleep(1200);
  const list = await parts();
  const pots = await evaluate(`[...document.querySelectorAll('.pot')].map((p) => { const r = p.getBoundingClientRect(); return { id: p.dataset.colour, x: r.x + r.width / 2, y: r.y + r.height / 2 }; })`);
  const [low, high] = [[10, 25], [28, 99]][LEVEL];
  log.push(`  ${id}: ${list.length} parts, right for the level=${list.length >= low && list.length <= high}`);
  const small = list.filter((p) => p.room < FINGER);
  if (small.length) log.push(`  !! too small for a finger in ${id}: ${small.map((p) => `${p.name} ${p.room}`)}`);
  log.push(`  no finished button on an empty picture=${!(await middle('.done'))}`);
  await click(...list[0].at); await sleep(150);
  log.push(`  a tap before any colour is picked fills with the first one=${(await colourOf(0)) === pots[0].id}`);
  for (const [k, part] of list.entries()) {
    const pot = pots[(k * 3 + 1) % pots.length];
    await click(pot.x, pot.y); await sleep(30);
    await click(...part.at); await sleep(30);
    if ((await colourOf(k)) !== pot.id) log.push(`  !! ${part.name} in ${id} was not filled with ${pot.id}`);
  }
  await sleep(500);
  await shot(`${tag}-${id}`);
  await sleep(1000);
  log.push(`  a full picture does not end by itself=${!(await finaleUp()) && !!(await middle('.done'))}`);
  await click(...await middle('.done'));
  await sleep(1200);
  await shot(`${tag}-alive`);
  for (let i = 0; i < 40 && !(await finaleUp()); i++) await sleep(200);
}

// ---------- cykeltur ----------
async function cykeltur(tag) {
  const state = () => evaluate(`(() => {
    const mid = (el) => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, bottom: r.bottom }; };
    const rider = document.querySelector('.rider');
    if (!rider) return null;
    return { rider: mid(rider), apples: rider.querySelectorAll('.basket-apples > g').length,
      things: [...document.querySelectorAll('.thing')].map((t) => ({ type: t.dataset.type, met: t.classList.contains('met'), ...mid(t) })) };
  })()`);
  const seconds = await evaluate(`import('/src/data.js').then(({ biking }) => biking.seconds)`);
  const lanes = 3;
  // Where to put a finger for each lane.
  const laneY = [460, 610, 760].map((y) => (y * H) / 920);
  const start = Date.now();
  const deadline = start + 240000;
  let st = null, last = null, shots = 0, down = false;
  while (Date.now() < deadline && !(await finaleUp())) {
    st = await state();
    if (!st) { await sleep(100); continue; }
    last = st;
    const elapsed = (Date.now() - start) / 1000;
    if (elapsed > 10 + shots * 14 && shots < 4) { shots++; await shot(`${tag}-${shots}`); }
    // The hard level is ridden without touching the screen at all.
    if (LEVEL === 0) {
      const ahead = st.things.filter((t) => t.x > st.rider.x - 40 && t.x < st.rider.x + W * 0.36).sort((a, b) => a.x - b.x);
      const [next] = ahead;
      if (next) {
        const lane = (thing) => { const d = laneY.map((y) => Math.abs(y + (60 * H) / 920 - thing.bottom)); return d.indexOf(Math.min(...d)); };
        // A hedgehog walks downwards, so the upper lane is free by the time it is met.
        const goal = next.type === 'apple' ? lane(next) : next.type === 'hedgehog' ? 0 : (lane(next) + 1) % lanes;
        await mouse(down ? 'mouseMoved' : 'mousePressed', st.rider.x, laneY[goal], { buttons: 1 });
        down = true;
      }
    }
    await sleep(120);
  }
  if (down) await mouse('mouseReleased', W / 2, H / 2);
  const took = (Date.now() - start) / 1000;
  // A hedgehog gets out of the way by itself when the bike comes near.
  const met = last.things.filter((t) => t.met && t.type !== 'hedgehog').map((t) => t.type);
  if (LEVEL === 1) log.push(`  nobody touched the screen: got home=${await finaleUp()}, after riding into ${met.length} things`);
  else log.push(`  steered around everything=${met.length === 0}${met.length ? ` (${met})` : ''}, apples in the basket: ${last.apples}, more than five=${last.apples > 5}`);
  log.push(`  the ride took ${took.toFixed(1)} s, planned ${seconds}: close=${Math.abs(took - seconds) < 6}`);
}


// One driver per game, in the order of the menu, with the name its settings have in src/data.js.
// A driver gets the name for its screenshots, what was picked in the list, and
// whether it is the first one that is played.
const drivers = [
  ['gemmeleg', gemmeleg, 'hideSeek'], ['vendespil', vendespil, 'memory'], ['skyggespil', skyggespil, 'shadows'], ['puslespil', puslespil, 'puzzle'],
  ['givmad', givmad, 'feeding'], ['vaskeleg', vaskeleg, 'washing'], ['paaklaedning', paaklaedning, 'dressing'], ['livret', livret, 'favourites'],
  ['rydop', rydop, 'tidying'], ['farvelaeg', farvelaeg, 'colouring'], ['cykeltur', cykeltur, 'biking'],
];
// Which games to play: the numbers given, or all of them.
const WHICH = process.argv[4] ? process.argv[4].split(',').map(Number) : drivers.map((_, i) => i);

try {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page'); } catch {}
  }
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.id) {
      const p = pending.get(msg.id); pending.delete(msg.id);
      msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      problems.push('EXCEPTION ' + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
    } else if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) {
      problems.push(`console.${msg.params.type} ` + msg.params.args.map((a) => a.value ?? a.description).join(' '));
    } else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
      problems.push('LOG ' + msg.params.entry.text + ' ' + (msg.params.entry.url || ''));
    }
  });
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: process.env.SITE || 'http://127.0.0.1:8765/index.html' });
  await sleep(1500);
  const tilesShown = () => evaluate(`document.querySelectorAll('#menu .tile').length`);
  for (let i = 0; i < 40 && !(await tilesShown()); i++) await sleep(250);
  await shot('menu');

  const tileCount = await tilesShown();
  if (tileCount !== drivers.length) log.push(`!! the menu has ${tileCount} games but there are ${drivers.length} drivers`);

  const buttons = (selector) => evaluate(`[...document.querySelectorAll('${selector}')].filter((b) => b.offsetParent !== null || getComputedStyle(b).position === 'fixed' && !b.hidden).map((b) => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })`);
  const press = async (selector, i = 0) => { await click(...(await buttons(selector))[i]); await sleep(450); };
  const shown = () => evaluate(`['menu', 'levels', 'choices', 'ending', 'home', 'back', 'next'].filter((id) => !document.getElementById(id).hidden).join()`);

  for (const n of WHICH) {
    const [name, play, settings] = drivers[n];
    const list = await evaluate(`import('/src/data.js').then((data) => data['${settings}'].choices[${LEVEL}])`);
    const picks = process.env.CHOICES === 'all' ? list.map((_, i) => i) : (process.env.CHOICES || '0').split(',').map(Number).filter((i) => i < list.length);
    log.push(`${name}:`);
    await press('#menu .tile', n);
    if (n === WHICH[0]) await shot('levels');
    await press('#levels .level', LEVEL);
    await sleep(300);
    await shot(`${name}-list`);
    const places = await buttons('#choices .pick');
    const reachable = await evaluate(`[...document.querySelectorAll('.pick')].every((b) => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('.pick') === b; })`);
    log.push(`  the list has all ${list.length}=${places.length === list.length}, all can be picked=${reachable}`);

    for (const [turn, c] of picks.entries()) {
      log.push(`  -- ${list[c].name}`);
      await press('#choices .pick', c);
      await sleep(150);
      await play(`${name}-${c}`, list[c], turn === 0);
      const ended = await finaleUp();
      if (turn === 0) { await sleep(900); await shot(`${name}-finale`); }
      let offered = '';
      for (let i = 0; i < 60 && !offered.includes('ending'); i++) { await sleep(150); offered = await shown(); }
      const last = c === list.length - 1;
      log.push(`  ending reached: ${ended}; choices after it as planned=${offered === `ending,home,back${last ? '' : ',next'}`}`);
      if (turn === 0) await shot(`${name}-ending`);
      if (turn === 0 && picks.length > 1) {
        // The same again, and back to the list from the middle of it.
        await press('#again');
        await sleep(2500);
        log.push(`  again: the game starts=${(await shown()) === 'home,back' || (await shown()) === 'home,back,next'}`);
        await press('#back');
      } else if (turn === 0 || last) {
        // Nothing is picked: after five seconds the next one starts, or the list comes after the last.
        await sleep(3500);
        const waited = (await shown()).startsWith('ending');
        await sleep(2500);
        const now = await shown();
        log.push(`  nothing picked: waits=${waited}, then ${last ? 'the list comes' : 'the next one starts'}=${last ? now.startsWith('choices') : !/ending|choices|menu/.test(now)}`);
        if (!last) await press('#back');
      } else await press('#list');
      const ticks = await evaluate(`[...document.querySelectorAll('.pick')].map((b, i) => b.querySelector('.tick') ? i : null).filter((i) => i !== null).join()`);
      log.push(`  back in the list=${(await shown()).startsWith('choices,home,back')}, ticks on what is finished=${ticks === picks.slice(0, turn + 1).sort((x, y) => x - y).join()}`);
    }
    await shot(`${name}-list-after`);
    await press('#back');
    log.push(`  back button: at the levels=${(await shown()).startsWith('levels,home')}`);
    await press('#home');
    log.push(`  home button: at the menu=${(await shown()).startsWith('menu')}`);
  }
  console.log(log.join('\n'));
  const unique = [...new Set(problems)];
  console.log(unique.length ? `PROBLEMS (${problems.length}):\n` + unique.slice(0, 12).join('\n') : 'no console errors or warnings');
  // The run fails when a check went wrong, an ending was not reached, or the page logged a problem.
  const wrong = log.filter((line) => /!!|=false|: false|not placed|not registered/.test(line));
  if (wrong.length || unique.length) {
    console.log(`\nFAILED: ${wrong.length} check(s) went wrong, ${unique.length} problem(s) logged by the page`);
    process.exitCode = 1;
  } else {
    console.log('\nPASSED');
  }
} finally {
  chrome.kill();
}
process.exit();
