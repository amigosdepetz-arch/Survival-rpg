const bodyPoints = [['Testa', 48, 23], ['Braço direito', 28, 53], ['Braço esquerdo', 66, 53], ['Tronco', 48, 72], ['Perna direita', 38, 99], ['Perna esquerda', 57, 99], ['Pé direito', 40, 128], ['Pé esquerdo', 57, 128]];

// Linhas na ordem de bodyPoints. Direções na tela, em sentido horário.
// O inimigo está de frente, então o braço direito dele aparece à esquerda.
// A navegação é fixa. A posição desenhada continua seguindo a pose atual.
const aimNeighbors = [
  // ↑  ↗  →  ↘  ↓  ↙  ←  ↖
  [0, 0, 2, 2, 3, 1, 1, 0], // testa
  [0, 0, 3, 3, 4, 4, 1, 1], // braço direito
  [0, 2, 2, 5, 5, 3, 3, 0], // braço esquerdo
  [0, 2, 2, 5, 5, 4, 1, 1], // tronco
  [3, 3, 5, 7, 6, 6, 4, 1], // perna direita
  [3, 2, 5, 7, 7, 6, 4, 3], // perna esquerda
  [4, 5, 7, 7, 6, 6, 6, 4], // pé direito
  [5, 5, 7, 7, 7, 6, 6, 4]  // pé esquerdo
];

function selectTarget(u, v, now) {
  if (Math.hypot(u, v) < .25) {
    stickHeld = false;
  } else if (!stickHeld || now >= nextSelectionAt) {
    const direction = (Math.round(Math.atan2(u, -v) / (Math.PI / 4)) + 8) % 8;
    selectedRegion = aimNeighbors[selectedRegion][direction];
    stickHeld = true;
    nextSelectionAt = now + 330;
  }
}

// The crosshair and pistol use the same projected landmark, including lunges.
function aimPoint(z) {
  const a = enemyGeometry(z);
  const [name, x, y] = enemyPoints(z)[selectedRegion];
  return { name, x: a.x + (x - 48) * a.s, y: a.y + y * a.s };
}

// Pixel heights on the 800 × 450 combat canvas, from raised to lowered.
const pistolRowLimits = [175, 245, 282, 334];

function pistolPose(z, point) {
  // A limb can cross into a neighboring lane. Face the enemy's body.
  const col = 3 + 2 * Math.sign(z.lane);
  let row = 0;
  while (row < pistolRowLimits.length && point.y >= pistolRowLimits[row]) row++;
  return { col, row };
}

const anatomicalOffsets = {
  unarmed: [[0, 23], [-23, 59], [23, 59], [0, 64], [-8, 99], [8, 99], [-9, 130], [8, 130]],
  fork: [[0, 27], [-19, 59], [24, 49], [0, 60], [-9, 100], [9, 100], [-9, 131], [8, 130]],
  axe: [[0, 18], [-23, 50], [25, 46], [0, 61], [-9, 96], [10, 96], [-10, 131], [9, 131]]
};
// V: anatomical landmarks in the six attack cells, relative to the body anchor.
// Offsets include the renderer's -4px top adjustment; target selection itself keeps a stable directional grid.
const attackOffsets = {
  fork: [[[0, 26], [-21, 51], [20, 50], [0, 62], [-9, 98], [12, 101], [-13, 134], [17, 135]], [[0, 32], [-22, 56], [20, 58], [0, 66], [-9, 99], [14, 102], [-14, 134], [17, 135]], [[0, 34], [-18, 52], [19, 53], [0, 64], [-9, 99], [16, 102], [-12, 129], [18, 135]], [[0, 35], [-18, 53], [15, 50], [0, 68], [-12, 98], [13, 103], [-17, 120], [12, 135]], [[0, 35], [-16, 53], [14, 53], [0, 66], [-15, 96], [9, 103], [-23, 120], [8, 135]], [[0, 23], [-19, 51], [20, 47], [0, 60], [-11, 98], [10, 107], [-15, 128], [11, 135]]],
  axe: [[[0, 23], [-23, 54], [23, 51], [0, 65], [-16, 99], [17, 99], [-30, 135], [30, 135]], [[-3, 25], [-17, 50], [20, 46], [0, 60], [-16, 99], [15, 99], [-29, 135], [31, 135]], [[0, 36], [-18, 29], [18, 29], [0, 60], [-12, 97], [15, 102], [-20, 132], [18, 135]], [[0, 20], [-13, 52], [13, 52], [0, 60], [-16, 100], [17, 105], [-22, 125], [17, 135]], [[0, 24], [-13, 53], [13, 53], [0, 63], [-15, 103], [18, 107], [-23, 125], [20, 136]], [[-4, 22], [-20, 49], [23, 45], [0, 61], [-14, 98], [17, 103], [-26, 133], [28, 135]]]
};

function enemyPoints(z) {
  const frame = attackFrame(z);
  const offsets = frame >= 0 && attackAssetReady(z.kind) ? attackOffsets[z.kind][frame] : anatomicalOffsets[z.kind];
  return bodyPoints.map(([name], i) => [name, 48 + offsets[i][0], offsets[i][1]]);
}

function hitChance(z) {
  if (battleState?.weapon === 'shotgun') return weapons.shotgun.accuracy;
  return Math.max(selectedRegion === 0 ? 15 : 35, Math.min(98, weapons.pistol.accuracy[selectedRegion] + (2 - visibleDistance(z)) * 5));
}

function cycleTarget() {
  let c = battleState;
  if (!c || c.end) return;
  for (let i = 1; i < c.enemies.length; i++) {
    const id = (c.target + i) % c.enemies.length;
    if (c.enemies[id].hp > 0) {
      c.target = id;
      selectedRegion = 3;
      stickHeld = false;
      nextSelectionAt = 0;
      return;
    }
  }
}
