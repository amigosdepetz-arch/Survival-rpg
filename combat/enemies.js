// V104: stronger perspective, with scale and ground contact sharing the same projection; keep lateral lanes.
// The board distance remains at weapon reach; only the attack animation changes apparent depth.
const impactFraction = .43,
  returnFraction = .62;

function ease(t) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

function lunge(z) {
  if (z.death) return z.death.reach;
  if (z.fall) return z.fall.reach * (1 - ease(z.fall.t / fallTiming.descent));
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

// Foot lines measured on the 800 x 450 backgrounds, below the gate or back wall.
const battleFloor={
  farm:{far:255,scale:.93},
  graves:{far:273,scale:.97},
  warden:{far:263,scale:1.16}
};
function enemyGeometry(z) {
  if(z.ranged)return {x:z.lane<0?169:618,y:146,s:.91};
  if(sortie&&!z.boss){
    const q=Math.max(0,Math.min(1,(4-visibleDistance(z))/4)),p=q*(1.65-.65*q);
    const s=.93+1.43*p,far=[253,238,254][sortie.stage];
    return {x:400+z.lane*(91+114*q)*(1-.28*lunge(z)),y:far+p*(422-far)-144*s,s};
  }
  const q = Math.max(0, Math.min(1, (4 - visibleDistance(z)) / 4)),
    p = q * (1.65 - .65 * q),
    floor=battleFloor[z.arena],
    start=floor?.scale ?? .78,
    feet=floor?.far ?? 192.32,
    s=start+(2.36-start)*p;
  return {
    x: 400 + z.lane * (80 + q * 125) * (1 - .28 * lunge(z)),
    y: feet + p * (422.32-feet) - 144 * s,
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
  dropFocus(c,true);
  delete c.recoil;
  if (!c.hurt) sound('hurt');
  if(sortie){p={...p,damage:Math.round(p.damage*difficulty(c))};tally(c).hurt++}
  c.hp = Math.max(0, c.hp - p.damage);
  c.log = 'Leon sofreu ' + p.damage + ' de dano';
  // Damage stacks, but overlapping hits share one visual reaction.
  if (!c.hurt) c.hurt = playerHurtSeconds;
  if (!c.hp) c.end = 'DERROTA';
}

function updateEnemy(c, z, dt) {
  if (z.hp <= 0) return;
  if(z.ranged)return windup(c,z,dt);
  z.hit = Math.max(0, z.hit - dt);
  if (z.fall) return updateFall(z, dt);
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
    z.charge = Math.min(1, z.charge + atbDt*(z.tempo||1) / (z.boss ? (z.hp<=z.maxHp/2?1.25:2.3) : p.attackSeconds));
    if (z.charge >= 1) {
      if (p.swingSeconds) sound('swing');
      if (p.swingSeconds) z.attack = {
        t: 0,
        hit: false
      };else {
        z.charge = 0;
        if (z.kind === 'unarmed') beginGrab(c, z); else hitLeon(c, p);
      }
    }
  }
}

// Frame 4 (zero-based) rests on the ground. Frames 5–8 recover.
const fallTiming = { descent: .56, down: 3, rise: 1, stagger: .8 };

function startFall(z, region) {
  const reach = lunge(z);
  z.attack = null;
  const down = region >= 6;
  // A follow-up shot still deals damage. Never snap a prone body upright.
  if (z.fall?.down || (z.fall && !down)) {
    z.stun = 0;
    return;
  }
  z.stun = 0;
  z.fall = {
    t: 0, reach, down, mirror: region === 5 || region === 7,
    from: z.d, to: Math.min(4, z.d + (down ? 1 : .5))
  };
}

function fallFrame(f) {
  if (!f.down) return f.t < .16 || f.t >= .58 ? 0 : 1;
  const { descent, down, rise } = fallTiming;
  if (f.t < descent) return Math.floor(4 * f.t / descent);
  if (f.t < descent + down) return 4;
  return Math.min(8, 5 + Math.floor(4 * (f.t - descent - down) / rise));
}

function updateFall(z, dt) {
  const f = z.fall;
  const { descent, down, rise, stagger } = fallTiming;
  f.t += dt;
  z.charge = 0;
  z.d = f.from + (f.to - f.from) * ease(f.t / (f.down ? descent : stagger));
  if (f.t + 1e-9 >= (f.down ? descent + down + rise : stagger)) {
    z.fall = null;
    z.stun = 0;
  }
}
