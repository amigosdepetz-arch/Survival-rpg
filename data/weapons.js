// A ordem das regiões segue os pontos de mira definidos em combat/targeting.js.
const weapons = {
  pistol: {
    ammo: 24,
    accuracy: [25, 65, 65, 95, 75, 75, 50, 50],
    damage: ['fatal', 15, 15, 25, 15, 15, 10, 10]
  },
  shotgun: {
    ammo: 3,
    accuracy: 100
  }
};
const recoverySeconds = 2;
