const encounter = {
  x: 1430,
  y: 510,
  r: 48
};
const formation = [{
  kind: 'unarmed',
  lane: -1,
  startDistance: 4,
  phaseOffset: 0
}, {
  kind: 'fork',
  lane: 0,
  startDistance: 4,
  phaseOffset: 2
}, {
  kind: 'axe',
  lane: 1,
  startDistance: 4,
  phaseOffset: 4
}];

// Temporary single-enemy test. Keep the regular formation for regression tests.
let fallLab = true;
