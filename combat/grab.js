// The track and scoring zones use the same boundaries from the meter artwork.
const grabTiming = { intro: .8, lead: .4, pass: 1.5, result: .65 };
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
  sound('grab');
  z.charge = 0;
  c.grab = { id: z.id, time: -grabTiming.intro, result: '', elapsed: 0 };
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
    if (Math.abs(q.time) < 1e-9) q.time = 0;
    if (q.time + 1e-9 >= grabTiming.lead + 2 * grabTiming.pass) q.result = 'miss';
    return;
  }
  if (!q.elapsed && q.result !== 'miss') sound('impact',0,q.result==='kick'?1:.6);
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

function drawGrab(c) {
  if(sortie)return verticalGrab(c);
  const q = c.grab;
  if (q.time < 0) return drawGrabApproach(c, q);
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

const grabStrip = new Image();
grabStrip.src = 'assets/enemies/villager_grab_v120.webp';

function drawGrabAttacker(z, t) {
  const a = enemyGeometry(z);
  const rush = ease((t - .30) / .30);
  const contact = ease((t - .60) / .20);
  const x = a.x + (334 - a.x) * rush + 30 * contact;
  const size = 134 * a.s * (1 + .47 * rush + .37 * contact);
  const top = a.y + 10 * a.s - 43 * rush - 16 * contact;
  const frame = t < .30 ? 0 : t < .60 ? 1 : 2;
  if (reactionReady(grabStrip,864,288)) {
    g.drawImage(grabStrip, frame * 288, 0, 288, 288, x-size/2, top, size, size);
  } else {
    drawVillager({x, y:top-10*a.s, s:size/134},0,false);
  }
}

function drawGrabApproach(c, q) {
  gamePanel.dataset.scene = 'approach';
  const t = q.time + grabTiming.intro;
  const contact = ease((t - .60) / .20);
  const zoom = 1 + .12 * contact;
  const shake = 3 * Math.sin(contact * Math.PI * 2);
  g.save();
  g.translate(400 + shake, 200 - shake * .5);
  g.scale(zoom, zoom);
  g.translate(-400,-200);
  renderBattle(c,0,q);
  g.restore();
  if (contact > 0) {
    g.save();
    const shade = g.createRadialGradient(370,160,80,370,160,445);
    shade.addColorStop(0,'rgba(10,5,2,0)');
    shade.addColorStop(1,'rgba(10,5,2,.85)');
    g.globalAlpha = contact;
    g.fillStyle = shade;
    g.fillRect(0,0,800,450);
    g.restore();
  }
}
