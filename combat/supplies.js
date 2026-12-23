const itemArt = new Image(), bagArt = new Image();
itemArt.src = 'assets/supplies/itens.webp';
bagArt.src = 'assets/supplies/painel.webp';
const bagButton = document.querySelector('#bag');
const supplies = [
  ['Erva verde', 'Recupera 25 PV.'],
  ['Erva vermelha', 'Combina com uma erva verde e recupera 60 PV.'],
  ['Spray médico', 'Recupera todos os PV.'],
  ['Estimulante', 'Reduz pela metade as próximas 3 recargas.'],
  ['Munição de pistola', 'Adiciona 6 balas à pistola.'],
  ['Cartuchos da 12', 'Adiciona 1 cartucho à calibre 12.'],
  ['Mira de precisão', 'Garante o próximo acerto de pistola.'],
  ['Moedas antigas', 'Use na botica para comprar balas, ervas ou miras.']
];

function newKit() {
  return {stock:Array(8).fill(1),slot:0,boost:0,precise:false,hp:100,
    ammo:weapons.pistol.ammo,shotgunAmmo:weapons.shotgun.ammo,weapon:'pistol'};
}
let kit = newKit();

function collectDrop(s, z) {
  const table = [[0,5],[4,6,7],[1,3,2]];
  if(z.boss||z.ranged)return;
  const slot = s.arena ? [4,0,5][z.id] : table[s.wave-1][z.id];
  s.stock[slot]++;
  sound('pickup',.31);
  s.drop = { slot, time: 1.65 };
}

function useSupply(s, i) {
  if (!s.stock[i]) return 'Sem estoque';
  if (i < 3) {
    if (s.hp >= maxLife()) return 'Vida cheia';
    if (i === 1 && !s.stock[0]) return 'Falta a erva verde';
    if (i === 1) s.stock[0]--;
    s.hp = Math.min(maxLife(), s.hp + [25,60,maxLife()][i]);
  } else if (i === 3) {
    if (s.boost) return 'Estimulante ativo';
    s.boost = 3;
  } else if (i === 4) s.ammo += 6;
  else if (i === 5) s.shotgunAmmo++;
  else if (i === 6) {
    if (s.precise) return 'Mira já equipada';
    s.precise = true;
  } else return 'Colecionável';
  s.stock[i]--;
  return i === 1 ? 'Ervas combinadas' : 'Item usado';
}

bagButton.onclick = () => {
  const s = encounterAt === null ? kit : battleState;
  if (!s || s.flight || s.focus || s.recoil || s.bagOpen || s.grab || s.end || s.gate) return;
  sound('bag');
  if(sortie)return openPage({bag:true,s,selected:s.slot||0,feedback:'',actions:[]});
  s.bagOpen = true;
  s.feedback = '';
  gamePanel.dataset.scene = 'bag';
  releaseMovement();
  drawInventory(s);
};

c.onclick = e => {
  const s = encounterAt === null ? kit : battleState;
  if (!s?.bagOpen) return;
  const r = c.getBoundingClientRect();
  const px = (e.clientX-r.left)*800/r.width, py = (e.clientY-r.top)*450/r.height;
  if (px >= 676 && py < 60) {
    sound('select');
    s.bagOpen = false;
    s.last = 0;
    delete gamePanel.dataset.scene;
    return;
  }
  if (px >= 594 && px <= 780 && py >= 370 && py <= 432) {
    const count=s.stock[s.slot];
    s.feedback = useSupply(s,s.slot);
    sound(s.stock[s.slot]===count?'empty':s.slot>=4?'loadItem':'use');
  }
  for (let n=0;n<8;n++) {
    if (Math.abs(px-78-n%4*125)<60 && Math.abs(py-(n<4?141:271))<60) {
      sound('select');
      s.slot = n;
      s.feedback = '';
    }
  }
  drawInventory(s);
};

function drawItem(n,x,y,size) {
  if (itemArt.naturalWidth) g.drawImage(itemArt,n%4*128,Math.floor(n/4)*128,128,128,x-size/2,y-size/2,size,size);
}

function drawInventory(s) {
  g.save();
  g.fillStyle = '#091423';
  g.fillRect(0,0,800,450);
  if (bagArt.naturalWidth) g.drawImage(bagArt,0,0,800,450);
  const gold = '#ffd185';
  function label(t,x,y,size,color='#f0f5ff',align='left',width=550) {
    g.textAlign=align;
    g.font='bold '+size+'px sans-serif';
    g.fillStyle=color;
    g.fillText(t,x,y,width);
  }
  label('INVENTÁRIO',113,36,19);
  label(s.hp+' PV     •     Pistola '+s.ammo+'     •     Cal. 12  '+s.shotgunAmmo,301,35,16);
  lifeBar(293,41,100,s.hp/maxLife(),true);
  label('VOLTAR',732,36,17,gold,'center');
  const i=s.slot;
  for (let n=0;n<8;n++) {
    const x=78+n%4*125, y=n<4?141:271;
    if (i===n) {
      g.strokeStyle=gold;
      g.lineWidth=3;
      g.strokeRect(x-54,y-55,108,110);
    }
    g.globalAlpha=s.stock[n]?1:.28;
    drawItem(n,x,y-6,85);
    g.globalAlpha=1;
    label('×'+s.stock[n],x+44,y+45,16,gold,'right');
  }
  drawItem(i,658,185,186);
  label(s.feedback || 'Estoque  ×'+s.stock[i],658,312,17,gold,'center');
  label(supplies[i][0],26,391,21,gold);
  label(sortie&&i===7?'Use no mercador entre levas.':supplies[i][1],26,420,17);
  g.fillStyle='#162d40';
  g.fillRect(594,370,186,62);
  g.strokeStyle=gold;
  g.strokeRect(594,370,186,62);
  label(i===1?'COMBINAR':i===7?'GUARDADO':'USAR',687,408,18,gold,'center');
  g.restore();
}
