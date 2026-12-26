// Tells the child what to do, and says it again when nothing happens. After a
// few repeats it stays quiet until the screen is touched.

const AFTER = 10000; // milliseconds without a touch before it is said again
const REPEATS = 3;

// clip():  the id of the clip that says what to do now
// nudge(): optional, called when it is said again, to point at something too
export function makePrompter(s, { clip, nudge }) {
  let asking = false;
  let repeats = 0; // since the last touch
  let timer;

  function wait() {
    s.cancel(timer);
    if (!asking || repeats === REPEATS) return;
    timer = s.later(async () => {
      repeats++;
      nudge?.();
      if (await s.say(clip())) wait();
    }, AFTER);
  }

  const touched = () => { repeats = 0; wait(); };
  s.on('pointerdown', touched);
  s.on('pointermove', (event) => { if (event.buttons) touched(); });

  return {
    // Says what to do, after the clips in `first`, and keeps an eye on it from then on.
    async ask(...first) {
      asking = true;
      wait();
      if (await s.say(...first, clip())) wait();
    },
    stop() {
      asking = false;
      s.cancel(timer);
    },
  };
}
