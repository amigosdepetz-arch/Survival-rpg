// V: the two weapons share the player's ATB but maintain independent ammunition.

function ammo(c) {
  return c.weapon === 'shotgun' ? c.shotgunAmmo : c.ammo;
}

function weaponLabel(c) {
  return c.weapon === 'shotgun' ? 'Cal. 12' : 'Pistola';
}

function shotgunColumn(z) {
  return z.lane < 0 ? 0 : z.lane > 0 ? 2 : 1;
}

function updateWeaponButton(c) {
  weaponButton.hidden = false;
  const next = c.weapon === 'shotgun' ? 'Pistola' : '12';
  const label = 'Usar ' + next;
  if (weaponButton.textContent !== label) weaponButton.textContent = label;
}

function switchWeapon() {
  const c = battleState;
  if (!c || c.flight || c.focus || c.recoil || c.grab || c.end || c.bagOpen || c.gate) return;
  c.weapon = c.weapon === 'pistol' ? 'shotgun' : 'pistol';
  sound('switch');
  updateWeaponButton(c);
  c.log = weaponLabel(c) + ' equipada | ' + ammo(c) + ' mun.';
}

function fireShotgun(c, z, power=null) {
  sound('shotgun');
  c.shotgunAmmo--;
  c.charge = 0;
  c.flash = .12;
  c.shotgunFlash = .18;
  c.shotgunDir = shotgunColumn(z);
  // A centered tactical blast kills, other bands remove a fraction of max HP.
  z.hp = power===null ? 0 : Math.max(0,z.hp-Math.ceil(z.maxHp*power/2));
  z.hit = .22;
  let interrupted = 0;
  if(z.hp>0)interruptAttack(z);
  for (const o of c.enemies) {
    if (o === z || o.hp <= 0) continue;
    // Reset preparations already underway, including committed but not yet landed strikes.
    // An approaching enemy (ATB still zero) is unaffected.
    if (o.charge > 0 || o.attack && !o.attack.cancelled && !o.attack.hit) {
      interruptAttack(o);
      interrupted++;
    }
  }
  c.log = (z.hp?'Cal. 12: atingido':'Cal. 12: abatido')+' | Interrompidos: ' + interrupted;
  if(!z.hp)finishKill(c, z);
}

function fireWeapon(power=null) {
  let c = battleState;
  if (!c || c.grab || c.end || c.bagOpen || c.gate || c.charge < 1) return;
  if (!ammo(c)) {
    sound('empty');
    c.log = 'Sem munição para ' + weaponLabel(c) + '!';
    return;
  }
  let z = c.enemies[c.target];
  if (z.hp <= 0 || covered(z)) return;
  if(z.boss)return strikeWarden(c,z,power);
  if(c.weapon==='shotgun' && power===0){
    sound('shotgun'); c.shotgunAmmo--; c.charge=0;
    c.log='Errou!';return;
  }
  if (c.weapon === 'shotgun') {
    fireShotgun(c, z, power);
    return;
  }
  sound('pistol');
  c.ammo--;
  c.charge = 0;
  c.flash = .12;
  const chance = hitChance(z);
  c.precise = false;
  if (power===null ? Math.random() * 100 >= chance : !power) {
    c.log = 'Errou!';
    return;
  }
  sound('impact',.09,.72);
  const base=weapons.pistol.damage[selectedRegion];
  const damage=base==='fatal'
    ? (power===null || power===2 ? base : Math.ceil(z.maxHp*power/2))
    : Math.round(base*(power??1)*(1+.15*gear(1)));
  const fatal = damage === 'fatal';
  z.hp = fatal ? 0 : Math.max(0, z.hp - damage);
  z.hit = .22;
  c.log = fatal ? 'Testa • Acerto fatal' : bodyPoints[selectedRegion][0] + ' - ' + damage + ' PV';
  if(power===.5){if(!z.hp)finishKill(c,z);return;}
  if (z.ranged || selectedRegion !== 3 || power===2) {
    if (selectedRegion < 4) z.stun = .6;
    interruptAttack(z);
  }
  if (selectedRegion >= 4 && !z.ranged) {
    if (z.hp > 0) startFall(z, power===2 ? 6+selectedRegion%2 : selectedRegion);
    z.slow = .65;
    const lateral = selectedRegion === 4 || selectedRegion === 6 ? -1 : 1;
    let other = c.enemies.find(o => o.hp > 0 && o.lane === z.lane + lateral && Math.abs(o.d - z.d) < 1);
    if (other) {
      other.stun = 1;
      interruptAttack(other);
      c.log += ' | vizinho atrasado';
    }
  }
  if (z.hp <= 0) {
    finishKill(c, z);
  }
}

function finishKill(c, z) {
  // Enter at the closest pose if a second shot lands during recovery.
  const first = z.fall ? [0, 1, 3, 4, 5, 4, 3, 2, 1][fallFrame(z.fall)] : 0;
  z.death = { reach: lunge(z), t: deathStarts[first], mirror: z.fall?.mirror ?? false };
  z.attack = null;
  z.fall = null;
  z.charge = 0;
  z.stun = 0;
  if (c.wave) collectDrop(c, z);
  cycleTarget();
  if (c.enemies.every(o => o.hp <= 0)) {
    if (c.wave && c.wave < waveCount(c)) c.gate = { time: 0 };
    else c.end = 'VITÓRIA';
  }
}
