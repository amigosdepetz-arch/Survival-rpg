const gateArt = new Image();
gateArt.src = 'assets/supplies/portao.webp';
const waves = [
  [formation[0],formation[2]],
  ["unarmed","fork","unarmed"].map((kind,i)=>({...formation[i],kind})),
  formation
];

function waveCount(s){
  if(sortie)return tacticalWaves[s.arena||"guard"]?.length||1;
  return s.arena?chapterGroups[s.arena].length:waves.length;
}

function drawGate(frame) {
  if (!gateArt.naturalWidth) return;
  g.save();
  // Reuse forest and path samples behind the doors to hide the painted rails.
  if (frame && battleBg.naturalWidth) {
    g.drawImage(battleBg,893,83,245,125,427,100,122,50);
    g.drawImage(battleBg,901,355,234,84,427,144,122,19);
    g.fillStyle='#070b0ad9';
    g.fillRect(427,100,122,58);
  }
  g.drawImage(gateArt,0,frame*154,416,154,405,98,166,63);
  g.restore();
}

// Seconds after the final death pose. The far lane has the longest route.
const gateTiming = { step: .26, first: 1.16, stagger: .50, close: 3.55, end: 4.76 };

function gateFrame(t) {
  const {step, close} = gateTiming;
  return Math.max(0, Math.min(4, Math.floor(t/step), 4-Math.floor((t-close)/step)));
}

function gateEntry(z, i, t) {
  const {first, stagger, end} = gateTiming;
  const start = first + i * stagger;
  if (t < start) return null;
  const u = Math.min(1, (t-start)/(end-start));
  // Ease out over the last quarter, with the same progress for feet and gait.
  const p = (u <= .75 ? u : u-2*(u-.75)**2) / .875;
  const dest = enemyGeometry({...z, d:z.startDistance});
  const scale = .35 + (dest.s-.35)*p;
  // Begin on the dirt road or just in front of the cemetery gate.
  const fromY=sortie?222:({farm:220,graves:248})[z.arena]??156;
  const feet=fromY+(dest.y+144*dest.s-fromY)*p;
  const fromX=(z.arena?400:488)+26*z.lane;
  const pose = {x:fromX+(dest.x-fromX)*p, y:feet-144*scale, s:scale};
  // Finish on the same foot as the first combat frame, with no phase jump.
  const cycles = 3-z.lane;
  return { pose, q:p*cycles*villagerCycleDistance/230, alpha:ease(u*7) };
}

function tickGate(s,dt,now) {
  gamePanel.dataset.scene='gate';
  const transition=s.gate;
  transition.time+=dt;
  const t=transition.time-deathDuration;
  if(!s.arena){
    const previous=transition.frame || 0;
    transition.frame=gateFrame(t);
    if (!previous && transition.frame===1) sound('open');
    if (previous===4 && transition.frame===3) sound('close');
    if (previous===1 && !transition.frame) sound('latch');
  }
  transition.next??=s.arena?storyBattle(s.wave+1,s.arena):tacticalFormation(createBattle(s.wave+1));
  const next=transition.next;
  if (t>=gateTiming.end) {
    for (const key of ['hp','ammo','shotgunAmmo','weapon','stock','slot','precise','boost']) next[key]=s[key];
    next.last=now;
    battleState=next;
    selectedRegion=3;
    delete gamePanel.dataset.scene;
    updateWeaponButton(next);
    return renderBattle(next,now);
  }
  if (t>=0) s.log='Leva '+(s.wave+1)+' de '+waveCount(s)+' • Reforços';
  renderBattle(s,now);
  if (t<gateTiming.first) return;
  next.enemies.forEach((z,i)=>{
    if(sortie){
      const k=ease((t-1.16-.35*i)/1.8),a=portraitPos(z);
      if(k>0){
        g.save();g.globalAlpha=k;
        const pose={x:225+(a.x-225)*k,y:a.y+44*(1-k),s:a.s*(.4+.6*k)};
        drawEnemy(z,pose,k*1.25,true);g.restore();
      }
      return;
    }
    if(z.ranged){if(t>3)drawThrower(z,enemyGeometry(z));return;}
    const entry=gateEntry(z,i,t);
    if (!entry) return;
    const before=gateEntry(z,i,t-dt);
    const steps=q=>Math.floor(q*460/villagerCycleDistance);
    if (before && steps(entry.q)>steps(before.q)) sound('step',0,.45);
    g.save();
    g.globalAlpha=entry.alpha;
    contactShadow(entry.pose,z);
    drawEnemy({...z,d:z.startDistance,hp:enemyClasses[z.kind].hp,charge:0,stun:0},
      entry.pose,entry.q,true);
    g.restore();
  });
}

function drawSupplies(s,dt) {
  if(sortie){
    if(s.drop){
      s.drop.time-=dt;
      if(!s.focus&&!s.gate){shade(99,94,252,31);center('+1 '+supplies[s.drop.slot][0],116,14,goldInk)}
      if(s.drop.time<=0)s.drop=null;
    }
    return;
  }
  if(s.focus)return;
  if (!s.wave || s.end === 'DERROTA') return;
  g.save();
  g.font='bold 14px sans-serif';
  g.textAlign='left';
  if (s.drop) {
    g.fillStyle='#0d1721e8';
    g.fillRect(16,106,223,42);
    drawItem(s.drop.slot,38,127,38);
    g.fillStyle='#ffdd97';
    g.fillText('+1 '+supplies[s.drop.slot][0],62,132,172);
    s.drop.time-=dt;
    if (s.drop.time<=0) s.drop=null;
  }
  const flags=[s.precise?'Mira • Pistola 100%':'',s.boost?'Recarga rápida ×'+s.boost:''].filter(Boolean);
  if (flags.length && !s.end) {
    g.fillStyle='#10130ddd';
    g.fillRect(541,54,164,23);
    g.fillStyle='#ffdf96';
    g.textAlign='center';
    g.fillText(flags.join('  |  '),623,70,160);
  }
  g.restore();
}
