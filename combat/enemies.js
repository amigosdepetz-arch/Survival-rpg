// V104: stronger perspective, with scale and ground contact sharing the same projection; keep lateral lanes.
// The board distance remains at weapon reach; only the attack animation changes apparent depth.
const impactFraction = .43,
  returnFraction = .62;

function ease(t) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

function lunge(z) {
  const a = z.attack,
    p = enemyClasses[z.kind];
  if (!a || !p.swingSeconds) return 0;
  if (a.cancelled) return a.from * (1 - ease(a.t / .30));
  const t = a.t / p.swingSeconds;
  if (t < impactFraction) return ease(t / impactFraction);
  if (t <= returnFraction) return 1;
  return 1 - ease((t - returnFraction) / (1 - returnFraction));
}

function visibleDistance(z) {
  const p = enemyClasses[z.kind];
  return p.swingSeconds ? z.d - (p.attackReach - p.strikeDistance) * lunge(z) : z.d;
}

function enemyGeometry(z) {
  const q = Math.max(0, Math.min(1, (4 - visibleDistance(z)) / 4)),
    p = q * (1.65 - .65 * q),
    s = .78 + 1.58 * p;
  return {
    x: 400 + z.lane * (80 + q * 125) * (1 - .28 * lunge(z)),
    y: 192.32 + p * 230 - 144 * s,
    s
  };
}


function attackFrame(z) {
  const p = enemyClasses[z.kind];
  if (!p.swingSeconds || movementLab) return -1;
  if (z.attack) {
    if (z.attack.cancelled) return 5;
    const t = z.attack.t / p.swingSeconds;
    return t < .12 ? 2 : t < impactFraction ? 3 : t < returnFraction ? 4 : 5;
  }
  if (z.stun > 0) return -1;
  if (z.d > p.attackReach) {
    const remaining = z.d - p.attackReach;
    return remaining > p.prepDistance ? -1 : remaining > p.prepDistance * .5 ? 0 : 1;
  }
  return z.charge < .48 ? 1 : 2;
}

function interruptAttack(z) {
  if (z.attack && !z.attack.cancelled) {
    const from = lunge(z);
    z.attack = {
      cancelled: true,
      t: 0,
      from
    };
  }
  z.charge = 0;
}

function hitLeon(c, p) {
  c.hp = Math.max(0, c.hp - p.damage);
  c.log = 'Leon sofreu ' + p.damage + ' de dano';
  c.hurt = .35;
  if (!c.hp) c.end = 'DERROTA';
}

function updateEnemy(c, z, dt) {
  if (z.hp <= 0) return;
  z.hit = Math.max(0, z.hit - dt);
  const p = enemyClasses[z.kind],
    stunned = z.stun > 0;
  z.stun = Math.max(0, z.stun - dt);
  if (z.attack?.cancelled) {
    z.attack.t += dt;
    if (z.attack.t >= .30) z.attack = null;
    return;
  }
  if (stunned) return;
  if (z.attack) {
    const a = z.attack;
    a.t = Math.min(p.swingSeconds, a.t + dt);
    if (!a.hit && a.t >= p.swingSeconds * impactFraction) {
      a.hit = true;
      z.charge = 0;
      hitLeon(c, p);
    }
    if (a.t >= p.swingSeconds) {
      z.attack = null;
      z.charge = 0;
    }
    return;
  }
  let atbDt = dt;
  if (z.d > p.attackReach) {
    const speed = p.moveSpeed * z.slow,
      remaining = z.d - p.attackReach;
    z.d -= Math.min(remaining, dt * speed);
    atbDt = 0;
    if (z.d - p.attackReach < 1e-9) {
      z.d = p.attackReach;
      atbDt = Math.max(0, dt - remaining / speed);
    }
  }
  if (z.d <= p.attackReach) {
    z.charge = Math.min(1, z.charge + atbDt / p.attackSeconds);
    if (z.charge >= 1) {
      if (p.swingSeconds) z.attack = {
        t: 0,
        hit: false
      };else {
        z.charge = 0;
        hitLeon(c, p);
      }
    }
  }
}
