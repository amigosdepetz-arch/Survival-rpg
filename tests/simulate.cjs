const {
  run,
  math
} = require('./harness.cjs');
run('fallLab=false');
let seed = 123;
math.random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
math.random.reset = () => {
  seed = 123;
};
// mode, ordem dos alvos, vitórias, sem dano, duração média das vitórias (s)
run(`
function sim(mode, order) {
  const c = battleState = createBattle();

  for (let t = 0; t < 5000; t++) {
    if (t) {
      advanceCombat(c, .05);
    }
    if (!c.grab && !c.end && c.charge >= 1 && mode !== 'idle') {
      c.target = order.find(i => c.enemies[i].hp > 0);
      selectedRegion = mode === 'head' ? 0 : 3;
      c.weapon = mode === '12' ? 'shotgun' : 'pistol';
      fireWeapon();
    }
    if (c.end) return [t / 20, c.hp, c.end];
  }
}
for (const mode of ['idle', '12', 'body', 'head']) {
  for (const order of [[0, 1, 2], [0, 2, 1]]) {
    Math.random.reset();
    let n = ['idle', '12'].includes(mode) ? 1 : 2000,
      win = 0,
      perfect = 0,
      seconds = 0;
    for (let i = 0; i < n; i++) {
      const [t, hp, end] = sim(mode, order);
      if (n === 1) console.log(mode, t, hp, end);
      if (hp > 0) {
        win++;
        seconds += t;
      }
      if (hp === 100) perfect++;
    }
    if (n > 1) console.log(mode, order, win, perfect, seconds / win);
  }
}
`);
