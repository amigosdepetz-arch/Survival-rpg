// Separate chapter checkpoint: no exploration flags or saves are touched.
let sortie=null;
const stages=[
  ['guard','Clareira','Três levas na estrada'],
  ['farm','Fazenda','Quatro levas no terreiro'],
  ['graves','Cemitério','Cinco levas junto ao portão'],
  ['warden','Moinho','Vigia do Sino']
];
const routeKey='cedro.tactical.v1';
let routeSave=null;
try{
  const saved=JSON.parse(localStorage.getItem(routeKey));
  if(Number.isInteger(saved?.stage)&&stages[saved.stage]&&saved.kit?.stock?.length===8)routeSave=saved;
}catch{}
function routeMenu(){
  tall(true);
  const actions=[['Voltar',showTitle]];
  if(routeSave)actions.push(['Continuar',()=>enterStage(routeSave)]);
  actions.push(['Iniciar',()=>{
    const start=newKit();
    start.stock=[1,0,0,1,1,0,1,0];
    enterStage({stage:0,kit:start,kills:0});
  }]);
  openPage({route:true,tag:'TIRO TÁTICO',title:'Marcha do Cedro',
    reward:routeSave?'Retomar na fase '+(routeSave.stage+1)+'  •  '+stages[routeSave.stage][1]:'Quatro fases   •   12 levas e chefe   •   retomada por leva',actions});
}
function enterStage(checkpoint){
  tall(true);
  resetEncounter();
  chapter=null;practice=null;
  gamePanel.dataset.campaign='1';
  document.querySelector('#reset').textContent='Menu';
  sortie={stage:checkpoint.stage,score:checkpoint.score||0,kills:checkpoint.kills,levels:[...(checkpoint.levels||[0,0,0])],wave:checkpoint.wave||1};
  kit=copyKit(checkpoint.kit);
  const [id,name]=stages[sortie.stage];
  if(sortie.wave===1)kit.ammo=Math.max(kit.ammo,[24,24,32,22][sortie.stage]);
  routeSave={...sortie,levels:[...sortie.levels],kit:copyKit(kit)};
  try{localStorage.setItem(routeKey,JSON.stringify(routeSave))}catch{}
  msg.textContent=name;
  beginFight(id);
  paper(arena());
}
function leaveRoute(){
  sortie=null;storyFight='';resetEncounter();showTitle();
}
function pauseRoute(){
  if(page||battleState?.flight||battleState?.bagOpen||battleState?.grab||battleState?.gate||battleState?.end||sortie.walk)return;
  dropFocus(battleState,true);
  openPage({tag:'TIRO TÁTICO',title:stages[sortie.stage][1],body:'Continuar retoma o começo desta leva.',
    actions:[['Menu inicial',leaveRoute],['Reiniciar leva',()=>enterStage(routeSave)],['Retomar',closePage]]});
}
function resultRoute(s){
  const lost=s.end==='DERROTA';
  const held=copyKit(s);
  storyFight='';resetEncounter();
  if(lost)return openPage({tag:'TIRO TÁTICO   /   DERROTA',title:stages[sortie.stage][1],
    body:'Tente novamente com os recursos do início desta leva.',
    actions:[['Menu inicial',leaveRoute],['Tentar de novo',()=>enterStage(routeSave)]]});
  if(!s.paid)sortie.kills+=s.enemies.length;
  sortie.walk={seconds:0,kit:held};
  releaseMovement();gamePanel.dataset.scene='story';
  sound('chime');
}
function march(dt){
  const {stage,walk,kills}=sortie;
  const [id,name]=stages[stage],next=stages[stage+1];
  const t=walk.seconds+=dt, p=Math.min(1,t/4.4);
  const step=Math.floor(t*3.4);
  if(step!==walk.step){walk.step=step;sound('step',0,.8)}
  verticalMarch(stage,p,Math.floor(t*6.8)%4);
  if(t<4.4)return;
  if(next){
    walk.kit.hp=Math.min(maxLife(),walk.kit.hp+20);
    walk.kit.ammo=Math.max(walk.kit.ammo,[24,24,32,22][stage+1]);
    delete sortie.walk;
    return openMarket(walk.kit);
  }
  const points=sortie.score;
  routeSave=null;sortie=null;
  try{localStorage.removeItem(routeKey)}catch{}
  openPage({tag:'TIRO TÁTICO    /    04 DE 04',title:'O vale está livre',
    body:'Classificação geral  '+grade(points/(kills*100))+'    •    '+points+' pontos\n\n'+kills+' inimigos derrotados   •   '+walk.kit.hp+' PV restantes',
    actions:[['Menu inicial',leaveRoute],['Jogar novamente',routeMenu]]});
}

const extraRows={brute:0,reaper:1,hood:2};
const tacticalWaves={
  guard:[['unarmed','brute'],['brute','fork','unarmed'],['unarmed','fork','axe']],
  farm:[['reaper','brute','fork'],['brute','axe','reaper'],['hood','fork','unarmed'],['brute','hood','axe']],
  graves:[['hood','fork','axe'],['reaper','unarmed','hood'],['hood','brute','reaper'],['axe','fork','brute'],['hood','brute','hood']]
};
function tacticalFormation(s){
  if(!sortie || s.arena==='warden')return s;
  const kinds=tacticalWaves[s.arena||'guard'][s.wave-1];
  s.threat=0;
  const mix=rollWave(s,kinds);
  s.enemies.forEach((z,i)=>{
    if(z.ranged)return;
    z.kind=mix[i];
    const stats=enemyClasses[z.kind];
    z.hp=z.maxHp=stats.hp;
    s.threat+=stats.threat;
  });
  configureFoes(s);
  return s;
}

const marchSheet=new Image(),actionSheet=new Image();
marchSheet.src='assets/enemies/march133.webp';
actionSheet.src='assets/enemies/strike133.webp';
function specialPose(z){
  if(z.death)return z.death.t<.28?2:3;
  if(z.fall){
    const frame=fallFrame(z.fall);
    return frame===4?3:frame===0||frame===8?-1:2;
  }
  const attack=attackFrame(z);
  return attack===4?1:attack===2||attack===3?0:-1;
}
function drawExtra(z,a,q,moving){
  const row=extraRows[z.kind],pose=specialPose(z);
  if(pose>=0 && actionSheet.naturalWidth)return actionSprite(row,pose,a);
  if(!marchSheet.naturalWidth)return false;
  // Alternate the two support legs, even when the source art repeats the lead boot.
  const phase=moving?(Math.floor(q*10*4)+z.phaseOffset)%4:1;
  const col=phase===3 && row!==2?1:phase;
  const top=[0,255,511][row],width=192;
  const height=col===1?246:251;
  const h=137*a.s,w=h*width/height;
  g.save();g.translate(a.x,a.y+142*a.s);
  const flip=row===0?phase>=2:row===2&&phase===2;
  // Mirror the gait below the belt without changing the weapon hand.
  const split=flip?Math.round(height*.55):height;
  const torso=split/height*h;
  g.drawImage(marchSheet,col*width,top,width,split,-w/2,-h,w,torso);
  if(flip){
    g.scale(-1,1);
    g.drawImage(marchSheet,col*width,top+split,width,height-split,-w/2,-h+torso,w,h-torso);
  }
  g.restore();
  return true;
}

function actionSprite(row,pose,a){
  const w=141*a.s;
  const sy=row===2?434:row*216;
  g.drawImage(actionSheet,pose*216,sy,216,row===2?214:216,a.x-w/2,a.y+2*a.s,w,w);
  return true;
}
function extraPoints(z){
  const row=extraRows[z.kind],pose=specialPose(z);
  const head=[[0,18],[0,23],[0,19]][row];
  const marks=[
    [head,[-26,55],[25,51],[0,62],[-11,100],[11,100],[-11,132],[11,132]],
    [[[6,24],[9,30],[2,40]][row],[-32,34],[22,53],[1,63],[-16,99],[17,99],[-32,132],[31,132]],
    [[4,30],[-23,50],[24,55],[0,59],[-13,97],[16,95],[-14,131],[14,132]],
    [[0,59],[-29,90],[23,86],[0,84],[-14,116],[18,102],[-10,130],[23,132]],
    [[-50,121],[-38,130],[-28,115],[-12,114],[20,119],[25,128],[56,128],[47,133]]
  ][pose+1];
  return bodyPoints.map(([name],i)=>[name,48+marks[i][0],marks[i][1]]);
}

