// Real-time dial. Each pass ends at the far edge, after the full hit window.
const shoulder=new Image();
shoulder.src='assets/characters/shoulder134.webp';
const speeds=[1,1.25,1.5,1.8], criticalScale=[1,.85,.7,.5];
function precisionZones(c,z){
  const near=Math.min(1,Math.max(0,1-visibleDistance(z)/4));
  const region=[.52,.78,.78,1,.84,.84,.68,.68][selectedRegion];
  const wide=c.weapon==='shotgun';
  const hit=wide ? (.32+.24*near)*(1+.15*gear(2)) : (.14+.24*near)*region;
  const perfect=Math.max(.012,(.018+.022*near)*criticalScale[c.focus?.pass??0]*(wide?1.2:region));
  const assisted=c.precise&&!wide;
  // Same inside-to-outside thresholds for painting and resolving the shot.
  const bands=[
    {width:perfect,power:2,color:'#92eaff',label:'CRÍTICO'},
    {width:hit*.35,power:1.5,color:'#43b985',label:'Forte'},
    {width:assisted?1:hit*.66,power:1,color:'#fad366',label:'Normal'},
    {width:assisted?1:hit,power:.5,color:'#de8037',label:'Raspão'},
    {width:1,power:0,color:'#66242c',label:'Erro'}
  ];
  return {hit:assisted?1:hit,bands};
}
function shotBand(zones,pos){
  const offset=Math.abs(2*pos-1);
  return zones.bands.find(b=>offset<=b.width+1e-9);
}
function inhale(c,e){
  if(!c||page||c.flight||c.focus||c.grab||c.end||c.gate||c.bagOpen||c.charge<1)return;
  if(covered(c.enemies[c.target])){c.log='Protegido • Espere o arremesso';return;}
  if(!ammo(c))return fireWeapon();
  actionButton.setPointerCapture?.(e.pointerId);
  gamePanel.dataset.focus='1';
  c.focus={pointer:e.pointerId,pass:0,pos:0,age:0,beat:0};
  sound('inhale');
}
function dropFocus(c,spent=false){
  if(!c?.focus)return;
  delete c.focus;
  delete gamePanel.dataset.focus;
  if(spent){
    c.charge=.5;
    c.log='Recuperando o fôlego';
    sound('exhale');
  }
}
function breathe(c,dt){
  const f=c.focus;
  if(!f)return;
  f.age+=dt;
  f.beat-=dt;
  if(f.beat<=0){
    sound('pulse',0,.65+.1*f.pass);
    f.beat=.81-.12*f.pass;
  }
  f.pos+=dt*speeds[f.pass]/1.14;
  if(f.pos>=1){
    if(++f.pass===4)return dropFocus(c,true);
    f.pos=(f.pos-1)*speeds[f.pass]/speeds[f.pass-1];
  }
}
function releaseShot(e){
  const c=battleState,f=c?.focus;
  if(!f||f.pointer!==e.pointerId||page)return;
  const z=c.enemies[c.target],hp=z.hp;
  const {power,label}=shotBand(precisionZones(c,z),f.pos);
  dropFocus(c);
  c.recoil={time:.17,id:c.target,region:selectedRegion,mark:enemyPoints(z)[selectedRegion]};
  const stats=tally(c),pending=c.enemies.filter(o=>o.hp>0&&o.charge>0);
  stats.shots++;
  if(!power)stats.miss++;
  if(power===2)stats.crit++;
  if(power&&selectedRegion===0)stats.head++;
  fireWeapon(power);
  stats.stops+=pending.filter(o=>o.hp>0&&!o.charge).length;
  if(power)c.log=label+'  •  −'+(hp-z.hp)+' PV'+(!z.hp?'  •  Abatido':'');
}

// Frame the selected landmark, keeping the lower-left corner for the shoulder.
function drawFocus(c,scene){
  const f=c.focus, r=c.recoil, z=c.enemies[r?.id??c.target];
  const a=enemyGeometry(z),region=r?.region??selectedRegion;
  const [name,x,y]=r?.mark??enemyPoints(z)[region];
  const zoom=Math.min(Math.max(1.05,1.92/a.s),223/Math.max(1,a.s*y));
  const backdrop=Math.max(1.05,zoom);
  const mx=448,my=Math.min(305,Math.max(128,82+y*a.s*zoom));
  const tx=mx-(a.x+(x-48)*a.s)*zoom,ty=my-(a.y+y*a.s)*zoom;
  const shake=f?f.pass*Math.sin(f.age*31):0;
  g.save();
  g.save();
  g.translate(Math.min(0,Math.max(800-800*backdrop,tx+400*(zoom-backdrop))),Math.min(0,Math.max(450-450*backdrop,ty+225*(zoom-backdrop))));
  g.scale(backdrop,backdrop);
  if(f && 'filter' in g)g.filter='saturate(40%) brightness(82%)';
  if(scene.naturalWidth)g.drawImage(scene,0,0,800,450);
  else {g.fillStyle='#202728';g.fillRect(0,0,800,450);}
  if(!sortie&&!c.arena)drawGate(0);
  g.restore();
  g.fillStyle=f?'#10253c55':'#ffbc5522';
  g.fillRect(0,0,800,450);
  g.save();
  g.translate(tx,ty);g.scale(zoom,zoom);
  for(const o of [...c.enemies].sort((u,v)=>(u===z)-(v===z)||visibleDistance(v)-visibleDistance(u))){
    if(o.hp<=0&&o!==z)continue;
    const p=enemyGeometry(o);
    g.save();
    if(o!==z){
      g.globalAlpha=.64;
      if('filter' in g)g.filter='blur(1px) saturate(40%)';
    }
    contactShadow(p,o);
    if(o.boss)drawWarden(o,p);
    else if(o.death)drawDeath(o,p);
    else drawEnemy(o,p,(o.startDistance-o.d)/4,o.d>enemyClasses[o.kind].attackReach&&o.stun<=0);
    g.restore();
  }
  g.restore();
  const shade=g.createRadialGradient(mx,my,78,mx,my,423);
  shade.addColorStop(0,'#07172c00');shade.addColorStop(1,'#04142ade');
  g.fillStyle=shade;g.fillRect(0,0,800,450);
  const top=Math.max(122,Math.min(223,my-26))+shake;
  if(shoulder.naturalWidth)g.drawImage(shoulder,r?384:0,c.weapon==='shotgun'?384:0,384,380,-14+shake,top,344,340);
  if(f){
    const {bands}=precisionZones(c,z),w=316,bottom=my+59;
    lifeBar(mx-56,Math.max(66,ty+a.y*zoom-14),112,z.hp/z.maxHp);
    g.strokeStyle='#ffdd89';g.lineWidth=2;
    g.beginPath();g.arc(mx,my,12,0,Math.PI*2);g.stroke();
    g.fillStyle='#081019ed';g.fillRect(mx-w/2-9,bottom-24,w+18,60);
    g.font='bold 14px sans-serif';g.fillStyle='#fff1ce';g.textAlign='left';
    g.fillText(name,mx-w/2,bottom-7);
    g.textAlign='right';g.fillStyle='#b0e5ff';
    g.fillText('FÔLEGO   '+(4-f.pass)+'/4',mx+w/2,bottom-7);
    for(const {width,color} of bands.reverse()){
      g.fillStyle=color;g.fillRect(mx-w*width/2,bottom,w*width,15);
    }
    const ix=mx+w*((f.pass%2?1-f.pos:f.pos)-.5);
    g.fillStyle='#15191a';g.fillRect(ix-3,bottom-4,6,5);g.fillRect(ix-3,bottom+14,6,5);
    g.fillStyle='white';g.fillRect(ix-1,bottom-4,2,23);
    g.fillStyle='#83cae7';g.fillRect(mx-w/2,bottom+25,w*(1-(f.pass+f.pos)/4),3);
    g.textAlign='center';g.font='bold 16px sans-serif';
    g.fillStyle='#06121eee';g.fillRect(260,10,280,38);
    g.fillStyle='#d5efff';g.fillText('SOLTE A PARA DISPARAR',400,35);
  }
  g.restore();
}
