// Dragging, shared by the games where a finger moves a thing to a target.
//
// A thing is { el, x, y, homeX, homeY }: its SVG group with the classes
// `mover glide`, where it is now, and where it returns to.

const TAP = 40; // a touch that moves less than this, in scene units, is a tap

// Where a touch is, in scene units.
export function scenePoint(svg, event) {
  const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return [p.x, p.y];
}

export function moveTo(thing, x, y) {
  thing.x = x;
  thing.y = y;
  thing.el.style.transform = `translate(${x}px, ${y}px)`;
}

export const goHome = (thing) => moveTo(thing, thing.homeX, thing.homeY);

// pick(element):       the thing that was touched, or nothing
// targets(thing):      the places the thing can be let go on: [{ x, y }]
// reach():             letting go this close to a target counts as on it
// drop(thing, target): called when a thing is let go on a target; otherwise it glides home
// Optional:
// tap(thing):          called when a thing is tapped instead of dragged
// elsewhere(element):  called when the touch is not on a thing, for games where a target is tapped
// lifted(thing):       called when a finger takes hold of a thing
// missed(thing):       called when a thing glides home
export function makeDragger(s, { pick, targets, reach, drop, tap, elsewhere, lifted, missed }) {
  let held = null; // set while a finger holds a thing

  s.on('pointerdown', (event) => {
    if (held) return;
    const thing = pick(event.target);
    if (!thing) { elsewhere?.(event.target); return; }
    const [x, y] = scenePoint(s.svg, event);
    held = { thing, pointer: event.pointerId, startX: x, startY: y, dx: thing.x - x, dy: thing.y - y, moved: false };
    s.svg.setPointerCapture(event.pointerId);
    thing.el.classList.remove('glide');
    lifted?.(thing);
  });

  s.on('pointermove', (event) => {
    if (event.pointerId !== held?.pointer) return;
    const [x, y] = scenePoint(s.svg, event);
    if (Math.hypot(x - held.startX, y - held.startY) > TAP) held.moved = true;
    moveTo(held.thing, x + held.dx, y + held.dy);
  });

  const letGo = (event) => {
    if (event.pointerId !== held?.pointer) return;
    const { thing, moved } = held;
    held = null;
    thing.el.classList.add('glide');
    if (tap && !moved && event.type === 'pointerup') { tap(thing); return; }
    let nearest = null;
    let distance = reach();
    for (const target of targets(thing)) {
      const d = Math.hypot(target.x - thing.x, target.y - thing.y);
      if (d < distance) { nearest = target; distance = d; }
    }
    if (nearest) { drop(thing, nearest); return; }
    goHome(thing);
    missed?.(thing);
  };
  s.on('pointerup', letGo);
  s.on('pointercancel', letGo);

  return { holding: () => held !== null };
}
