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

function renderBattle(c, now) {
  if (battleBg.complete && battleBg.naturalWidth) g.drawImage(battleBg, 0, 0, 800, 450);else {
    g.fillStyle = '#282a23';
    g.fillRect(0, 0, 800, 450);
  }
  for (let z of [...c.enemies].sort((a, b) => visibleDistance(b) - visibleDistance(a))) {
    if (z.hp <= 0) continue;
    let a = enemyGeometry(z);
    g.save();
    if ('filter' in g && z.hit > 0) g.filter = 'brightness(1.5)';
    drawEnemy(z, a, (z.startDistance - z.d) / 4, z.d > enemyClasses[z.kind].attackReach && z.stun <= 0 && !c.end);
    g.restore();
    drawBar(a.x - 32, a.y - 13, 64, z.hp / z.maxHp, '#a74d42');
    drawBar(a.x - 32, a.y - 4, 64, z.charge, '#d3a34c');
    g.fillStyle = '#fff';
    g.font = '12px sans-serif';
    g.textAlign = 'center';
    g.fillText(z.id + 1 + ' ' + enemyClasses[z.kind].label + ' | D ' + visibleDistance(z).toFixed(1), a.x, a.y - 17);
  }
  let z = c.enemies[c.target],
    a = enemyGeometry(z);
  Object.assign(targetGeometry, a, {
    points: enemyPoints(z)
  });
  if (!c.end) selectTarget(dx + (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), dy + (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0), now);
  if (!drawShotgun(c, z)) {
    if (pistolSheet.complete && pistolSheet.naturalWidth === 1344 && pistolSheet.naturalHeight === 935) {
      const s = 247.5 / 175;
      g.drawImage(pistolSheet, (aimCell().col >= 2 && aimCell().col <= 4 ? 3 : aimCell().col === 6 && aimCell().row === 2 ? 5 : aimCell().col) * 192, (aimCell().col >= 2 && aimCell().col <= 4 && aimCell().row <= 1 || aimCell().col >= 5 && aimCell().row === 2 ? 0 : aimCell().col === 1 && aimCell().row === 2 ? 1 : aimCell().row) * 187, 192, 187, 400 - 96 * s, 450 - 187 * s, 192 * s, 187 * s);
    } else if (pistolFallback.complete && pistolFallback.naturalWidth) {
      g.drawImage(pistolFallback, 272.7142857, 202.5, 254.5714286, 247.5);
    }
  }
  if (z.hp > 0 && !c.end) {
    let p = targetGeometry.points[selectedRegion],
      mx = a.x + (p[1] - 48) * a.s,
      my = a.y + p[2] * a.s;
    g.strokeStyle = '#ffda68';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(mx, my, 9, 0, Math.PI * 2);
    g.stroke();
    g.font = 'bold 14px sans-serif';
    g.fillStyle = '#fff1bd';
    g.textAlign = 'center';
    g.fillText((c.weapon === 'shotgun' ? 'Alvo' : p[0]) + ' ' + hitChance(z) + '%', mx, my - 13);
  }
  if (c.hurt > 0) {
    g.fillStyle = 'rgba(180,20,15,.28)';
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
  g.fillText((c.charge >= 1 ? 'TÁTICO ×0,1' : 'Recuperando') + ' | Ameaça ' + c.threat, 400, 51);
  g.fillStyle = '#10130ddd';
  g.fillRect(225, 405, 350, 35);
  g.fillStyle = '#fff';
  g.fillText(c.log, 400, 427);
  if (c.end) {
    g.fillStyle = '#000b';
    g.fillRect(0, 0, 800, 450);
    g.fillStyle = '#fff';
    g.font = 'bold 34px serif';
    g.fillText(c.end, 400, 210);
    g.font = '16px sans-serif';
    g.fillText('Reiniciar para testar novamente', 400, 240);
  }
  msg.textContent = 'V0.0.111 • A disparar / B trocar inimigo';
}
