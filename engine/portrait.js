function tall(on){
  actionButton.setAttribute?.('aria-label',on?'Segure para mirar e solte para disparar':'A');
  if(on)gamePanel.dataset.tall='1';else delete gamePanel.dataset.tall;
  c.width=on?450:800;c.height=on?800:450;
}
function steer(key){
  const s=battleState;
  if(!sortie||!s||page||s.end||s.gate||s.grab||s.flight||s.bagOpen||s.focus||s.recoil)return;
  const z=s.enemies[s.target];
  // Follow the anatomical grid. A second outward press crosses to another enemy.
  const direction={up:0,right:2,down:4,left:6}[key];
  if(direction===undefined)return;
  const dest=aimNeighbors[selectedRegion][direction];
  if(dest===selectedRegion&&(key==='left'||key==='right')){
    const live=s.enemies.filter(o=>o.hp>0).sort((a,b)=>portraitPos(a).x-portraitPos(b).x);
    if(live.length<2)return;
    s.target=live[(live.indexOf(z)+(key==='left'?-1:1)+live.length)%live.length].id;
    selectedRegion=3;
  }else{
    selectedRegion=z.ranged&&dest>=4?3:dest;
  }
  sound('select',0,.3);
}
for(const key of ['up','left','right','down']){
  document.querySelector('#'+key).onpointerdown=e=>{e.preventDefault();steer(key)};
}
function center(t,y,size=17,color=paleInk,width=408){ink(t,225,y,size,color,'center',width)}
function paper(img,y=0,h=800,focus=.5,zoom=1){
  shade(0,y,450,h,'#101719');
  if(!img?.naturalWidth)return;
  const k=Math.min(img.naturalWidth/450,img.naturalHeight/h)/zoom;
  g.drawImage(img,(img.naturalWidth-450*k)*focus,(img.naturalHeight-h*k)/2,450*k,h*k,0,y,450,h);
}
function arena(){return sortie.stage===3?chapterArt.forge:routeArt[sortie.stage]}
function tileButton(p,label,x,y,w,h,fn,lit=false){
  shade(x,y,w,h,lit?'#e7bd78':'#111f24f5');lineBox(x,y,w,h,lit?'#ffe0a6':'#866f51');
  ink(label,x+w/2,y+h/2+6,17,lit?'#18150f':paleInk,'center',w-12);
  p.boxes.push([x,y,w,fn,h]);
}
function verticalMenu(p,now){
  g.save();p.boxes=[];
  if(p.market||p.bag){drawCatalog(p);g.restore();return}
  paper(p.titleScreen?chapterArt.title:sortie?arena():routeArt[0]);
  shade(0,0,450,800,'#060c11a6');
  if(p.score){
    shade(16,58,418,620,'#081317f0');lineBox(16,58,418,620);
    center(stages[sortie.stage][1].toUpperCase()+'    /    LEVA '+p.s.wave,101,16,goldInk);
    center(p.rank,201,94,goldInk);
    center(Math.round(p.points*ease((now-p.start)/800))+'  PONTOS',244,25);
    p.rows.forEach(([name,n],i)=>{
      const y=291+32*i;
      ink(name,42,y,16,n?paleInk:'#899493');ink(''+n,408,y,17,n<0?'#ff9985':goldInk,'right');
    });
    shade(40,544,370,1,'#98794b');center('+'+p.coins+' moedas',588,25,goldInk);
    center('Saldo '+p.s.stock[7]+'    •    Total '+sortie.score+' pts',636);
  }else if(p.titleScreen){
    center('V A L E   D O   C E D R O',123,14,goldInk);
    ink(p.title,225,202,49,paleInk,'center',420,true);
    center('V0.0.138',766,14,goldInk);
  }else if(p.route){
    center('T I R O   T Á T I C O',73,15,goldInk);
    ink(p.title,225,126,39,paleInk,'center',420,true);
    stages.forEach((v,i)=>{
      const x=15+i*106,img=i===3?chapterArt.forge:routeArt[i];
      if(img.naturalWidth)g.drawImage(img,260,0,280,450,x,165,100,160);
      lineBox(x,165,100,160);shade(x,270,100,55);
      ink(v[1],x+50,291,15,paleInk,'center');ink(i===3?'Chefe':[3,4,5][i]+' levas',x+50,313,14,goldInk,'center');
    });
    shade(15,347,420,170);
    ['↑ Cabeça  •  ← → Braços  •  Repita para trocar alvo','Segure a bala e solte no centro azul.','Contra projéteis, segure e solte a mira.','O mercador espera entre cenários.'].forEach((v,i)=>center(v,379+i*32,16));
    center(p.reward,501,14,goldInk);
  }else{
    shade(16,105,418,394);
    center(p.tag,149,14,goldInk);
    ink(p.title,225,205,29,paleInk,'center',390,true);
    let y=254;
    for(const line of p.body.split('\n')){center(line,y,17,paleInk,370);y+=36}
  }
  p.actions.forEach(([name,fn],i)=>tileButton(p,name,43,(p.score?758:737)-(p.actions.length-i)*64,364,54,fn,i===p.actions.length-1));
  g.restore();
}
function drawCatalog(p){
  const s=p.s,b=p.bag,i=p.selected,up=!b&&i>=7;
  if(b)paper(arena(),0,220);
  else if(routeArt[3].naturalWidth)g.drawImage(routeArt[3],0,0,660,267,0,0,450,182);
  shade(0,0,450,220,b?'#071215a6':'#080f1226');
  shade(0,185,450,615,'#0b1419');
  shade(0,0,450,53);
  ink(b?'INVENTÁRIO':'O MERCADOR',18,34,19,goldInk);
  ink(s.stock[7]+' moedas',430,34,17,goldInk,'right');
  shade(0,141,450,44);center('PV '+s.hp+'/'+maxLife()+'    •    Pistola '+s.ammo+'    •    12  '+s.shotgunAmmo,169,16);
  if(!b){
    for(const [label,x,n] of [['Suprimentos',15,0],['Melhorias',230,7]])
      tileButton(p,label,x,199,205,49,()=>{p.selected=n;p.feedback=''},up===(n===7));
  }else center('Selecione um item',231);
  const indices=b?[0,1,2,3,4,5,6,7]:up?[7,8,9]:[0,1,2,3,4,5,6];
  indices.forEach((n,j)=>{
    const x=15+j%3*142,y=263+Math.floor(j/3)*104;
    shade(x,y,134,98,n===i?'#51402b':'#1c282c');lineBox(x,y,134,98,n===i?'#ffd889':'#625540');
    if(up){
      const slot=n-2;
      if(shopArt.naturalWidth)g.drawImage(shopArt,slot%3*160,Math.floor(slot/3)*160,160,160,x+42,y+2,50,50);
    }else drawItem(b?n:goods[n][2],x+67,y+28,53);
    ink(b?supplies[n][0]:goods[n][0],x+67,y+69,14,paleInk,'center',127);
    ink(b?'× '+s.stock[n]:(up?'Nv. '+gear(n-7)+'  •  ':'')+(up&&gear(n-7)===3?'Máx.':price(n)+' m'),x+67,y+89,14,goldInk,'center');
    p.boxes.push([x,y,134,()=>{p.selected=n;p.feedback=''},98]);
  });
  if(up){
    center('Equipamento permanente nesta jornada',430,16,goldInk);
    center('Cada melhoria tem três níveis.',463);
  }
  const slot=b?i:goods[i][2];
  center(up?slot:slot===7?'Use no mercador entre cenários.':supplies[slot][1],608,17);
  center(p.feedback||(up?'Nível '+gear(i-7)+' / 3':'Estoque  × '+s.stock[slot]),648,17,goldInk);
  tileButton(p,b?'Voltar':'Seguir',15,697,202,64,()=>b?closePage():leaveMarket(s));
  tileButton(p,b?(i===1?'Combinar':'Usar'):'Comprar',230,697,205,64,()=>{
    if(!b)return buy(p);
    const before=s.stock[i];p.feedback=useSupply(s,i);sound(before===s.stock[i]?'empty':'use');
  },true);
}
function portraitPos(z){
  if(z.ranged)return {x:z.lane<0?58:392,y:171,s:.76};
  const q=Math.min(1,Math.max(0,1-visibleDistance(z)/4)),k=z.boss?1.35:1;
  const s=(.82+.86*q)*k;
  return {x:225+z.lane*(82+42*q),y:361+159*q-141*s,s};
}
function hud(s){
  shade(0,0,450,92,'#0a1115f5');
  ink(stages[sortie.stage][1]+'   /   '+s.wave+' de '+waveCount(s),15,33,17,goldInk);
  lifeBar(11,48,130,s.hp/maxLife(),true);
  ink(s.hp+' PV',15,81,15);
  ink(weaponLabel(s)+'   '+ammo(s),166,71,16);
  ink(s.stock[7]+' moedas',434,71,16,goldInk,'right');
  shade(0,90,450,2,'#bd955f');
  gamePanel.style.setProperty?.('--load',s.charge*100+'%');
  for(const [key,v] of [['shell',s.weapon==='shotgun'],['empty',!ammo(s)]])
    if(v)gamePanel.dataset[key]='1';else delete gamePanel.dataset[key];
}
function reticle(x,y){
  g.strokeStyle='#ffdd83';g.lineWidth=2;g.beginPath();g.arc(x,y,12,0,Math.PI*2);g.stroke();
  for(const d of [-1,1]){shade(x+14*d-1,y-1,3,3,'#ffdd83');shade(x-1,y+14*d-1,3,3,'#ffdd83')}
}
function rail(bands,pos,text){
  shade(0,524,450,78,'#061019f5');center(text,548,16,'#cdeaff');
  for(const [width,color] of bands.slice().reverse())shade(225-205*width,560,410*width,23,color);
  shade(19+410*pos,555,2,33,'white');
}
function behind(s,recoil){
  if(shoulder.naturalWidth)g.drawImage(shoulder,recoil?384:0,s.weapon==='shotgun'?384:0,384,380,-9,329,252,248);
}
function drawFoe(z,a,s){
  g.save();contactShadow(a,z);
  if(z.hit>0&&'filter'in g)g.filter='brightness(1.5)';
  if(z.boss)drawWarden(z,a);
  else if(z.death)drawDeath(z,a);
  else drawEnemy(z,a,(z.startDistance-z.d)/4,z.d>enemyClasses[z.kind].attackReach&&z.stun<=0&&!s.end);
  g.restore();
  if(z.hp>0)lifeBar(a.x-34,a.y-16,68,z.hp/z.maxHp);
}
function verticalBattle(s){
  const f=s.focus,r=s.recoil,z=s.enemies[r?.id??s.target];
  if(!r&&z.ranged&&selectedRegion>3)selectedRegion=3;
  const [name,x,y]=r?.mark??enemyPoints(z)[selectedRegion];
  const art=arena();
  if(f||r||!art.naturalWidth)paper(art,92,517,.5,1.32);
  else{
    // Anchor the far road at the barricades and extend the ground into the foreground.
    const horizon=[248,232,247,261][sortie.stage];
    g.drawImage(art,73,0,654,horizon,0,92,450,183);
    g.drawImage(art,73,horizon,654,450-horizon,0,275,450,334);
  }
  shade(0,609,450,191,'#0c1418');
  if(f||r){
    shade(0,92,450,517,'#081d3499');
    const a={x:278,y:149,s:2.33};
    const origin=portraitPos(z);
    for(const other of s.enemies){
      if(other===z||!other.hp)continue;
      const pos=portraitPos(other);
      const dx=pos.x-origin.x;
      g.save();g.globalAlpha=.43;
      if('filter' in g)g.filter='blur(1.2px)';
      drawFoe(other,{x:278+dx*2.15,y:170+(pos.y-origin.y)*.55,s:pos.s*1.38},s);
      g.restore();
    }
    drawFoe(z,a,s);
    behind(s,r);
    if(f){
      reticle(a.x+(x-48)*a.s,a.y+y*a.s);
      rail(precisionZones(s,z).bands.map(b=>[b.width,b.color]),f.pass%2?1-f.pos:f.pos,name+'   •   Fôlego '+(4-f.pass)+'/4');
      center('Solte para disparar',680,19,'#94def6',230);
    }
  }else{
    for(const o of [...s.enemies].sort((a,b)=>Number(b.ranged||0)-Number(a.ranged||0)||visibleDistance(b)-visibleDistance(a))){
      if(o.hp>0||o.death?.t<deathDuration)drawFoe(o,portraitPos(o),s);
    }
    const a=portraitPos(z),tx=a.x+(x-48)*a.s,ty=a.y+y*a.s;
    g.save();g.translate(225,592);g.scale(.68,.68);g.translate(-400,-450);
    if(ty>395&&Math.abs(tx-225)<85)g.globalAlpha=.38;
    if(!drawPlayerHurt(s)&&!drawShotgun(s,z)&&pistolSheet.naturalWidth){
      const pose=pistolPose(z,{y:ty-84});
      g.drawImage(pistolSheet,pose.col*192,pose.row*187,192,187,265,188,270,262);
    }
    g.restore();
    if(s.hurt)shade(0,92,450,517,'#9b12122b');
    if(!s.end&&!s.gate&&!s.flight)reticle(tx,ty);
    shade(0,553,450,56,'#071014ee');
    center(s.end|| (s.gate?'Chegando reforços…':covered(z)?'Protegido • Aguarde a exposição':name+'   •   '+Math.round(100*precisionZones(s,z).hit)+'%'),575,16,goldInk);
    center(s.charge<1||!ammo(s)||s.hurt?s.log:z.boss?'Mire na fenda do elmo':'Segure a bala e solte no centro azul',597,14);
    shade(0,607,450*s.charge,2,'#c9a76a');
  }
  hud(s);
}
function verticalFlight(s,f,z,focused,p,size){
  verticalBattle(s);
  const a=portraitPos(z),x=focused?245+30*p:a.x+(225-a.x)*p,y=focused?218+76*p:a.y+38+260*p-75*Math.sin(Math.PI*p);
  if(focused){
    paper(arena(),92,517,.5,1.4);shade(0,92,450,517,'#06192999');behind(s,f.done);
    rail(defenseBands(z.type),f.hold,'Solte a mira no centro');
  }
  if(!f.done||focused){
    g.save();g.translate(x,y);g.rotate(f.time*(z.type?14:6));tile137(10+z.type,-size/2,-size/2,size);g.restore();
    if(focused)reticle(x,y);
  }else if(!z.type){
    const b=f.blast?portraitPos(f.blast):{x:225,y:285};
    tile137(12+Math.min(3,Math.floor(f.after*6)),b.x-98,b.y-48,196);
  }
  center(f.done?f.label:z.type?'FOICE':'DINAMITE',675,18,goldInk,235);
  if(!f.done){center(focused?'Solte no centro':'Segure a mira',710,17,paleInk,240);
    if(!focused)shade(110,730,230*(1-f.time/.85),4,goldInk)}
}
function verticalGrab(s){
  const q=s.grab,scene=q.result||'hold';
  gamePanel.dataset.scene=q.result?'result':q.time<0?'approach':'hold';
  if(q.time<0){
    verticalBattle(s);const size=180+210*ease(1+q.time/grabTiming.intro);
    if(grabStrip.naturalWidth)g.drawImage(grabStrip,Math.floor(3*(1+q.time/grabTiming.intro))*288,0,288,288,225-size/2,531-size,size);
    return;
  }
  shade(0,0,450,800);paper(grabArt[scene],95,480,.46);hud(s);
  if(!q.result&&grabArt.meter.naturalWidth){
    g.drawImage(grabArt.meter,377,131,60,410);
    shade(369,129+410*grabCursor(q)/2176,76,5,'white');
  }
  center(({hold:'Toque em Escapar no verde',miss:'Golpe recebido',push:'Escapou!',kick:'Contra-ataque perfeito!'})[scene],605,17,goldInk);
}
function verticalMarch(stage,p,step){
  paper(arena(),0,800,.5,1+.14*p);
  const h=330-214*p;
  if(northSheet.naturalWidth)g.drawImage(northSheet,step*96,0,96,144,225-h/3,785-315*p-h,h*2/3,h);
  shade(0,0,450,104);
  center(stages[stage][1]+'   •   Área livre',43,25,goldInk);
  center(stage===3?'O último sino silenciou':'A caminho do mercador',78);
}
