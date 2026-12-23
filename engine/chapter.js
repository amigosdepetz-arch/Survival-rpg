// Campaign state is separate from the isolated combat lab.
const bellClue='“Começo e termino no meio. Desço ao fundo, subo ao céu.”';
const saveKey='cedro.chapter1.v1';
let chapter=null, page=null, backup=null, storyFight='', fadeAt=0, lastScore=0;
const fieldKeys=['ammo','shotgunAmmo','weapon','precise','boost','hp','stock','slot'];
function copyKit(source) {
  const result=newKit();
  for(const key of fieldKeys) result[key]=Array.isArray(source[key])?[...source[key]]:source[key];
  return result;
}
function readSave() {
  try {
    const d=JSON.parse(localStorage.getItem(saveKey));
    if(d?.story?.flags && chapterMaps[d.story.map] && d.kit?.stock?.length===8 &&
      [d.x,d.y,d.heading,d.kit.hp,d.kit.ammo].every(Number.isFinite)) return d;
  } catch {}
  return null;
}
let persistent=true, practice=null;
function saveChapter() {
  if(practice || !chapter || encounterAt!==null || !chapter.map || page?.titleScreen) return;
  const data=JSON.stringify({story:chapter,x,y,heading,kit:copyKit(kit)});
  backup=JSON.parse(data);
  try { localStorage.setItem(saveKey,data); persistent=true; } catch { persistent=false; }
}
function travelTo(map,px,py,dir) {
  const def=chapterMaps[map];
  chapter.map=map;
  guidance=null;
  enterMap(map==='village',{x:px??def.spawn[0],y:py??def.spawn[1],heading:dir??-Math.PI/2});
  if(def.floor) bg=chapterArt[map];
  fadeAt=performance.now();
  lastScore=0;
  saveChapter();
}
function launchChapter(data) {
  tall(false);
  practice=null;
  resetEncounter();
  storyFight='';
  chapter=data?JSON.parse(JSON.stringify(data.story)):{flags:{},seconds:0,kills:0};
  kit=data?copyKit(data.kit):newKit();
  if(!data) {kit.stock.fill(0);kit.shotgunAmmo=0;}
  else if(!chapter.fieldKit){
    // Legacy saves already received the herb and shells on launch.
    chapter.flags.herbBox=chapter.flags.shellBox=true;
  }
  chapter.fieldKit=true;
  gamePanel.dataset.campaign='1';
  document.querySelector('#reset').textContent='Menu';
  closePage();
  travelTo(data?.story.map||'road',data?.x,data?.y,data?.heading);
  if(!data) showNote('A voz no rádio','A estrada acaba aqui. Faz trinta anos que ninguém vive no Cedro. Mesmo assim, esta noite, alguém pediu socorro.\n\nProcure caixas à beira da estrada e examine o tronco na clareira. A coleta ou examina. B abre o diário e o mapa.');
  else if(chapter.flags.finished) ending();
}
function mark(id) {
  chapter.flags[id]=true;
  saveChapter();
}
function nextTask() {
  const f=chapter.flags;
  return [
    ['radio','road','radio','Examine a caminhonete'],
    ['guard','clearing','toCabin','Enfrente os guardas da casa'],
    ['letter','cabin','letter','Leia a carta na casa do guarda'],
    ['farm','farm','rope','Investigue a fazenda a leste'],
    ['rope','farm','rope','Pegue a corda no galpão'],
    ['well','village','well','Use a corda no poço da praça'],
    ['bells','chapel','bells','Toque os sinos da capela'],
    ['graves','graves','angel','Atravesse o cemitério ao norte'],
    ['angel','graves','angel','Examine o anjo de pedra'],
    ['ledger','mill','ledger','Leia o livro no moinho'],
    ['warden','mill','lever','Enfrente o Vigia do Sino'],
    ['finished','mill','lever','Acione o freio da roda']
  ].find(([flag])=>!f[flag])||['done','mill','lever','O vale está em silêncio'];
}
// Pick the first exit along the shortest room route.
function goalPoint() {
  const [,target,action]=nextTask();
  const start=chapter.map, queue=[[start,null]], seen=new Set([start]);
  for (const [room,first] of queue) {
    if(room===target) return first||chapterMaps[room].points.find(p=>p[2]===action);
    for(const p of chapterMaps[room].points) {
      const dest=passages[p[2]]?.[0];
      if(dest&&!seen.has(dest)){seen.add(dest);queue.push([dest,first||p]);}
    }
  }
}
function nearestPoint() {
  let nearest=null, best=Infinity;
  for(const p of chapterMaps[chapter.map].points) {
    if(chapter.flags[p[2]] && !writings[p[2]] && !passages[p[2]] && p[2]!=='bells') continue;
    const d=Math.hypot(x-p[0],y-p[1]);
    if(d<=(p[4]||66)&&d<best){nearest=p;best=d;}
  }
  return nearest;
}
function chapterAction() {
  const p=nearestPoint(), f=chapter.flags;
  if(!p){journal();return;}
  const id=p[2];
  releaseMovement();
  if(id==='toClearing'&&!f.radio) return showNote('Uma voz distante','O rádio da caminhonete ainda está ligado. Vá até ele e aperte A.');
  if(id==='toCabin'&&!f.guard) return fightIntro('guard');
  if(id==='toFarm'&&!f.letter) return showNote('Portão fechado','O guarda levou a chave para casa. Volte pela ponte à clareira e examine a mesa.');
  if(id==='toGraves'&&!f.bells) return showNote('O portão dos mortos','Uma fechadura em forma de sino. A chave fica na capela.');
  if(id==='toBank'&&!f.angel) return showNote('Falta a manivela','Há uma marca de ferro na fechadura. Procure junto ao anjo do lado esquerdo.');
  if(passages[id]) {
    sound('open',0,.5);
    travelTo(...passages[id]);
    return;
  }
  if(writings[id]) {
    let reward='';
    if(!f[id]) {
      if(id==='letter') reward='Chave do portão leste adquirida.';
      if(id==='painter'){kit.stock[6]++;reward='Mira de precisão +1';}
      if(id==='baker'){kit.stock[7]+=2;reward='Moedas +2';}
      if(id==='recipe'){kit.stock[1]++;reward='Erva vermelha +1';}
      if(id==='farmNote'){kit.stock[3]++;reward='Estimulante +1';}
      if(id==='graveNote'){kit.stock[5]++;reward='Cartucho +1';}
      mark(id);sound('pickup');
    }
    return showNote(...writings[id],reward);
  }
  if(id==='trade') return trade();
  if(id==='south') return showNote('Ponte destruída','O rio levou a estrada do sul. Entre as pedras ainda se ouve uma roda girar.');
  if(id==='bells') {
    if(!f.well) return showNote('Um sino mudo','Falta o badalo de bronze. A carta do guarda menciona o poço da praça.');
    if(f.bells) return showNote('O altar vazio','A chave já está com você. Siga pela trilha ao norte da praça.');
    return bellPuzzle([]);
  }
  if(id==='lever') {
    if(!f.ledger) return showNote('Engrenagens','O freio tem uma trava. Consulte o livro à direita da roda.');
    if(!f.warden) return fightIntro('warden');
    return brakePuzzle();
  }
  if(id==='well'&&!f.rope) return showNote('Um brilho na água','Há metal no fundo do poço. Preciso de uma corda longa. Talvez na fazenda.');
  if(id==='rope'&&!f.farm) return fightIntro('farm');
  if(id==='angel'&&!f.graves) return fightIntro('graves');
  if(f[id]) return showNote(p[3],'Você já recolheu tudo aqui.');
  const finds={
    trailHerb:['Uma erva cresceu na margem úmida da trilha.',0,1],
    trailAmmo:['Uma caixa de balas junto à cerca da ponte.',4,1],
    trailShell:['Um cartucho intacto entre as pedras da praça.',5,1],
    trailCoin:['Duas moedas esquecidas junto às caixas da botica.',7,2],
    trailRed:['Uma erva vermelha no caminho do cemitério.',1,1],
    herbBox:['Entre as tábuas, uma erva ainda fresca.',0,1],
    shellBox:['Dois cartuchos secos, protegidos por um pano encerado.',5,2],
    roadsup:['Na caixa do fiscal, há balas embrulhadas em jornal.',4,1],
    stump:['A mira estava presa junto ao machado. Sob o cabo havia duas moedas.',6,1],

    chest:['Na tampa do baú, uma marca de sino.',5,1],
    barn:['Uma mochila está escondida sob a palha.',0,1],
    farmsup:['Uma caixa de munição escapou da chuva.',4,2],
    millbag:['Um estojo de primeiros socorros e um recado. “Guarde para o Vigia.”',2,1],
    rope:['A corda ainda está firme. Agora posso alcançar o fundo do poço da vila.'],
    well:['O balde traz uma peça pesada de bronze. Há uma inscrição no metal.\n\n'+bellClue],
    angel:['Uma manivela de ferro repousa aos pés da estátua. Ela cabe na fechadura do portão ao norte.']
  };
  const [body,slot,qty]=finds[id];
  if(qty) kit.stock[slot]+=qty;
  if(id==='stump')kit.stock[7]+=2;
  mark(id); sound('pickup');
  showNote(p[3],body,qty?supplies[slot][0]+' +'+qty+(id==='stump'?'   •   Moedas +2':''):({rope:'Corda adquirida',well:'Badalo de bronze adquirido',angel:'Manivela adquirida'})[id]);
}
const fightNotes={
  guard:['O cerco','Três grupos vigiam a casa. A dispara, B troca o alvo e o analógico muda a região. Quando a barra enche, o tempo desacelera.\n\nA calibre 12 interrompe ataques. Se alguém agarrar você, aperte A na faixa verde.'],
  farm:['A emboscada','Duas levas, seis inimigos. Dois garfos bloqueiam os lados e um homem avança pelo meio. Derrube um deles com um tiro no pé para ganhar tempo.'],
  graves:['Os coveiros','Três levas, nove inimigos. Recarregue pelo inventário. Atrás deles, a voz da mulher chama pelo rádio.\n\nUse a mira de precisão para garantir um tiro na testa.'],
  warden:['O Vigia do Sino','A armadura resiste à calibre 12. Quando o martelo subir, atire em um braço ou use a 12 para interromper o golpe. A fenda do elmo é o ponto fraco.\n\nAbaixo da metade da vida ele ataca mais rápido.']
};
function fightIntro(id) {
  if(chapter.flags[id]||storyFight) return;
  openPage({title:fightNotes[id][0],body:fightNotes[id][1],tag:'CONFRONTO',actions:[
    ['Preparar itens',()=>{closePage();bagButton.onclick();}],
    ['Enfrentar',()=>beginFight(id)]
  ]});
}
function beginFight(id) {
  closePage(); releaseMovement();
  // Guarantee a viable retry after spending everything in an earlier battle.
  const reserve={guard:24,farm:26,graves:36,warden:20}[id];
  if(!sortie&&kit.ammo+kit.stock[4]*6<reserve) kit.ammo=reserve-kit.stock[4]*6;
  saveChapter();
  storyFight=id;
  bagButton.hidden=true;
  encounterAt=performance.now();
  sound('grab',0,.45);
}
function finishFight() {
  const id=storyFight, s=battleState;
  if(sortie)return resultRoute(s);
  if(practice) {
    const result=s.end;
    resetEncounter();storyFight='';
    return openPage({tag:'TREINO',title:result,body:'O inventário e o progresso da campanha foram preservados.',
      actions:[['Voltar',leavePractice],['Combates',practiceMenu],['Repetir',()=>startPractice(id)]]});
  }
  if(s.end==='DERROTA') {
    storyFight='';
    return openPage({tag:'DERROTA',title:'O sino voltou a tocar',body:'Seu progresso está guardado antes do confronto.',actions:[
      ['Menu inicial',showTitle],['Tentar de novo',()=>{launchChapter(backup);beginFight(id);}]
    ]});
  }
  const held=copyKit(s);
  resetEncounter();
  kit=held;storyFight='';
  chapter.kills+=(chapterGroups[id]||waves).flat().length;
  kit.stock[7]+=2;
  mark(id);
  sound('chime');
  showNote(fightNotes[id][0],{
    guard:'O último deles cai. A porta da casa está destrancada. Procure a carta na mesa.',
    farm:'A passagem até o galpão está livre. Recolha a corda e volte ao poço da vila.',
    graves:'O caminho está livre. Examine o anjo à esquerda antes de abrir o portão.',
    warden:'O martelo cai. A roda continua girando. Falta acionar o freio na hora certa.'
  }[id],'Vitória   •   Moedas +2');
}
function storyTick(now) {
  if(!chapter) return;
  const f=chapter.flags;
  if(chapter.map==='clearing' && !f.guard && Math.hypot(x-encounter.x,y-encounter.y)<encounter.r) {
    // Leave the interaction zone before displaying a prompt, to allow preparation.
    x=1365;y=478;fightIntro('guard');
  } else if(chapter.map==='farm'&&!f.farm&&y<289) {
    y=302;x=345;fightIntro('farm');
  } else if(chapter.map==='graves'&&!f.graves&&y<330) {
    y=348;x=405;fightIntro('graves');
  }
  if(now-fadeAt<380){
    g.fillStyle='rgba(5,8,10,'+Math.max(0,1-(now-fadeAt)/380)+')';g.fillRect(0,0,800,450);
  }
}

// Keep the campaign kit out of the battle state, including during retries.
function practiceMenu(){
  if(!practice)practice={kit,fromEnd:!!page?.end};
  openPage({tag:'TREINO',title:'Repetir combate',
    body:'Escolha um confronto. Cada tentativa começa com vida e suprimentos de treino. As recompensas ficam nesta partida.',
    actions:[['Voltar',leavePractice],...['guard','farm','graves','warden'].map((id,i)=>
      [['Casa','Fazenda','Cemitério','Moinho'][i],()=>startPractice(id)])]});
}
function startPractice(id){
  resetEncounter();
  beginFight(id);
}
function leavePractice(){
  const saved=practice;
  resetEncounter();storyFight='';kit=saved.kit;practice=null;
  if(saved.fromEnd)ending();else closePage();
}
