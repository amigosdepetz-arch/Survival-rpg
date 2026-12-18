function createBattle() {
  return {
    hp: 100,
    ammo: weapons.pistol.ammo,
    shotgunAmmo: weapons.shotgun.ammo,
    weapon: 'pistol',
    shotgunFlash: 0,
    shotgunDir: 1,
    charge: 1,
    target: 0,
    last: 0,
    log: 'A: disparar | B: trocar alvo',
    end: '',
    flash: 0,
    threat: formation.reduce((sum, z) => sum + enemyClasses[z.kind].threat, 0),
    enemies: formation.map((z, id) => {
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
  msg.textContent = 'V0.0.110 • Teste de caminhada: três inimigos';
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
  updateWeaponButton(c);
  c.flash = Math.max(0, c.flash - dt);
  c.shotgunFlash = Math.max(0, c.shotgunFlash - dt);
  c.hurt = Math.max(0, (c.hurt || 0) - dt);
  if (!c.end) {
    c.charge = Math.min(1, c.charge + dt / recoverySeconds);
    for (let z of c.enemies) {
      updateEnemy(c, z, dt);
      if (c.end) break;
    }
    if (!ammo(c) && !c.end && c.charge >= 1) c.log = 'Sem munição para ' + weaponLabel(c) + '!';
  }
  renderBattle(c, now);
}
