// A tiny seeded random generator, so a staged screenshot scene always
// grows the same garden and a playtest can be repeated exactly.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Pick one entry of `table` by its `chance` weights, using `rng`.
export function weightedPick(rng, table) {
  let roll = rng();
  for (const key of Object.keys(table)) {
    roll -= table[key].chance;
    if (roll <= 0) return key;
  }
  return Object.keys(table)[0];
}
