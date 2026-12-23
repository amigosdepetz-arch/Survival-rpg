const chapterGroups={
  farm:[['fork','unarmed','fork'],['unarmed','axe','unarmed']],
  graves:[['axe','fork','axe'],['fork','unarmed','axe'],['axe','axe','fork']],
  warden:[['axe']]
};
function storyBattle(wave=1,arena=storyFight) {
  const ids=(sortie?tacticalWaves[arena]:null)?.[wave-1]||chapterGroups[arena]?.[wave-1];
  const s=createBattle(1);
  if(!ids) return tacticalFormation(wave===1?s:createBattle(wave));
  s.wave=wave;
  s.arena=arena;
  s.enemies=ids.map((kind,id)=>{
    const lane=ids.length===1?0:id-1, boss=arena==='warden';
    const hp=boss?380:enemyClasses[kind].hp;
    return {...s.enemies[0],arena:s.arena,boss,id,kind,lane,phaseOffset:id*2,hp,maxHp:hp};
  });
  s.threat=s.enemies.reduce((n,z)=>n+(z.boss?9:enemyClasses[z.kind].threat),0);
  s.log=arena==='warden'?'Mire na fenda do elmo':'A disparar   •   B trocar alvo';
  if(sortie&&arena==="warden")configureFoes(s);
  return tacticalFormation(s);
}
function wardenPose(z) {
  if(z.death) return 5;
  if(z.attack && !z.attack.cancelled) return z.attack.hit?4:3;
  if(z.stun>0)return 1;
  if(z.charge>.52)return 3;
  return z.d<=1?1:[0,1,2,1][Math.floor((4-z.d)*13)%4];
}
function drawWarden(z,a) {
  const img=chapterArt.warden, frame=wardenPose(z),size=150*a.s;
  if(img.naturalWidth)g.drawImage(img,(frame%3)*256,Math.floor(frame/3)*256,256,256,a.x-size/2,a.y-5*a.s,size,size);
}
function strikeWarden(s,z,power=null) {
  const shotgun=s.weapon==='shotgun';
  const hit=power===null ? shotgun || Math.random()*100<hitChance(z) : power>0;
  if(shotgun){s.shotgunAmmo--;s.shotgunFlash=.18;s.shotgunDir=1;}
  else {s.ammo--;s.precise=false;}
  sound(s.weapon);s.flash=.12;s.charge=0;
  if(!hit){s.log='Errou!';return;}
  const damage=Math.round((shotgun?64:[85,22,22,30,18,18,14,14][selectedRegion])*(power??1)*(1+.15*gear(shotgun?2:1)));
  z.hp=Math.max(0,z.hp-damage);z.hit=.15;
  const interrupt=power===2 || (power!==.5 && (shotgun || [1,2].includes(selectedRegion)));
  if(interrupt){interruptAttack(z);z.stun=.55;}
  if(!shotgun && selectedRegion>=4) z.slow=.68;
  sound('impact',.08);s.log=interrupt?'Golpe interrompido':'Acerto';
  if(!z.hp)finishKill(s,z);
}
