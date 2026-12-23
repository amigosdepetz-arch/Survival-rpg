const pistolFallback = new Image();
pistolFallback.src = "assets/characters/aim61_1.webp";
const pistolSheet = new Image();
pistolSheet.src = 'assets/characters/aim64.webp';
const shotgun = new Image();
shotgun.src = 'assets/characters/shotgun_combat_forward_v107.webp';
const battleBg = new Image();
battleBg.src = 'assets/environments/battle_v058.webp';

const gaugeSheet=new Image();
gaugeSheet.src='assets/supplies/life128.webp';
function lifeBar(left,top,width,fraction,player=false){
  const p=Math.min(1,Math.max(0,fraction));
  const height=Math.max(11,Math.round(width*.105));
  const row=player?150:706;
  g.save();
  g.fillStyle='#110f0e';
  g.fillRect(left+2,top+1,width-4,height-2);
  if(gaugeSheet.naturalWidth===1254){
    // The brass ends stay fixed as the glass empties.
    g.drawImage(gaugeSheet,37,row+278,1180,132,left,top,width,height);
    if(p>0)g.drawImage(gaugeSheet,101,row+34,1052*p,67,
      left+width*64/1180,top+height*34/132,width*1052*p/1180,height*67/132);
  }else{
    g.fillStyle=player?'#92da94':'#d33b38';
    g.fillRect(left+2,top+2,(width-4)*p,height-4);
  }
  g.restore();
}

function contactShadow(a,z){
  const wide=z.boss?42:z.fall||z.death?36:24;
  g.save();
  for(const [r,opacity] of [[1,.36],[.66,.42]]){
    g.beginPath();
    g.ellipse(a.x,a.y+140*a.s,wide*r*a.s,6*r*a.s,0,0,Math.PI*2);
    g.fillStyle='rgba(10,6,4,'+opacity+')';
    g.fill();
  }
  g.restore();
}

function renderBattle(c, now, approach = null) {
  if(sortie)return verticalBattle(c);
  const scene=sortie&&sortie.stage<3?routeArt[sortie.stage]:c.arena?chapterArt[({farm:'field',graves:'tombs',warden:'forge'})[c.arena]]:battleBg;
  if(!approach && (c.focus||c.recoil))return drawFocus(c,scene);
  if (scene.complete && scene.naturalWidth) g.drawImage(scene, 0, 0, 800, 450);else {
    g.fillStyle = '#282a23';
    g.fillRect(0, 0, 800, 450);
  }
  if (!sortie && c.wave && !c.arena) drawGate(c.gate?.frame || 0);
  for (let z of [...c.enemies].sort((a, b) => visibleDistance(b) - visibleDistance(a))) {
    if (approach && z.id === approach.id) continue;
    const a=enemyGeometry(z);
    if(z.hp>0 || z.boss || (z.death && (!c.gate || c.gate.time<deathDuration)))contactShadow(a,z);
    if (z.hp <= 0) {
      if(z.boss){drawWarden(z,enemyGeometry(z));continue;}
      if (z.death && (!c.gate || c.gate.time < deathDuration)) drawDeath(z, enemyGeometry(z));
      continue;
    }

    g.save();
    if ('filter' in g && z.hit > 0) g.filter = 'brightness(1.5)';
    if(z.boss)drawWarden(z,a);else drawEnemy(z, a, (z.startDistance - z.d) / 4, z.d > enemyClasses[z.kind].attackReach && z.stun <= 0 && !c.end);
    g.restore();
    if (approach) continue;
    const width=z.boss?138:68;
    lifeBar(Math.round(a.x-width/2),Math.max(62,Math.round(a.y)-15),width,z.hp/z.maxHp);
  }
  if (approach) drawGrabAttacker(c.enemies[approach.id], approach.time + grabTiming.intro);
  const z = c.enemies[c.target];
  if (!c.flight && !approach && !c.gate && !c.end) selectTarget(dx + (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), dy + (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0), now);
  if(z.ranged&&selectedRegion>=4)selectedRegion=3;
  const point = aimPoint(z);
  g.save();
  // Leave the distant ground visible above the foreground silhouette.
  if(c.arena||sortie){
    g.translate(400,450);g.scale(.70,.70);g.translate(-400,-450);
  }
  // Keep the middle lane visible when aiming low or watching a reaction.
  if (!approach && ((z.lane === 0 && point.y > (c.arena||sortie?267:195)) ||
      c.enemies.some(o => o.lane === 0 && (o.fall || o.death?.t < deathDuration)))) {
    g.globalAlpha = .32;
  }
  if (!drawPlayerHurt(c) && !drawShotgun(c, z)) {
    if (pistolSheet.complete && pistolSheet.naturalWidth === 1344 && pistolSheet.naturalHeight === 935) {
      const s = 247.5 / 175;
      const { col, row } = pistolPose(z, point);
      g.drawImage(pistolSheet, col * 192, row * 187, 192, 187, 400 - 96 * s, 450 - 187 * s, 192 * s, 187 * s);
    } else if (pistolFallback.complete && pistolFallback.naturalWidth) {
      g.drawImage(pistolFallback, 272.7142857, 202.5, 254.5714286, 247.5);
    }
  }
  g.restore();
  if (approach) return;
  if (z.hp > 0 && !c.end) {
    const { x: mx, y: my } = point;
    g.strokeStyle = '#ffda68';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(mx, my, 9, 0, Math.PI * 2);
    g.stroke();
    // Round only the display. The shot still uses the full precision of hitChance.
    g.save();
    g.fillStyle='#0b1215e6';
    g.fillRect(16,51,198,32);
    g.fillStyle='#efc275';
    g.fillRect(16,51,3,32);
    g.textAlign='left';
    g.fillStyle='#ffda83';
    g.font='bold 17px sans-serif';
    g.fillText(c.weapon==='shotgun'?'Alvo':point.name,27,73,125);
    g.textAlign='right';
    g.fillText(covered(z)?'Abrigo':Math.round(sortie?100*precisionZones(c,z).hit:hitChance(z))+'%',205,73,56);
    g.restore();
  }
  if (c.hurt > 0) {
    const elapsed = playerHurtSeconds - c.hurt;
    const intensity = .14 * ease(elapsed / .14) * ease(c.hurt / (playerHurtSeconds - .14));
    g.fillStyle = 'rgba(180,20,15,' + intensity + ')';
    g.fillRect(0, 0, 800, 450);
  }
  if (c.flash > 0) {
    g.fillStyle = 'rgba(255,220,140,.16)';
    g.fillRect(0, 0, 800, 450);
  }
  g.fillStyle = '#10130ddd';
  g.fillRect(270, 8, 260, 48);
  g.font = 'bold 14px sans-serif';
  g.textAlign = 'center';
  g.fillStyle = '#fff';
  lifeBar(278,12,128,c.hp/maxLife(),true);
  g.fillStyle='#fff5df';
  g.fillText(weaponLabel(c)+'  '+ammo(c),465,24,110);
  g.fillStyle='#3c3629';
  g.fillRect(279,31,242,5);
  g.fillStyle=c.charge>=1?'#93d9bc':'#eac476';
  g.fillRect(279,31,242*c.charge,5);
  g.fillText((c.gate ? 'Intervalo' : c.charge >= 1 ? (sortie?'Fôlego pronto':'TÁTICO ×0,1') : 'Recuperando') + ' | Ameaça ' + c.threat, 400, 51);
  g.fillStyle = '#10130ddd';
  g.fillRect(225, 405, 350, 35);
  g.fillStyle = '#fff';
  let status = z.boss && wardenPose(z)===3?'Martelo erguido • Mire no braço!':c.log;
  if(sortie && c.charge===1 && !c.end && ammo(c) && !z.boss)status='Segure A para mirar  •  B troca o alvo';
  if(covered(z)&&z.hp>0)status='Protegido • Espere ou troque com B';
  if (z.fall && z.hp > 0) {
    const frame = fallFrame(z.fall);
    const left = fallTiming.descent + fallTiming.down - z.fall.t;
    status = !z.fall.down ? 'Desequilíbrio' : frame < 4 ? 'Caindo' : frame === 4 ? 'No chão • ' + left.toFixed(1) + ' s' : 'Levantando';
  }
  g.fillText(status, 400, 427);
  if (c.end && z.death) {
    if (z.death.t >= deathDuration) {
      g.fillStyle = '#10130ddd';
      g.fillRect(270, 8, 260, 48);
      g.fillStyle = '#fff1bd';
      g.font = 'bold 18px sans-serif';
      g.fillText(c.end, 400, 28);
      g.font = '14px sans-serif';
      g.fillText(storyFight?'Aguarde…':'Toque em Reiniciar', 400, 47);
    }
  } else if (c.end) {
    g.fillStyle = '#000b';
    g.fillRect(0, 0, 800, 450);
    g.fillStyle = '#fff';
    g.font = 'bold 34px serif';
    g.fillText(c.end, 400, 210);
    g.font = '16px sans-serif';
    g.fillText(storyFight?'Aguarde…':'Toque em Reiniciar', 400, 240);
  }
  if(sortie){msg.textContent=stages[sortie.stage][1]+(c.arena==="warden"?" • Chefe":" • "+c.wave+"/"+waveCount(c));return;}
  if(c.arena) {msg.textContent=c.arena==='warden'?'O moinho':fightNotes[c.arena][0]+' · '+c.wave+'/'+waveCount(c);return;}
  if(storyFight){msg.textContent='Cerco  •  Leva '+c.wave+'/3';return;}
  msg.textContent = c.wave ? "V0.0.138 • Leva "+c.wave+"/3 • A tiro • B alvo" : "V0.0.138 • A disparar • B trocar alvo";
}
