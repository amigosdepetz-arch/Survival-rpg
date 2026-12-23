function createBattle(wave = 0) {
  const group = wave ? waves[wave-1] : formation;
  return {
    wave, ...newKit(),
    shotgunFlash: 0,
    shotgunDir: 1,
    charge: 1,
    target: 0,
    last: 0,
    log: 'A: disparar | B: trocar alvo',
    end: '',
    flash: 0,
    hurt: 0,
    threat: group.reduce((sum, z) => sum + enemyClasses[z.kind].threat, 0),
    enemies: group.map((z, id) => {
      const stats = enemyClasses[z.kind];
      return {
        ...z,
        id,
        hp: stats.hp,
        maxHp: stats.hp,
        d: z.startDistance,
        charge: 0,
        stun: 0,
        slow: 1,
        hit: 0,
        attack: null
      };
    })
  };
}

function movementPreview(now) {
  let elapsed = Math.max(0, now - encounterAt - 850) / 1000;
  if (battleBg.complete && battleBg.naturalWidth) g.drawImage(battleBg, 0, 0, 800, 450);else {
    g.fillStyle = '#282a23';
    g.fillRect(0, 0, 800, 450);
  }
  // Independent positions in the same invisible depth/lane model used by the combat.
  const enemies = formation.map(z => ({
    ...z,
    d: Math.max(0, z.startDistance - elapsed * 4 / 30)
  })).sort((a, b) => b.d - a.d);
  for (const z of enemies) {
    const a = enemyGeometry(z),
      q = (z.startDistance - z.d) / 4,
      moving = elapsed > 0 && z.d > 0;
    drawEnemy(z, a, q, moving);
  }
  msg.textContent = 'V0.0.138 • Teste de caminhada: três inimigos';
}

const tacticalSpeed = 0.1;

function advanceCombat(c, dt) {
  if (c.grab) return advanceGrab(c, dt);
  // Split a frame crossing full charge. Controls always use real time.
  const recovery = c.boost ? recoverySeconds * .5 : recoverySeconds;
  const remaining = (1 - c.charge) * recovery;
  const normal = remaining + 1e-9 >= dt ? dt : remaining;
  if(sortie)breathe(c,dt);
  const enemyDt = sortie ? dt*(c.focus?tacticalSpeed:1) : normal + (dt - normal) * tacticalSpeed;
  c.charge = remaining <= dt + 1e-9 ? 1 : c.charge + dt / recovery;
  if (remaining > 0 && c.charge === 1 && c.boost) c.boost--;
  c.cooldown=Math.max(0,(c.cooldown||0)-enemyDt);
  for (const z of c.enemies) {
    updateEnemy(c, z, z.fall && !sortie ? dt : enemyDt);
    if(c.flight)break;
    if (c.end || c.grab) {dropFocus(c);delete c.recoil;break;}
  }
}

function tickBattle(now) {
  if (movementLab) {
    movementPreview(now);
    return;
  }
  let elapsed = now - encounterAt;
  if (elapsed < 850) {
    if(sortie){paper(arena());return;}
    g.fillStyle = 'rgba(0,0,0,' + Math.min(1, elapsed / 850) + ')';
    g.fillRect(0, 0, 800, 450);
    return;
  }
  if (!battleState) battleState = Object.assign(storyFight?storyBattle(sortie?.wave||1):createBattle(1),copyKit(kit));
  let c = battleState,
    dt = Math.min(.05, Math.max(0, (now - (c.last || now)) / 1000));
  c.last = now;
  if(c.flight)return drawFlight(c,dt);
  if(sortie&&!c.paid&&(c.gate||c.end==='VITÓRIA')){
    c.rewardTimer=(c.rewardTimer||0)+dt;
    if(c.rewardTimer>=.95)return scoreWave(c);
  }
  if(c.recoil && (c.recoil.time-=dt)<=0)delete c.recoil;
  bagButton.hidden = !c.wave || !!(c.end || c.grab || c.gate);
  if (c.bagOpen) return drawInventory(c);
  if (c.grab) {
    advanceGrab(c, dt);
    if (c.grab) return drawGrab(c);
    delete gamePanel.dataset.scene;
    updateWeaponButton(c);
    return renderBattle(c, now);
  }
  updateWeaponButton(c);
  c.flash = Math.max(0, c.flash - dt);
  c.shotgunFlash = Math.max(0, c.shotgunFlash - dt);
  c.hurt = c.hurt <= dt + 1e-9 ? 0 : c.hurt - dt;
  if (!c.end && !c.gate) {
    advanceCombat(c, dt);
    if(c.flight)return drawFlight(c,0);
    if (c.grab) return drawGrab(c);
    if (!ammo(c) && !c.end && c.charge >= 1) c.log = 'Sem munição para ' + weaponLabel(c) + '!';
  }
  // The victory state locks input immediately. Finish the pose in real time.
  for (const z of c.enemies) {
    if (z.death) z.death.t = Math.min(deathDuration, z.death.t + dt);
  }
  if (c.gate) {
    tickGate(c,dt,now);
    return drawSupplies(c,dt);
  }
  renderBattle(c, now);
  drawSupplies(c,dt);
}
