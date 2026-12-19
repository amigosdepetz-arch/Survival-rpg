function createBattle() {
  const lineup = fallLab ? formation.map(z => ({ ...z, spawnDistance: z.kind === "fork" ? 2.75 : 2 })) : formation;
  return {
    fallLab,
    hp: 100,
    ammo: weapons.pistol.ammo,
    shotgunAmmo: weapons.shotgun.ammo,
    weapon: 'pistol',
    shotgunFlash: 0,
    shotgunDir: 1,
    charge: 1,
    target: 0,
    last: 0,
    log: fallLab ? "Pistola • Acerte um pé para derrubar" : 'A: disparar | B: trocar alvo',
    end: '',
    flash: 0,
    hurt: 0,
    threat: lineup.reduce((sum, z) => sum + enemyClasses[z.kind].threat, 0),
    enemies: lineup.map((z, id) => {
      const stats = enemyClasses[z.kind];
      return {
        ...z,
        id,
        hp: stats.hp,
        maxHp: stats.hp,
        d: z.spawnDistance ?? z.startDistance,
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
  msg.textContent = 'V0.0.119 • Teste de caminhada: três inimigos';
}

const tacticalSpeed = 0.1;

function advanceCombat(c, dt) {
  if (c.grab) return advanceGrab(c, dt);
  // Split a frame crossing full charge. Controls always use real time.
  const remaining = (1 - c.charge) * recoverySeconds;
  const normal = remaining + 1e-9 >= dt ? dt : remaining;
  const enemyDt = normal + (dt - normal) * tacticalSpeed;
  c.charge = remaining <= dt + 1e-9 ? 1 : c.charge + dt / recoverySeconds;
  for (const z of c.enemies) {
    updateEnemy(c, z, c.fallLab && z.fall ? dt : enemyDt);
    if (c.end || c.grab) break;
  }
}

function tickBattle(now) {
  if (movementLab) {
    movementPreview(now);
    return;
  }
  let elapsed = now - encounterAt;
  if (elapsed < 850) {
    g.fillStyle = 'rgba(0,0,0,' + Math.min(1, elapsed / 850) + ')';
    g.fillRect(0, 0, 800, 450);
    return;
  }
  if (!battleState) battleState = createBattle();
  let c = battleState,
    dt = Math.min(.05, Math.max(0, (now - (c.last || now)) / 1000));
  c.last = now;
  if (c.grab) {
    advanceGrab(c, dt);
    if (c.grab) return drawGrab(c.grab);
    delete gamePanel.dataset.scene;
    updateWeaponButton(c);
    return renderBattle(c, now);
  }
  updateWeaponButton(c);
  c.flash = Math.max(0, c.flash - dt);
  c.shotgunFlash = Math.max(0, c.shotgunFlash - dt);
  c.hurt = c.hurt <= dt + 1e-9 ? 0 : c.hurt - dt;
  if (!c.end) {
    advanceCombat(c, dt);
    if (c.grab) return drawGrab(c.grab);
    if (!ammo(c) && !c.end && c.charge >= 1) c.log = 'Sem munição para ' + weaponLabel(c) + '!';
  }
  // The victory state locks input immediately. Finish the pose in real time.
  for (const z of c.enemies) {
    if (z.death) z.death.t = Math.min(deathDuration, z.death.t + dt);
  }
  renderBattle(c, now);
}
