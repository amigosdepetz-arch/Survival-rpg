const villagerWalk = new Image();
villagerWalk.src = 'assets/enemies/villager_walk_v097.webp';
const villager = new Image();
villager.src = 'assets/enemies/villager_idle_v097.webp'; // Eight equally spaced poses; phase follows the projected approach distance.
const villagerFrameCount = 8,
  villagerFrameW = 96,
  villagerFrameH = 144;
const villagerCycleDistance = 11.5;

function villagerFrame(q, phaseOffset = 0) {
  return (Math.floor(Math.max(0, Math.min(1, q)) * 230 / villagerCycleDistance * villagerFrameCount) + phaseOffset) % villagerFrameCount;
}

function drawVillager(a, q, moving, phaseOffset = 0) {
  const scale = a.s,
    px = a.x - 48 * scale,
    py = a.y + 4 * scale;
  if (moving && villagerWalk.complete && villagerWalk.naturalWidth === 768 && villagerWalk.naturalHeight === 144) {
    g.drawImage(villagerWalk, villagerFrame(q, phaseOffset) * villagerFrameW, 0, villagerFrameW, villagerFrameH, px, py, 96 * scale, 144 * scale);
    return true;
  }
  if (villager.complete && villager.naturalWidth === 96 && villager.naturalHeight === 144) {
    g.drawImage(villager, px, py, 96 * scale, 144 * scale);
    return true;
  }
  return false;
}
const axeWalk = new Image(),
  axeReady = new Image();
axeWalk.src = 'assets/enemies/villager_axe_walk_v098.webp';
axeReady.src = 'assets/enemies/villager_axe_ready_v098.webp';
const axeFrameW = 112,
  axeFrameH = 152;
// Apply an identical palette correction to every axe pose, keeping the source
// atlas, cell dimensions, silhouettes and movement timing intact.
const enemyPalette = new WeakMap();
const clampUnit = n => Math.max(0, Math.min(1, n));

function gradeAxeColor(r, g, b) {
  const l = .2126 * r + .7152 * g + .0722 * b;
  const warm = clampUnit((r - g - 8) / 35) * clampUnit((g - b - 4) / 25) * clampUnit((l - 65) / 50);
  const channel = c => ((l + (c - l) * 1.25 - 128) * 1.18 + 128) * .94 + warm * 24;
  return [channel(r), channel(g), channel(b)];
}

function harmonizeEnemy(img, grade) {
  if (enemyPalette.has(img)) return enemyPalette.get(img);
  try {
    const cv = document.createElement('canvas');
    cv.width = img.naturalWidth;
    cv.height = img.naturalHeight;
    const ctx = cv.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, cv.width, cv.height),
      p = data.data;
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      const [r, g, b] = grade(p[i], p[i + 1], p[i + 2]);
      p[i] = r;
      p[i + 1] = g;
      p[i + 2] = b;
    }
    ctx.putImageData(data, 0, 0);
    enemyPalette.set(img, cv);
    return cv;
  } catch {
    enemyPalette.set(img, img);
    return img;
  }
}

function drawAxeVillager(a, q, moving, phaseOffset = 0) {
  const scale = a.s,
    px = a.x - 56 * scale,
    py = a.y - 4 * scale;
  if (moving && axeWalk.complete && axeWalk.naturalWidth === 896 && axeWalk.naturalHeight === 152) {
    g.drawImage(harmonizeEnemy(axeWalk, gradeAxeColor), villagerFrame(q, phaseOffset) * axeFrameW, 0, axeFrameW, axeFrameH, px, py, axeFrameW * scale, axeFrameH * scale);
    return true;
  }
  if (axeReady.complete && axeReady.naturalWidth === 112 && axeReady.naturalHeight === 152) {
    g.drawImage(harmonizeEnemy(axeReady, gradeAxeColor), px, py, axeFrameW * scale, axeFrameH * scale);
    return true;
  }
  return false;
}
// V0.0.102: pitchfork carrier, same body height and contact baseline as the axe carrier.
const forkWalk = new Image(),
  forkReady = new Image();
forkWalk.src = 'assets/enemies/villager_fork_walk_v101.webp';
forkReady.src = 'assets/enemies/villager_fork_ready_v101.webp';
const forkFrameW = 136,
  forkFrameH = 152;

function gradeForkColor(r, g, b) {
  const l = .2126 * r + .7152 * g + .0722 * b;
  const channel = c => ((l + (c - l) * 1.20 - 128) * 1.04 + 128) * 1.03;
  return [channel(r), channel(g), channel(b)];
}

function drawForkVillager(a, q, moving, phaseOffset = 0) {
  const scale = a.s,
    px = a.x - 68 * scale,
    py = a.y - 4 * scale;
  if (moving && forkWalk.complete && forkWalk.naturalWidth === 1088 && forkWalk.naturalHeight === 152) {
    g.drawImage(harmonizeEnemy(forkWalk, gradeForkColor), villagerFrame(q, phaseOffset) * forkFrameW, 0, forkFrameW, forkFrameH, px, py, forkFrameW * scale, forkFrameH * scale);
    return true;
  }
  if (forkReady.complete && forkReady.naturalWidth === 136 && forkReady.naturalHeight === 152) {
    g.drawImage(harmonizeEnemy(forkReady, gradeForkColor), px, py, forkFrameW * scale, forkFrameH * scale);
    return true;
  }
  return false;
}
const forkAttack = new Image(),
  axeAttack = new Image();
forkAttack.src = 'assets/enemies/villager_fork_attack_v105.webp';
axeAttack.src = 'assets/enemies/villager_axe_attack_v105.webp';

function attackAssetReady(kind) {
  const img = kind === 'fork' ? forkAttack : kind === 'axe' ? axeAttack : null;
  const w = kind === 'fork' ? 136 : 112;
  return !!(img && img.complete && img.naturalWidth === w * 6 && img.naturalHeight === 152);
}

function drawAttack(z, a, frame) {
  if (frame < 0 || !attackAssetReady(z.kind)) return false;
  const fork = z.kind === 'fork',
    img = fork ? forkAttack : axeAttack,
    w = fork ? 136 : 112,
    scale = a.s;
  g.drawImage(harmonizeEnemy(img, fork ? gradeForkColor : gradeAxeColor), w * frame, 0, w, 152, a.x - w * .5 * scale, a.y - 4 * scale, w * scale, 152 * scale);
  return true;
}

function drawEnemy(z, a, q, moving) {
  if (fallReady(z)) return drawFall(z, a);
  if (drawAttack(z, a, attackFrame(z))) return true;
  if (z.kind === 'fork') return drawForkVillager(a, q, moving, z.phaseOffset);
  if (z.kind === 'axe') return drawAxeVillager(a, q, moving, z.phaseOffset);
  return drawVillager(a, q, moving, z.phaseOffset);
}

function drawShotgun(c, z) {
  if (c.weapon !== 'shotgun' && c.shotgunFlash <= 0 || !shotgun.complete || shotgun.naturalWidth !== 864 || shotgun.naturalHeight !== 400) return false;
  const fired = c.shotgunFlash > 0,
    col = fired ? c.shotgunDir : shotgunColumn(z),
    row = fired ? 1 : 0,
    w = 288,
    h = 200,
    s = 247.5 / 175;
  g.drawImage(shotgun, col * w, row * h, w, h, 400 - w * s / 2, 450 - h * s, w * s, h * s);
  return true;
}

const fallSheet = new Image();
fallSheet.src = 'assets/enemies/villager_fall_v113.webp';

function fallReady(z) {
  return z.fall && fallSheet.complete && fallSheet.naturalWidth === 1440 && fallSheet.naturalHeight === 152;
}

function drawFall(z, a) {
  g.save();
  g.translate(a.x, a.y);
  g.scale(z.fall.mirror ? -a.s : a.s, a.s);
  g.drawImage(fallSheet, fallFrame(z.fall) * 160, 0, 160, 152, -80, -4, 160, 152);
  g.restore();
}

const deathSheet = new Image();
deathSheet.src = 'assets/enemies/villager_death_v114.webp';
const deathStarts = [0, .15, .32, .54, .70, .85];
const deathDuration = 1.25;

function drawDeath(z, a) {
  if (!deathSheet.complete || deathSheet.naturalWidth !== 960 || deathSheet.naturalHeight !== 152) return;
  const frame = deathStarts.findLastIndex(start => z.death.t >= start);
  g.save();
  g.translate(a.x, a.y);
  g.scale(z.death.mirror ? -a.s : a.s, a.s);
  g.drawImage(deathSheet, frame * 160, 0, 160, 152, -80, -4, 160, 152);
  g.restore();
}
