// V103: attackReach is the stopping distance, independent of the starting distance.
// Provisional movement tuning in board-distance units per second.
const enemyClasses = {
  unarmed: {
    moveSpeed: 4 / 14,
    attackReach: 0,
    threat: 1,
    attackSeconds: 1.6,
    hp: 60,
    damage: 15,
    label: 'Desarmado'
  },
  fork: {
    moveSpeed: 2 / 16,
    attackReach: 2,
    threat: 3,
    attackSeconds: 1.6,
    hp: 80,
    damage: 25,
    label: 'Garfo',
    prepDistance: .12,
    swingSeconds: 1.0,
    strikeDistance: .60
  },
  axe: {
    moveSpeed: 3 / 15,
    attackReach: 1,
    threat: 2,
    attackSeconds: 1.6,
    hp: 100,
    damage: 35,
    label: 'Machado',
    prepDistance: .10,
    swingSeconds: 1.05,
    strikeDistance: .35
  }
};

// Extra formations belong exclusively to the four-stage route.
Object.assign(enemyClasses,{
  brute:{...enemyClasses.axe,hp:85,damage:20,moveSpeed: .30,attackReach:.45,strikeDistance:0,swingSeconds:.8,label:'Acorrentado'},
  reaper:{...enemyClasses.fork,hp:75,damage:20,moveSpeed:.16,attackSeconds:1.45,label:'Ceifador'},
  hood:{...enemyClasses.axe,hp:110,damage:38,attackSeconds:2.1,swingSeconds:1.24,label:'Carrasco'}
});
