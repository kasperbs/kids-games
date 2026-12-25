export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Starts a CSS animation over, also when it is already on the element.
export function replay(element, name, others = []) {
  element.classList.remove(name, ...others);
  element.getBoundingClientRect();
  element.classList.add(name);
}
