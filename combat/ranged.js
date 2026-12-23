const throwArt=new Image();
throwArt.src='assets/enemies/throw137.webp';
function tile137(i,x,y,w,h=w){
  if(throwArt.naturalWidth)g.drawImage(throwArt,i%4*200+2,Math.floor(i/4)*200+2,196,196,x,y,w,h);
}
function rollWave(s,kinds){
  const wave=s.wave,stage=sortie.stage;
  const pool=['unarmed','fork','axe','brute','hood','reaper'];
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  // Vary one slot within the original threat budget, then shuffle the lanes.
  const mix=kinds.slice(),slot=Math.floor(Math.random()*mix.length);
  const weight=k=>enemyClasses[k].threat;
  mix[slot]=pick(pool.filter(k=>weight(k)<=weight(mix[slot])&&Math.abs(weight(k)-weight(mix[slot]))<=1));
  for(let i=mix.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [mix[i],mix[j]]=[mix[j],mix[i]];
  }
  const side=pick([-1,1]),first=stage===0&&wave<3?wave-1:pick([0,1]);
  const count=stage>0&&wave===waveCount(s)?2:1;
  for(let n=0;n<count;n++){
    const type=(first+n)%2,id=s.enemies.length,hp=type?68:76;
    s.enemies.push({...s.enemies[0],id,hp,maxHp:hp,kind:'axe',ranged:true,type,
      lane:side*(n?-1:1),d:4,delay:n*3.5,charge:0});
    s.threat+=type?4:5;
  }
  return mix;
}
function covered(z){return z.ranged&&z.charge<.68}
function drawThrower(z,a){
  const h=140*a.s,feet=a.y+h;
  const pose=z.hp<=0?3:z.cast>0?2:covered(z)?0:1;
  const rise=pose===0?1-ease((z.charge-.56)/.12):0;
  tile137(z.type*4+pose,a.x-h/2,feet-h+rise*h*.22,h);
  if(pose!==3)tile137(8+z.type,a.x-h*.48,feet-h*.51,h*.96,h*.56);
  if(z.hp>0){
    shade(a.x-31,a.y-3,62,4,'#190e09');
    shade(a.x-31,a.y-3,62*z.charge,4,covered(z)?'#e1ae56':'#ff6042');
  }
}
function windup(s,z,dt){
  z.hit=Math.max(0,z.hit-dt);
  z.cast=Math.max(0,(z.cast||0)-dt);
  if(z.delay>0){z.delay-=dt;return}
  if(z.stun>0){z.stun-=dt;return}
  z.charge=Math.min(1,z.charge+dt/(z.type?5:6.4));
  if(z.charge<1||s.cooldown>0||s.recoil)return;
  dropFocus(s);
  z.charge=0;z.cast=.42;
  s.flight={source:z,time:0,hold:0};
  gamePanel.dataset.scene='flight';
  sound('swing');
}
const reactButton=document.querySelector('#react');
reactButton.onpointerdown=e=>{
  e.preventDefault();
  const f=battleState?.flight;
  if(!f||f.done||f.held)return;
  reactButton.setPointerCapture?.(e.pointerId);
  f.held=true;f.pointer=e.pointerId;sound('inhale');
};
reactButton.onpointerup=e=>{
  const f=battleState?.flight;
  if(f?.held&&!f.done&&f.pointer===e.pointerId)resolveFlight(battleState,true);
};
reactButton.onpointercancel=reactButton.onlostpointercapture=e=>{
  const f=battleState?.flight;
  if(f?.held&&!f.done&&f.pointer===e.pointerId)resolveFlight(battleState,false);
};
function defenseBands(type){
  return type?[[.18,'#50c9b3'],[.48,'#e5be63'],[1,'#832933']]:
    [[.08,'#7aeaff'],[.22,'#47b885'],[.48,'#e5be63'],[1,'#832933']];
}
function resolveFlight(s,fired){
  const f=s.flight,z=f.source;
  const result=fired?defenseBands(z.type).findIndex(([w])=>Math.abs(2*f.hold-1)<=w): -1;
  const damage=z.type?[0,10,20]:[0,0,0,30];
  f.done=true;f.after=0;f.fired=fired;
  if(fired)sound(s.weapon);
  const loss=damage[result]??damage.at(-1);
  if(loss)hitLeon(s,{damage:loss});
  else if(!z.type&&result<2){
    f.blast=result===0?z:s.enemies.find(o=>!o.ranged&&o.hp>0)||z;
    for(const o of s.enemies){
      if(!o.hp||result===1&&o.ranged&&o!==f.blast)continue;
      o.hp=Math.max(0,o.hp-(o===z?80:result===0?45:55));o.hit=.22;
      interruptAttack(o);
      if(!o.hp)finishKill(s,o);
    }
    s.log=result===0?'Crítico • Explosão na cobertura':'Explosão na linha de frente';
  }else s.log='Projétil neutralizado';
  if(!z.type)sound('shotgun',.08,.65);
  f.label=s.log;
}
function drawFlight(s,dt){
  const f=s.flight,z=f.source,a=enemyGeometry(z);
  if(!f.done){
    f.time+=dt*(f.held ? .12 : 1);
    if(f.held)f.hold=Math.min(1,f.hold+dt/1.12);
    if(f.held?f.hold>=1:f.time>=.85)resolveFlight(s,false);
  }else f.after+=dt;
  const focused=f.held&&(!f.done||f.after<.16);
  const p=Math.min(1,f.time/1.02);
  const x=focused?425+36*p:a.x+(400-a.x)*p;
  const y=focused?138+76*p:a.y+35+160*p-93*Math.sin(Math.PI*p);
  const size=focused?78+36*p:28+82*p;
  z.cast=Math.max(0,z.cast-dt);
  reactButton.textContent=f.held?'Soltar':'Reagir';
  reactButton.disabled=f.done;
  g.save();
  if(focused){
    drawArena(stages[sortie.stage][0],1.4);
    shade(0,0,800,450,'#041d32aa');
    if(shoulder.naturalWidth)g.drawImage(shoulder,f.done&&f.fired?384:0,s.weapon==='shotgun'?384:0,384,380,-15,128,340,340);
  }else renderBattle(s,performance.now());
  if(!f.done||focused){
    g.save();g.translate(x,y);g.rotate(f.time*(z.type?14:6));tile137(10+z.type,-size/2,-size/2,size);g.restore();
    if(focused){
      g.strokeStyle='#ffe69c';g.lineWidth=2;g.beginPath();g.arc(x,y,19,0,Math.PI*2);g.stroke();
      if(!f.done){
        shade(x-161,y+65,322,56);
        ink('Solte no centro',x,y+85,16,paleInk,'center');
        for(const [w,color] of defenseBands(z.type).reverse())shade(x-w*150,y+94,w*300,16,color);
        shade(x-152+300*f.hold,y+90,4,24,'white');
      }
    }
  }else if(!z.type){
    const b=f.blast?enemyGeometry(f.blast):{x:400,y:185};
    tile137(12+Math.min(3,Math.floor(f.after*6)),b.x-98,b.y-48,196);
  }
  shade(225,10,350,45);
  ink(f.done?f.label:(z.type?'FOICE':'DINAMITE')+(focused?'  •  Intercepte':'  •  Segure Reagir'),400,39,17,goldInk,'center',330);
  if(!f.done&&!focused)shade(225,53,350*(1-f.time/.85),4,'#ed9951');
  g.restore();
  if(f.done&&f.after>.72){
    delete s.flight;delete gamePanel.dataset.scene;s.cooldown=2.1;reactButton.disabled=false;
  }
}
