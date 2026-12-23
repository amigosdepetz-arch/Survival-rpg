const goldInk='#edc584', paleInk='#f3edde';
function ink(t,x,y,size=16,col=paleInk,align='left',max=720,serif=false) {
  g.fillStyle=col;g.textAlign=align;
  g.font=(serif?'bold '+size+'px Georgia,serif':'bold '+size+'px sans-serif');
  g.fillText(t,x,y,max);
}
function shade(x,y,w,h,color='#081212ee') {
  g.fillStyle=color;g.fillRect(x,y,w,h);
}
function lineBox(x,y,w,h,color='#b39763') {
  g.lineWidth=1;g.strokeStyle=color;g.strokeRect(x+.5,y+.5,w-1,h-1);
}
function openPage(next) {
  releaseMovement();page=next;gamePanel.dataset.scene='story';
  drawPage(performance.now());
}
function closePage() {
  page=null;delete gamePanel.dataset.scene;releaseMovement();
  if(battleState) battleState.last=0;
}
function showNote(title,body,reward='',back=closePage) {
  openPage({title,body,reward,tag:'VALE DO CEDRO    /    '+chapterMaps[chapter.map].name.toUpperCase(),actions:[['Continuar',back]]});
}
function showTitle() {
  tall(true);
  const data=backup||readSave();
  const start=()=>launchChapter();
  const actions=[];
  if(data) actions.push([data.story.flags.finished?'Ver desfecho':'Continuar',()=>launchChapter(data)]);
  actions.push(['Nova partida',data?()=>openPage({title:'Voltar ao começo?',tag:'NOVA PARTIDA',body:'O progresso salvo neste aparelho será substituído.',actions:[['Cancelar',showTitle],['Começar',start]]}):start]);
  actions.push(['Tiro tático',routeMenu]);
  openPage({title:'O Último Sino',titleScreen:true,actions,detail:data?chapterMaps[data.story.map].name:''});
}
function ending() {
  const n=Object.keys(writings).filter(id=>chapter.flags[id]).length+Number(!!chapter.flags.well);
  openPage({tag:'CAPÍTULO  I    /    CONCLUÍDO',title:'Silêncio no Cedro',end:true,
    body:'A roda para. Pela primeira vez em trinta anos, a água corre livre. No rádio, Inês sussurra “obrigada”. Depois, uma segunda voz chama do outro lado da serra.',
    reward:chapter.kills+' derrotados     •     '+n+' de '+(Object.keys(writings).length+1)+' registros     •     '+Math.floor(chapter.seconds/60)+' min',
    actions:[['Reler registros',()=>archive(0,ending)],['Combates',practiceMenu],['Menu inicial',showTitle]]});
}
function journal() {
  const [,where,,task]=nextTask(),point=goalPoint();
  const items=['letter','rope','well','bells','angel'].map((key,i)=>chapter.flags[key]?['Chave leste','Corda','Badalo','Chave da capela','Manivela'][i]:'').filter(Boolean);
  openPage({tag:'DIÁRIO    /    '+chapterMaps[chapter.map].name.toUpperCase(),title:task,
    body:'Destino   ·   '+chapterMaps[where].name+'\nPróxima parada   ·   '+point[3]+'\n\n'+(items.join('   ·   ')||'Procure as marcas douradas. A examina e B abre o diário.'),
    reward:persistent?'Salvamento automático neste aparelho':'Memória temporária • mantenha a página aberta',
    actions:[['Registros',()=>archive(0,journal)],['Mapa',mapPage],['Voltar',closePage]]});
}
function mapPage() {
  const def=chapterMaps[chapter.map];
  openPage({map:true,title:def.name,actions:[['Diário',journal],['Voltar',closePage]]});
}
function archive(i,back) {
  const list=Object.keys(writings).filter(id=>chapter.flags[id]).map(id=>writings[id]);
  // The inscription belongs to the clapper, including in earlier saves.
  if(chapter.flags.well)list.unshift(['Inscrição do badalo',bellClue]);
  if(!list.length)return showNote('Registros','Nenhuma pista encontrada ainda.','',back);
  const [title,body]=list[i];
  openPage({tag:'REGISTRO    '+(i+1)+'  /  '+list.length,title,body,
    actions:[['Anterior',()=>archive((i+list.length-1)%list.length,back)],['Próximo',()=>archive((i+1)%list.length,back)],['Voltar',back]]});
}
function trade(feedback='') {
  const offer=(i,cost)=>()=>{
    if(kit.stock[7]<cost)return trade('Faltam moedas.');
    kit.stock[7]-=cost;kit.stock[i]++;saveChapter();sound('pickup');trade(supplies[i][0]+' +1');
  };
  openPage({tag:'BOTICA    /    TROCAS',title:'A caixa de Dona Célia',
    body:'Há preços gravados na tampa. Deixe as moedas e retire um pacote.\n\nSaldo    ·    '+kit.stock[7]+' moedas',reward:feedback,
    actions:[['6 balas · 1',offer(4,1)],['Erva · 2',offer(0,2)],['Mira · 3',offer(6,3)],['Voltar',closePage]]});
}
function bellPuzzle(seq,feedback='') {
  const names=['Grave','Médio','Agudo'];
  function ring(i) {
    sound(['lowBell','midBell','highBell'][i]);
    const a=[...seq,i];
    if(a.length<4) return bellPuzzle(a);
    if(a.join('')!=='1021') return bellPuzzle([],'Tente de novo. O sino do meio abre e encerra a sequência.');
    mark('bells');sound('latch',.42);
    showNote('A quarta nota','Uma pequena chave desliza para fora do altar. A porta do cemitério, ao norte da praça, tem a mesma marca.','Chave do cemitério adquirida');
  }
  openPage({tag:'CAPELA    /    O BADALO',title:'Quatro toques',
    body:bellClue+'\n\n'+[0,1,2,3].map(i=>names[seq[i]]||' — ').join('       '),
    reward:feedback||'O do meio abre e encerra. Entre eles, do mais grave ao mais agudo.',actions:[...names.map((n,i)=>[n,()=>ring(i)]),['Voltar',closePage]]});
}
function brakePuzzle() {
  openPage({tag:'MOINHO    /    O FREIO',title:'A última volta',brake:performance.now(),beat:0,
    body:'Puxe o freio no quarto toque, quando o último indicador acender. Se errar, espere uma nova sequência.',
    actions:[['Voltar',closePage],['Puxar freio',()=>{
      if(page.beat!==4){page.reward='Espere o quarto toque.';return;}
      sound('latch');mark('finished');ending();
    }]]});
}
function pauseChapter() {
  if(!chapter||page||kit.bagOpen||battleState?.bagOpen||battleState?.grab||battleState?.gate) return;
  if(practice)return openPage({tag:'TREINO',title:'Combate pausado',body:'O treino não altera a campanha.',
    actions:[['Sair do treino',leavePractice],['Recomeçar',()=>startPractice(storyFight)],['Retomar',closePage]]});
  saveChapter();
  openPage({tag:'PAUSA    /    CAPÍTULO I',title:'O Último Sino',
    body:storyFight?'O último salvamento foi feito antes do combate.':'Seu progresso inclui os itens, os registros e o lugar em que você parou.',
    reward:persistent?'Progresso salvo':'Armazenamento indisponível • progresso apenas nesta sessão',
    actions:[['Menu inicial',showTitle],...storyFight?[]:[
      ['Combates',practiceMenu],[debug?'Ocultar limites':'Ver limites',()=>{debug=debug?0:1;closePage();}]
    ],['Retomar',closePage]]});
}
function drawPage(now) {
  const p=page;
  if(!p)return;
  if(gamePanel.dataset.tall)return verticalMenu(p,now);
  g.save();g.globalAlpha=1;g.textBaseline='alphabetic';
  shade(0,0,800,450,'#080f13');
  if(p.map) {
    if(bg.naturalWidth)g.drawImage(bg,0,0,800,450);
    shade(0,0,800,450,'#05101242');
    const k=chapterMaps[chapter.map].floor?1:800/1672;
    const goal=goalPoint();
    const path=guidePath(goal);
    g.fillStyle='#ffdf92';
    for (const [a,b] of path) {
      g.beginPath();g.arc(a*k,b*k,1.7,0,Math.PI*2);g.fill();
    }
    for(const pt of chapterMaps[chapter.map].points) {
      const sx=pt[0]*k,sy=pt[1]*k;
      g.fillStyle=pt===goal?'#ffcd60':'#fff4d6';
      g.beginPath();g.arc(sx,sy,pt===goal?8:4,0,Math.PI*2);g.fill();
    }
    g.strokeStyle='#7cf7ee';g.lineWidth=3;g.beginPath();g.arc(x*k,y*k,10,0,Math.PI*2);g.stroke();
    shade(0,0,800,44);ink(p.title,20,30,21,goldInk);
    ink('Azul · Você     /     Ouro · '+goal[3],778,29,15,paleInk,'right',510);
  } else if(p.titleScreen) {
    if(chapterArt.title.naturalWidth)g.drawImage(chapterArt.title,0,0,800,450);
    for(let n=0;n<80;n++)shade(n*10,0,10,450,'rgba(4,11,15,'+(.82*(1-n/80))+')');
    ink('S U R V I V A L    /    C A P Í T U L O   I',55,90,13,goldInk);
    ink('O Último Sino',50,169,58,paleInk,'left',580,true);
    shade(55,196,68,2,'#cca564');ink('VALE DO CEDRO',55,228,15,goldInk);
    if(p.detail)ink('Última parada   ·   '+p.detail,56,295,15);
    ink('V0.0.139',748,421,12,'#c3baa6','right');

  } else {
    const art=p.end?chapterArt.title:bg;
    if(art.naturalWidth)g.drawImage(art,0,0,800,450);
    shade(0,0,800,450,'#04090bb3');shade(58,38,684,371,'#091417f5');lineBox(62,42,676,363,'#8d744b');
    ink(p.tag,91,83,14,goldInk);shade(91,96,618,1,'#5d533e');
    ink(p.title,90,141,32,paleInk,'left',611,true);
    let v=177;
    for(const para of p.body.split('\n')){
      let line='';
      for(const word of para.split(' ')){
        g.font='bold 17px sans-serif';
        if(line && g.measureText(line+' '+word).width>604){
          ink(line,91,v,17,'#d5d9ce');v+=24;line='';
        }
        line+=(line?' ':'')+word;
      }
      ink(line,91,v,17,'#d5d9ce');v+=24;
    }
    if(p.brake!==undefined) {
      const beat=Math.floor((now-p.brake)/850)%6+1;
      if(beat!==p.beat){p.beat=beat;if(beat<=4)sound(beat===4?'highBell':'lowBell');}
      for(let i=1;i<=4;i++)shade(146+i*85,241,70,16,beat===i?(i===4?'#93d9a5':goldInk):'#465051');
    }
    if(p.reward)ink(p.reward,91,309,15,goldInk,'left',610);
  }
  const start=p.titleScreen?54:p.map?253:90;
  const total=p.titleScreen?530:p.map?294:620;
  const width=(total+10)/p.actions.length-10, y0=p.map?390:p.titleScreen?318:332;
  p.boxes=p.actions.map(([title,fn],i)=>{
    const left=start+i*(width+10),active=p.titleScreen?i===p.actions.length-1:i===p.actions.length-1;
    shade(left,y0,width,48,active?'#d9b77b':'#101e22f7');lineBox(left,y0,width,48);
    ink(title,left+width/2,y0+30,17,active?'#19160e':paleInk,'center',width-12);
    return [left,y0,width,fn];
  });
  g.restore();
}
const inventoryTap=c.onclick;
c.onclick=e=>{
  if(!page) {
    inventoryTap(e);
    if(chapter && encounterAt===null && !kit.bagOpen)saveChapter();
    return;
  }
  const r=c.getBoundingClientRect(),a=(e.clientX-r.left)*c.width/r.width,b=(e.clientY-r.top)*c.height/r.height;
  const hit=page.boxes.find(([l,t,w,fn,h=48])=>a>=l&&a<l+w&&b>=t&&b<t+h);
  if(hit){sound('select',0,.4);hit[3]();}
};
// Deferred last scripts execute before the first playable frame.
if (typeof window.addEventListener==='function') showTitle();
window.addEventListener?.('pagehide',saveChapter);

const lootIcons={trailHerb:0,trailAmmo:4,trailShell:5,trailCoin:7,trailRed:1,
  herbBox:0,shellBox:5,roadsup:4,stump:6,chest:5,barn:0,farmsup:4,millbag:2,
  painter:6,baker:7,recipe:1,farmNote:3,graveNote:5};
function drawRoute(cx,cy,now) {
  const target=goalPoint(),near=nearestPoint();
  const path=guidePath(target);
  g.save();
  for(const p of chapterMaps[chapter.map].points) {
    const a=(p[0]-cx)*worldZoom,b=(p[1]-cy)*worldZoom;
    const active=target===p;
    const id=p[2],slot=lootIcons[id];
    if(slot!==undefined && !chapter.flags[id]){
      const box=['herbBox','shellBox','roadsup'].includes(id);
      const left=id==='stump'?a+1:box?a+5:a;
      const top=id==='stump'?b-58:box?b-45:b-23;
      const r=near===p?23:20;
      g.beginPath();g.arc(left,top,r,0,Math.PI*2);
      g.fillStyle='#100e09df';g.fill();
      g.strokeStyle=near===p?'#fff5bf':'#e8b455';g.lineWidth=2;g.stroke();
      drawItem(slot,left,top,r*1.85);
      ink('✦',left+r-3,top-r+8,16+2*Math.sin(now/400),'#ffed9c','center');
      continue;
    }
    if (!active && (chapter.flags[p[2]]||Math.hypot(x-p[0],y-p[1])*worldZoom>260))continue;
    if (active && (a<24 || a>776 || b<62 || b>413)) {
      const step=path[Math.min(9,path.length-1)];
      const ang=step?Math.atan2(step[1]-y,step[0]-x):Math.atan2(b-225,a-400);
      const d=Math.min(255/Math.abs(Math.cos(ang)),143/Math.abs(Math.sin(ang)));
      g.save();g.translate(400+Math.cos(ang)*d,225+Math.sin(ang)*d);g.rotate(ang);
      ink('➤',0,6,22,'#ffda80','center');g.restore();
    } else {
      const top=b-25+Math.sin(now/420)*2;
      g.beginPath();g.arc(a,top,active?10:6,0,Math.PI*2);
      g.fillStyle='#091014dc';g.fill();g.strokeStyle=active?'#ffcf74':'#fff1c7';g.lineWidth=2;g.stroke();
      if(active)ink('!',a,top+5,14,'#ffdf96','center');
    }
  }
  const slot=lootIcons[near?.[2]];
  const hint=slot!==undefined&&!chapter.flags[near[2]]?
    'A  ·  '+(writings[near[2]]?'Examinar':'Pegar')+' '+supplies[slot][0]:near?'A   ·   '+near[3]:'B   ·   Diário e mapa';
  shade(258,399,284,34,'#091013db');lineBox(258,399,284,34,'#85714a');
  ink(hint,400,422,16,near?goldInk:paleInk,'center',268);
  msg.textContent=chapterMaps[chapter.map].name;
  lifeBar(16,49,165,kit.hp/100,true);
  g.restore();
}
function scoreTick(now) {
  if (!chapter || page || kit.bagOpen || battleState?.bagOpen || document.hidden) return;
  if (now<lastScore) return;
  const dark=storyFight || ['graves','mill','bank'].includes(chapter.map);
  const pattern=dark?['bass','lowBell','hush','bass']:['hush','reed','bass','reed'];
  sound(pattern[Math.floor(chapter.seconds/4)%4],0,dark?.37:.28);
  if(!storyFight && ['bank','village','road','clearing'].includes(chapter.map))sound('wind',0,.38);
  lastScore=now+(storyFight?2200:3900);
}

// Recompute only when the player changes objectives, changes area or leaves the route.
// All edges are checked against the same foot collider used by normal movement.
let guidance=null;
function makeRoute(goal) {
  const q=[[x,y,-1]],seen=new Set(),step=inVillage?10:12;
  const moves=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
  for(let i=0;i<q.length;i++){
    const [a,b]=q[i];
    if(Math.hypot(a-goal[0],b-goal[1])<Math.min(42,(goal[4]||66)-6)){
      const path=[];
      for(let j=i;j>=0;j=q[j][2])path.push(q[j]);
      return path.reverse();
    }
    for(const [u,v] of moves) {
      const h=a+u*step,k=b+v*step;
      const key=Math.round(h)*1024+Math.round(k);
      if(seen.has(key)) continue;
      if(!valid(h,k)){seen.add(key);continue;}
      if(!valid(a+u*step/2,b+v*step/2))continue;
      seen.add(key);q.push([h,k,i]);
    }
  }
  return [];
}
function guidePath(goal){
  if(chapterMaps[chapter.map].floor)return [];
  if(guidance?.goal!==goal)guidance={goal,path:makeRoute(goal)};
  const path=guidance.path;
  if(!path.length)return path;
  let best=Infinity,nearest=0;
  for(let i=0;i<path.length;i++){
    const d=Math.hypot(path[i][0]-x,path[i][1]-y);
    if(d<best){nearest=i;best=d;}
  }
  if(best>85)return guidance.path=makeRoute(goal);
  return path.slice(nearest);
}

// The crates sit outside the road polygon. Their fronts face the walkable edge.
function drawCaches(cx,cy) {
  g.save();
  if(chapter.map==='road'){
    for(const [a,b,id] of chapterMaps.road.points){
      const slot={herbBox:0,shellBox:5,roadsup:4}[id];
      if(slot===undefined)continue;
      const open=chapter.flags[id];
      shade(a-25,b-5,52,8,'#110a05ac');
      // Reuse the wood and lighting from the crate next to the guardhouse.
      if(clearingArt.naturalWidth){
        g.save();
        g.translate(a-21,b-44);
        g.scale(.63,.63);
        g.beginPath();
        [[0,11],[41,0],[88,14],[87,38],[61,47],[60,74],[1,59]].forEach(([u,v],i)=>
          i?g.lineTo(u,v):g.moveTo(u,v));
        g.closePath();g.clip();
        g.drawImage(clearingArt,1192,263,90,76,0,0,90,76);
        if(open){
          g.fillStyle='#170f09';
          g.beginPath();g.moveTo(9,13);g.lineTo(41,4);g.lineTo(79,15);g.lineTo(52,25);g.closePath();g.fill();
        }
        g.restore();
      }

    }
  }
  g.restore();
}
