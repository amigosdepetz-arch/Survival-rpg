// The track and scoring zones use the same boundaries from the meter artwork.
const grabTiming = { lead: .4, pass: 1.5, result: .65 };
const grabTrack = [153, 748, 977, 1197, 1430, 2023];
const grabArt = {};
for (const [name, src] of Object.entries({
  hold: 'assets/grab/hold.webp', meter: 'assets/grab/meter.webp',
  miss: 'assets/grab/miss.webp', push: 'assets/grab/push.webp', kick: 'assets/grab/kick.webp'
})) {
  grabArt[name] = new Image();
  grabArt[name].src = src;
}

function beginGrab(c, z) {
  z.charge = 0;
  c.grab = { id: z.id, time: 0, result: '', elapsed: 0 };
}

function grabCursor(q) {
  const pass = Math.max(0, (q.time - grabTiming.lead) / grabTiming.pass);
  return grabTrack[0] + (1 - Math.abs(1 - pass)) * (grabTrack[5] - grabTrack[0]);
}

function pressGrab(c) {
  const q = c.grab;
  if (!q || q.result || q.time < grabTiming.lead) return;
  const y = grabCursor(q);
  q.result = y >= grabTrack[2] && y < grabTrack[3] ? 'kick' :
    y >= grabTrack[1] && y < grabTrack[4] ? 'push' : 'miss';
}

function advanceGrab(c, dt) {
  const q = c.grab;
  if (!q.result) {
    q.time += dt;
    if (q.time + 1e-9 >= grabTiming.lead + 2 * grabTiming.pass) q.result = 'miss';
    return;
  }
  q.elapsed += dt;
  if (q.elapsed + 1e-9 < grabTiming.result) return;
  const z = c.enemies[q.id];
  c.grab = null;
  if (q.result === 'miss') {
    hitLeon(c, enemyClasses[z.kind]);
    return;
  }
  const perfect = q.result === 'kick';
  startFall(z, perfect ? 6 : 4);
  c.log = perfect ? 'Chute perfeito!' : 'Escapou!';
  if (perfect) {
    for (const other of c.enemies) {
      if (other === z || other.hp <= 0 || other.fall || visibleDistance(other) > 2) continue;
      interruptAttack(other);
      other.stun = Math.max(other.stun, 1);
    }
  }
}

function drawGrab(q) {
  const scene = q.result || 'hold', art = grabArt[scene];
  gamePanel.dataset.scene = q.result ? 'result' : 'hold';
  g.save();
  g.fillStyle = '#17130e';
  g.fillRect(0,0,800,450);
  if (art.complete && art.naturalWidth) g.drawImage(art,0,0,800,450);
  g.textAlign = 'center';
  g.font = 'bold 17px sans-serif';
  if (!q.result) {
    // Keep the track clear of the touch button and reset control.
    const y = pixel => 42 + 352 * pixel / 2176;
    if (grabArt.meter.complete && grabArt.meter.naturalWidth) {
      g.drawImage(grabArt.meter, 617,42,52,352);
    } else {
      ['#b31a22','#f9c129','#19c326','#f9c129','#b31a22'].forEach((color,i) => {
        g.fillStyle = color;
        g.fillRect(632,y(grabTrack[i]),22,y(grabTrack[i+1])-y(grabTrack[i]));
      });
    }
    const line = Math.round(y(grabCursor(q)));
    g.fillStyle = '#150f09';
    g.fillRect(607,line-4,72,9);
    g.fillStyle = '#fffcec';
    g.fillRect(609,line-2,68,5);
  } else if (q.elapsed < .12) {
    g.fillStyle = q.result === 'miss' ? '#b213134a' : '#ffe7b549';
    g.fillRect(0,0,800,450);
  }
  const labels = {hold:'Aperte A na faixa verde', miss:'Golpe recebido  −15 PV', push:'Escapou!', kick:'Contra-ataque perfeito!'};
  g.fillStyle = '#140f0bea';
  g.fillRect(268,397,264,36);
  g.fillStyle = scene === 'miss' ? '#ffada2' : '#ffdf9e';
  g.fillText(labels[scene],400,421);
  g.restore();
}
