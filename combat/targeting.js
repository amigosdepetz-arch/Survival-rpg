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
  if(z.ranged)return bodyPoints.map(([name],i)=>[name,...[[55,22],[19,52],[83,52],[55,60],[32,98],[70,98],[27,130],[82,130]][i]]);
  if(extraRows[z.kind]!==undefined)return extraPoints(z);
  if(z.boss){
    const pose=wardenPose(z);
    const marks=[[0,pose===4?54:pose===3?33:15],[-30,pose===3?30:53],[30,pose===3?32:53],[0,65],[-17,98],[17,98],[-20,132],[20,132]];
    return bodyPoints.map(([name],i)=>[i?name:'Fenda do elmo',48+marks[i][0],marks[i][1]]);
  }
  if (fallReady(z)) {
    const points = (armedPoints[z.kind] || fallPoints)[reactionFrame(z)];
    return bodyPoints.map(([name], i) => [name, 48 + (points[i][0] - 80) * (z.fall.mirror ? -1 : 1), points[i][1] - 4]);
  }
  const frame = attackFrame(z);
  const offsets = frame >= 0 && attackAssetReady(z.kind) ? attackOffsets[z.kind][frame] : anatomicalOffsets[z.kind];
  return bodyPoints.map(([name], i) => [name, 48 + offsets[i][0], offsets[i][1]]);
}

function hitChance(z) {
  if (battleState?.precise) return 100;
  if (battleState?.weapon === 'shotgun') return weapons.shotgun.accuracy;
  return Math.max(selectedRegion === 0 ? 15 : 35, Math.min(98, weapons.pistol.accuracy[selectedRegion] + (2 - visibleDistance(z)) * 5));
}

function cycleTarget() {
  let c = battleState;
  if (!c || c.flight&&!c.flight.done || c.grab || c.end || c.bagOpen || c.gate) return;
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

// Anatomical points in each 160 × 152 source cell before mirroring.
const fallPoints = [
  [[82,32],[56,68],[106,68],[82,72],[68,110],[93,110],[62,136],[87,141]],
  [[55,45],[36,87],[101,62],[70,79],[57,109],[91,108],[71,138],[97,138]],
  [[39,73],[25,113],[87,80],[59,100],[63,129],[97,116],[75,138],[132,138]],
  [[37,93],[35,137],[70,122],[59,117],[98,125],[105,136],[134,131],[128,140]],
  [[32,124],[37,140],[68,118],[68,121],[96,135],[110,122],[128,140],[139,137]],
  [[34,93],[31,137],[69,121],[58,117],[98,125],[105,136],[135,132],[129,140]],
  [[73,86],[45,126],[95,127],[72,113],[78,137],[116,123],[100,141],[122,136]],
  [[73,62],[48,112],[106,91],[78,92],[69,126],[106,106],[81,138],[105,140]],
  [[82,34],[57,77],[106,77],[81,75],[72,111],[93,111],[71,141],[91,141]]
];

// Points measured in the 160 × 152 reaction cells, before mirroring.
const armedPoints = {
  fork: [
    [[71,39],[49,69],[102,68],[76,67],[66,112],[97,111],[62,139],[96,139]],
    [[49,58],[36,94],[94,73],[65,80],[70,116],[102,116],[73,139],[111,137]],
    [[39,89],[23,123],[81,101],[60,113],[82,132],[103,120],[115,137],[134,134]],
    [[37,125],[39,140],[76,125],[72,123],[94,136],[112,123],[123,134],[142,132]],
    [[58,84],[44,113],[86,108],[66,102],[65,131],[100,124],[92,137],[112,133]],
    [[62,70],[48,109],[99,95],[73,94],[64,131],[83,111],[105,132],[87,140]],
    [[77,42],[61,80],[107,73],[81,70],[71,111],[99,109],[68,140],[97,140]]
  ],
  axe: [
    [[85,33],[59,70],[115,70],[84,63],[69,111],[101,110],[58,140],[102,140]],
    [[50,51],[37,90],[91,79],[66,79],[62,118],[101,110],[64,140],[116,139]],
    [[30,85],[18,125],[74,94],[52,109],[70,133],[106,119],[87,139],[129,135]],
    [[33,116],[37,134],[70,123],[70,114],[100,128],[113,119],[124,130],[144,125]],
    [[52,80],[37,114],[86,111],[68,99],[67,128],[104,122],[90,132],[114,128]],
    [[50,65],[33,110],[87,84],[61,86],[61,128],[94,104],[80,134],[93,130]],
    [[84,43],[59,78],[119,75],[82,72],[66,116],[104,115],[57,140],[108,139]]
  ]
};
