const pistolFallback = new Image();
pistolFallback.src = "assets/characters/aim61_1.webp";
const pistolSheet = new Image();
pistolSheet.src = 'assets/characters/aim64.webp';
const shotgun = new Image();
shotgun.src = 'assets/characters/shotgun_combat_forward_v107.webp';
const battleBg = new Image();
battleBg.src = 'assets/environments/battle_v058.webp';

function drawBar(x, y, w, p, color) {
  g.fillStyle = '#171914';
  g.fillRect(x, y, w, 7);
  g.fillStyle = color;
  g.fillRect(x, y, w * Math.max(0, Math.min(1, p)), 7);
  g.strokeStyle = '#d0c8b0';
  g.strokeRect(x, y, w, 7);
}

function renderBattle(c, now, approach = null) {
  const scene=c.arena?chapterArt[({farm:'field',graves:'tombs',warden:'forge'})[c.arena]]:battleBg;
  if (scene.complete && scene.naturalWidth) g.drawImage(scene, 0, 0, 800, 450);else {
    g.fillStyle = '#282a23';
    g.fillRect(0, 0, 800, 450);
  }
  if (c.wave && !c.arena) drawGate(c.gate?.frame || 0);
  for (let z of [...c.enemies].sort((a, b) => visibleDistance(b) - visibleDistance(a))) {
    if (approach && z.id === approach.id) continue;
    if (z.hp <= 0) {
      if(z.boss){drawWarden(z,enemyGeometry(z));continue;}
      if (z.death && (!c.gate || c.gate.time < deathDuration)) drawDeath(z, enemyGeometry(z));
      continue;
    }
    let a = enemyGeometry(z);
    g.save();
    if ('filter' in g && z.hit > 0) g.filter = 'brightness(1.5)';
    if(z.boss)drawWarden(z,a);else drawEnemy(z, a, (z.startDistance - z.d) / 4, z.d > enemyClasses[z.kind].attackReach && z.stun <= 0 && !c.end);
    g.restore();
    if (approach) continue;
    drawBar(a.x - 32, a.y - 13, 64, z.hp / z.maxHp, '#a74d42');
    drawBar(a.x - 32, a.y - 4, 64, z.charge, '#d3a34c');
    g.fillStyle = '#fff';
    g.font = '12px sans-serif';
    g.textAlign = 'center';
    g.fillText(z.boss?('Vigia • '+z.hp+' PV'):z.id + 1 + ' ' + enemyClasses[z.kind].label + ' | D ' + visibleDistance(z).toFixed(1), a.x, a.y - 17);
  }
  if (approach) drawGrabAttacker(c.enemies[approach.id], approach.time + grabTiming.intro);
  const z = c.enemies[c.target];
  if (!approach && !c.gate && !c.end) selectTarget(dx + (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), dy + (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0), now);
  const point = aimPoint(z);
  g.save();
  // Keep the middle lane visible when aiming low or watching a reaction.
  if (!approach && ((z.lane === 0 && point.y > 195) ||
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
    g.font = 'bold 14px sans-serif';
    g.fillStyle = '#fff1bd';
    g.textAlign = 'center';
    const anchor = enemyGeometry(z);
    g.fillText((c.weapon === 'shotgun' ? 'Alvo' : point.name) + ' ' + hitChance(z) + '%', mx, z.fall && fallFrame(z.fall) === 4 ? anchor.y + 84 * anchor.s : my - 13);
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
  g.fillText('LEON ' + c.hp + ' PV | ' + weaponLabel(c) + ' ' + ammo(c), 400, 24);
  drawBar(285, 30, 230, c.charge, c.charge >= 1 ? '#77bc83' : '#c5aa69');
  g.fillText((c.gate ? 'Intervalo' : c.charge >= 1 ? 'TÁTICO ×0,1' : 'Recuperando') + ' | Ameaça ' + c.threat, 400, 51);
  g.fillStyle = '#10130ddd';
  g.fillRect(225, 405, 350, 35);
  g.fillStyle = '#fff';
  let status = z.boss && wardenPose(z)===3?'Martelo erguido • Mire no braço!':c.log;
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
  if(c.arena) {msg.textContent=fightNotes[c.arena][0];return;}
  msg.textContent = c.wave ? "V0.0.127 • Leva "+c.wave+"/3 • A tiro • B alvo" : "V0.0.127 • A disparar • B trocar alvo";
}
