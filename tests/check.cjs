const {
  run,
  math,
  elements,
  assert,
  resetDraw,
  getCalls,
  getLabels
} = require('./harness.cjs');
const snapshot = () => JSON.parse(run("JSON.stringify(battleState)"));

function near(a, b) {
  assert(Math.abs(a - b) < 1e-7, a + " != " + b);
}
run("battleState=createBattle();encounterAt=0");
let c = snapshot();
assert.equal(c.threat, 6);
assert.equal(c.enemies.length, 3);
assert(run("enemyClasses.unarmed.moveSpeed>enemyClasses.axe.moveSpeed && enemyClasses.axe.moveSpeed>enemyClasses.fork.moveSpeed"));
run("cycleTarget()");
assert.equal(snapshot().target, 1);
run("cycleTarget()");
assert.equal(snapshot().target, 2);
run("cycleTarget()");
assert.equal(snapshot().target, 0);
run("selectedRegion=4;fireWeapon()");
c = snapshot();
assert.equal(c.ammo, 23);
assert.equal(c.charge, 0);
assert.equal(c.enemies[0].hp, 45);
assert.equal(c.enemies[0].slow, .65);
assert.equal(c.enemies[0].fall.down, false);
run("battleState=createBattle(); tickBattle(850)");
let now = 850;

function advance(seconds) {
  for (let i = 0; i < Math.round(seconds * 20); i++) {
    now += 50;
    resetDraw();
    run("tickBattle(" + now + ")");
  }
}
// Existing cycle checks express durations in enemy time while ready.
function advanceReady(seconds) {
  assert.equal(snapshot().charge, 1);
  advance(seconds * 10);
}
advanceReady(13);
c = snapshot();
assert(c.enemies.every(e => e.charge === 0));
advanceReady(1);
c = snapshot();
near(c.enemies[0].d, 0);
run("battleState.enemies[0].stun=3"); // Keep this arrival check independent of the grab pause.
assert(c.enemies[1].d > 2);
assert(c.enemies[2].d > 1);
advanceReady(.75);
assert(getCalls().some(c => c[0]?.endsWith('villager_axe_attack_v105.webp')));
advanceReady(.25);
c = snapshot();
near(c.enemies[2].d, 1);
assert(c.enemies[1].d > 2);
advanceReady(.75);
assert(getCalls().some(c => c[0]?.endsWith('villager_fork_attack_v105.webp')));
advanceReady(.25);
c = snapshot();
near(c.enemies[1].d, 2);
near(c.enemies[2].charge, 1 / 1.6);
assert.equal(c.enemies[2].attack, null);
assert(getLabels().some(l => l.includes('Ameaça 6')));
console.log('PASS: 14/15/16s and preserved charge/attack preparation');
// Isolate each enemy and exercise exact cycle timings, no damage before impact, repeated hit once per cycle.
for (const kind of ['fork', 'axe']) {
  const strikeDamage = kind === 'fork' ? 25 : 35;
  run("battleState=createBattle(); battleState.enemies.forEach(z=>{z.hp=z.kind==='" + kind + "'?z.maxHp:0;z.d=enemyClasses[z.kind].attackReach;}); encounterAt=0; battleState.target=battleState.enemies.findIndex(z=>z.kind==='" + kind + "');battleState.last=850;");
  now = 850;
  let i = kind === 'fork' ? 1 : 2,
    reach = kind === 'fork' ? 2 : 1,
    contact = kind === 'fork' ? .6 : .35;
  advanceReady(1.45);
  c = snapshot();
  assert(c.enemies[i].charge > 0 && c.enemies[i].charge < 1);
  assert.equal(c.hp, 100);
  advanceReady(.2);
  c = snapshot();
  assert(c.enemies[i].attack);
  assert.equal(c.hp, 100);
  advanceReady(.25);
  c = snapshot();
  assert.equal(c.hp, 100);
  assert(run("visibleDistance(battleState.enemies[" + i + "])") < reach);
  advanceReady(.2);
  c = snapshot();
  assert.equal(c.hp, 100 - strikeDamage);
  assert.equal(c.enemies[i].charge, 0);
  near(c.enemies[i].d, reach);
  near(run("visibleDistance(battleState.enemies[" + i + "])"), contact);
  assert.equal(run("attackFrame(battleState.enemies[" + i + "])"), 4);
  assert(getCalls().some(a => a[0]?.endsWith('villager_' + kind + '_attack_v105.webp') && a[1] === (kind === 'fork' ? 136 : 112) * 4));
  advanceReady(.25);
  c = snapshot();
  assert.equal(c.hp, 100 - strikeDamage);
  assert(run("visibleDistance(battleState.enemies[" + i + "])") > contact);
  advanceReady(.4);
  c = snapshot();
  near(run("visibleDistance(battleState.enemies[" + i + "])"), reach);
  assert.equal(c.enemies[i].attack, null);
  advanceReady(2.2);
  assert.equal(snapshot().hp, 100 - 2 * strikeDamage);
  console.log('PASS:', kind, 'lunge, one timed impact, recovery, repeated cycle');
}
// An anatomical interrupt during the forward motion must cancel the pending hit and return smoothly.
run("battleState=createBattle();battleState.enemies.forEach(z=>{z.hp=z.kind==='fork'?z.maxHp:0;z.d=enemyClasses[z.kind].attackReach;}); battleState.target=1;battleState.last=850;");
now = 850;
advanceReady(1.8);
let before = run("visibleDistance(battleState.enemies[1])");
assert(before < 2);
assert.equal(snapshot().hp, 100);
run("selectedRegion=1;fireWeapon()");
assert(snapshot().enemies[1].attack.cancelled);
near(run("visibleDistance(battleState.enemies[1])"), before);
advance(.35);
near(run("visibleDistance(battleState.enemies[1])"), 2);
assert.equal(snapshot().hp, 100);
assert.equal(snapshot().enemies[1].attack, null);
assert.equal(snapshot().enemies[1].charge, 0);
assert(snapshot().enemies[1].stun > 0);
assert(run("enemyPoints(battleState.enemies[1]).length===8"));
console.log('PASS: interruption, no damage, smooth return, target landmarks');
// V shotgun: switching does not alter ATB, pistol ammo or target.
run("battleState=createBattle();encounterAt=0;battleState.last=850;battleState.target=1;battleState.charge=.4;switchWeapon()");
c = snapshot();
assert.equal(c.weapon, 'shotgun');
assert.equal(c.charge, .4);
assert.equal(c.target, 1);
assert.equal(c.ammo, 24);
assert.equal(c.shotgunAmmo, 3);
assert.equal(elements['#weaponSwitch'].textContent, 'Usar Pistola');
assert.equal(elements['#weaponSwitch'].hidden, false);
run("fireWeapon()");
assert.equal(snapshot().shotgunAmmo, 3);
run("battleState.charge=1;battleState.enemies[0].d=0;battleState.enemies[0].charge=.65;battleState.enemies[2].d=2.3;fireWeapon()");
c = snapshot();
assert.equal(c.enemies[1].hp, 0);
assert.equal(c.enemies[0].charge, 0);
assert.equal(c.enemies[0].hp, 60);
assert.equal(c.enemies[2].d, 2.3);
assert.equal(c.enemies[2].charge, 0);
assert.equal(c.enemies[2].hp, 100);
assert.equal(c.target, 2);
assert.equal(c.ammo, 24);
assert.equal(c.shotgunAmmo, 2);
assert.equal(c.charge, 0);
assert.equal(c.shotgunDir, 1);
now = 850;
advance(.05);
assert(getCalls().some(a => a[0]?.endsWith('shotgun_combat_forward_v107.webp') && a[1] === 288 && a[2] === 200), 'shotgun flash stays at previous target');
advance(.25);
assert(getCalls().some(a => a[0]?.endsWith('shotgun_combat_forward_v107.webp') && a[1] === 576 && a[2] === 0), 'right-side ready after flash');
run("switchWeapon()");
assert.equal(snapshot().weapon, 'pistol');
assert(snapshot().charge > 0 && snapshot().charge < 1);
run("battleState.charge=1;selectedRegion=3;fireWeapon()");
c = snapshot();
assert.equal(c.ammo, 23);
assert.equal(c.shotgunAmmo, 2);
assert.equal(c.enemies[2].hp, 75);
console.log('PASS: weapon switch during recovery, magazine separation, shotgun elimination, charge reset, aiming flash direction');
// Unlanded committed fork swing is interrupted by shotgun aimed at another enemy.
run("battleState=createBattle();battleState.weapon='shotgun';battleState.target=0;battleState.enemies[1].d=2;battleState.enemies[1].charge=1;battleState.enemies[1].attack={t:.2,hit:false};battleState.enemies[2].d=3;battleState.last=850;");
run("fireWeapon()");
c = snapshot();
assert.equal(c.enemies[0].hp, 0);
assert(c.enemies[1].attack.cancelled);
assert.equal(c.enemies[1].charge, 0);
assert.equal(c.enemies[2].d, 3);
now = 850;
advance(.5);
assert.equal(snapshot().hp, 100);
near(run("visibleDistance(battleState.enemies[1])"), 2);
run("battleState.shotgunAmmo=0;battleState.charge=1;fireWeapon()");
c = snapshot();
assert.equal(c.shotgunAmmo, 0);
assert.equal(c.enemies[1].hp, 80);
run("switchWeapon()");
assert.equal(snapshot().weapon, 'pistol');
run("resetEncounter()");
assert.equal(elements['#weaponSwitch'].hidden, true);
assert.equal(run("battleState"), null);
console.log('PASS: shotgun cancel before hit, empty weapon, reset and hide button');
run('frame(1000); keys.ArrowRight=true; frame(1016)');
assert(run('x>clearingStart.x && valid(x,y)'));
run('keys={ArrowLeft:true};for(let i=0;i<140 && !inVillage;i++) frame(1032+16*i)');
assert(run('inVillage && x===villageStart.x && encounterAt===null && !bagButton.hidden'));
elements['#bag'].onclick();
run('frame(last+16); useSupply(kit,4)');
assert(run('kit.bagOpen && kit.ammo===30 && x===villageStart.x'));
elements.canvas.getBoundingClientRect=()=>({left:0,top:0,width:800,height:450});
elements.canvas.onclick({clientX:726,clientY:29});
assert(run('!kit.bagOpen'));
// Follow the forest trail, cross the bridge, then approach the well from the west.
let clock=run('last')+16;
for(const [tx,ty] of [[119,769],[148,680],[227,612],[312,563],[390,532],
  [490,518],[596,499],[680,444],[815,414],[915,504],[966,511]]) {
  run(`for(let i=0;i<150 && encounterAt===null;i++){
    const gap=Math.hypot(${tx}-x,${ty}-y);
    if(gap<5) break;
    dx=(${tx}-x)/gap;dy=(${ty}-y)/gap;
    frame(${clock}+16*i);
  }`);
  clock=run('last')+16;
  assert(run(`encounterAt!==null || Math.hypot(${tx}-x,${ty}-y)<6`),
    'Blocked toward '+[tx,ty]+' at '+run('[x,y]'));
}
assert(run('Math.hypot(x-966,y-511)<30'));
assert(run('!valid(480,630) && !valid(990,440) && !valid(750,599) && valid(490,518)'));
assert(run('encounterAt===null && inVillage && valid(966,511)'));
run('x=172; y=848; dx=0; dy=1; for(let i=0;i<70 && inVillage;i++) frame(last+16)');
assert(run('!inVillage && valid(x,y) && kit.ammo===30'));
run('dy=1;for(let i=0;i<54;i++) frame(last+16);dy=0;dx=1;for(let i=0;i<400 && encounterAt===null;i++)frame(last+16)');
assert(run("encounterAt!==null && Math.hypot(x-1430,y-510)<48"));
run("frame(encounterAt+850)");
assert(run('battleState.wave===1 && battleState.enemies.length===2 && battleState.ammo===30 && battleState.stock[4]===0'));
elements['#reset'].onclick();
assert(run('!inVillage && x===clearingStart.x && y===clearingStart.y && kit.ammo===24 && encounterAt===null'));
console.log('PASS: exploration, map trigger, encounter and reset');

// Check paths against the working tree, independently of the mocked images.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const names = new Set();
const images = new Set();
for (const [,file] of page.matchAll(/(?:src|href)="([^"?]+)/g)) {
  const source = fs.readFileSync(path.join(root,file),'utf8');
  if (!file.endsWith('.js')) continue;
  for (const [,name] of source.matchAll(/^function (\w+)\(/gm)) {
    assert(!names.has(name), 'Duplicate global function '+name);
    names.add(name);
  }
  for (const [,id] of source.matchAll(/querySelector\(['"]#([\w-]+)['"]\)/g)) {
    assert(page.includes('id="'+id+'"'), 'Missing DOM id '+id);
  }
  for (const [,asset] of source.matchAll(/['"](assets\/[^'"]+\.webp)['"]/g)) {
    const bytes = fs.readFileSync(path.join(root,asset));
    assert.equal(bytes.toString('ascii',8,12),'WEBP',asset);
    images.add(asset);
  }
}
assert(images.size>0);
console.log('PASS: scripts, controls, '+images.size+' WebP assets');

// Anatomical navigation in screen space, with a frontal, moving enemy.
function aimStep(region, u, v) {
  return run(`selectedRegion=${region};selectTarget(0,0,0);selectTarget(${u},${v},1);selectedRegion`);
}
for (const [start,u,v,expected] of [
  [3,0,-1,0],[0,0,1,3],[0,.2,1,3],[0,-.2,1,3],
  [3,-1,0,1],[1,1,0,3],[3,1,0,2],[2,-1,0,3],
  [3,-1,1,4],[3,1,1,5],[3,0,1,5],
  [4,0,1,6],[6,0,-1,4],[4,0,-1,3],
  [5,0,1,7],[7,0,-1,5],[5,0,-1,3],
  [6,1,0,7],[7,-1,0,6],[0,0,-1,0],[6,0,1,6],[7,0,1,7]
]) assert.equal(aimStep(start,u,v),expected);
for (let start=0;start<8;start++) {
  const found=new Set([start]);
  for (const region of found) {
    for (const [u,v] of [[0,1],[0,-1],[1,0],[-1,0]]) {
      const next=aimStep(region,u,v);
      assert(Number.isInteger(next) && next>=0 && next<8);
      found.add(next);
    }
  }
  assert.equal(found.size,8);
}
assert.equal(aimStep(0,0,.2),0);
assert.equal(aimStep(0,0,1),3);
assert.equal(run('selectTarget(0,1,330);selectedRegion'),3);
assert.equal(run('selectTarget(0,1,331);selectedRegion'),5);
assert.equal(run('selectTarget(0,0,332);selectTarget(0,-1,333);selectedRegion'),3);
run('battleState=createBattle(); selectedRegion=0; cycleTarget()');
assert.equal(run('selectedRegion'),3);
for(const kind of ['axe','fork']){
  run(`const active_${kind}=battleState.enemies.find(z=>z.kind==='${kind}');active_${kind}.attack={t:.5,hit:true}`);
  assert.equal(aimStep(0,0,1),3);
  near(run(`aimPoint(active_${kind}).y`),run(`enemyGeometry(active_${kind}).y + enemyPoints(active_${kind})[3][2] * enemyGeometry(active_${kind}).s`));
}
console.log('PASS: eight connected regions, return to torso, dead zone, repeat and attack poses');

// Class stats, regional damage and the exact hit/miss boundary.
run('battleState=createBattle()');
assert.deepEqual(snapshot().enemies.map(z => [z.hp, z.maxHp]), [[60,60],[80,80],[100,100]]);
run('battleState.enemies[0].d=0; updateEnemy(battleState,battleState.enemies[0],1.6)');
assert(snapshot().grab);
run('pressGrab(battleState);advanceCombat(battleState,4.2);advanceCombat(battleState,.65)');
assert.equal(snapshot().hp, 85);
for (const [region, damage] of [100,15,15,25,15,15,10,10].entries()) {
  math.random = () => 0;
  run('battleState=createBattle(); battleState.target=2; selectedRegion='+region+'; battleState.enemies[2].d=2');
  assert.equal(run('hitChance(battleState.enemies[2])'), [25,65,65,95,75,75,50,50][region]);
  run('fireWeapon()');
  assert.equal(snapshot().enemies[2].hp, 100 - damage);
}
for (const [distance, chance] of [[4,15],[2,25],[0,35]]) {
  run('battleState=createBattle(); selectedRegion=0; battleState.enemies[0].d='+distance);
  assert.equal(run('hitChance(battleState.enemies[0])'), chance);
  math.random = () => chance / 100;
  run('fireWeapon()');
  assert.equal(snapshot().enemies[0].hp, 60);
  assert.equal(snapshot().ammo, 23);
  assert.equal(snapshot().charge, 0);
  math.random = () => (chance - .01) / 100;
  run('battleState.charge=1;fireWeapon()');
  assert.equal(snapshot().target, 1);
}
math.random = () => .1499;
run('battleState=createBattle()');
for (let i=0; i<3; i++) run('battleState.charge=1;selectedRegion=0;fireWeapon()');
assert.equal(snapshot().end, 'VITÓRIA');
assert.equal(snapshot().ammo, 21);
console.log('PASS: class stats, pistol damage, headshot thresholds and victory');

// Timing through the same frame and input handlers as the mobile game.
run("resetEncounter(); encounterAt=0; battleState=createBattle(); tickBattle(850); keys.ArrowDown=true");
now = 850;
advance(.05);
assert.equal(run('selectedRegion'), 5);
advance(.35);
assert.equal(run('selectedRegion'), 7);
run('keys.ArrowDown=false');
advance(.6);
near(snapshot().enemies[0].d, 4 - .1 * 4 / 14);
assert(getLabels().some(l => l.includes('TÁTICO')));
const touch = { preventDefault() {} };
elements['#b'].onpointerdown(touch);
elements['#weaponSwitch'].onclick();
assert.equal(snapshot().target, 1);
assert.equal(snapshot().weapon, 'shotgun');
assert.equal(snapshot().charge, 1);
elements['#a'].onpointerdown(touch);
assert.equal(snapshot().charge, 0);
advance(2);
near(snapshot().enemies[0].d, 4 - 2.1 * 4 / 14);
assert.equal(snapshot().charge, 1);
advance(1);
near(snapshot().enemies[0].d, 4 - 2.2 * 4 / 14);
run('battleState.charge=.99; battleState.enemies[2].attack={t:.1,hit:false}');
advance(.05);
near(snapshot().enemies[2].attack.t, .123);
math.random = () => .999;
run('switchWeapon(); selectedRegion=0; fireWeapon()');
assert.equal(snapshot().charge, 0);
advance(.05);
near(snapshot().enemies[2].attack.t, .173);
console.log('PASS: tactical time, controls, full-speed recovery, split frame and missed shot');

// Inspect the actual sprite crop, at every region and across both lunges.
run('resetEncounter(); battleState=createBattle()');
const poses = new Set();
for (let i=0;i<3;i++) {
  for (let step=0;step<=(i===0?40:60);step++) {
    run(`{
      const b=battleState, z=b.enemies[${i}], stats=enemyClasses[z.kind];
      b.target=z.id;
      z.d=4-(4-stats.attackReach)*Math.min(1,${step}/40);
      z.attack=${step}>40?{t:(${step}-40)*stats.swingSeconds/20}:null;
    }`);
    const samples=[];
    for (let region=0;region<8;region++) {
      resetDraw();
      const y=run(`selectedRegion=${region};renderBattle(battleState,1000);aimPoint(battleState.enemies[${i}]).y`);
      const [,x0,y0,w,h]=getCalls().find(a=>a[0]?.endsWith('aim64.webp'));
      assert.equal(w,192);
      assert.equal(h,187);
      assert.equal(x0,[1,3,5][i]*192);
      assert.equal(y0%187,0);
      assert(y0>=0 && y0<=4*187);
      samples.push({y,y0});
      poses.add(1+x0/192+7*y0/187);
    }
    samples.sort((a,b)=>a.y-b.y);
    assert(samples.every((s,k)=>!k || s.y0>=samples[k-1].y0));
  }
}
assert.deepEqual([...poses].sort((a,b)=>a-b),[2,4,6,9,11,13,16,18,20,23,25,27,30,32,34]);
console.log('PASS: 15 pistol poses across 1,304 aim samples');
