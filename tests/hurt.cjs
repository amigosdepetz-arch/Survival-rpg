const {run, assert, getCalls, resetDraw} = require('./harness.cjs');
const damageSprite = () => getCalls().find(a=>a[0]?.endsWith('leon_dano.webp'));
run("g.fillRect=function(x,y,w,h){if(String(this.fillStyle).startsWith('rgba(180,20,15,') && w===800 && h===450) this.red=Number(this.fillStyle.slice(15,-1))}");
function tick(now) {
  resetDraw();
  run('g.red=0;tickBattle('+now+')');
}
for (const kind of ['fork','axe','unarmed']) {
  for (const weapon of ['pistol','shotgun']) {
    run(`resetEncounter(); encounterAt=0; battleState=createBattle(); tickBattle(850);
      battleState.weapon='${weapon}';
      {const b=battleState, z=b.enemies.find(e=>e.kind==='${kind}');
       if (z.kind==='unarmed') {
         beginGrab(b,z); b.grab.result='miss'; b.grab.elapsed=grabTiming.result-.01;
       } else {
         z.attack={t:enemyClasses[z.kind].swingSeconds*impactFraction-.0001,hit:false};
       }}`);
    const frames=new Set();
    for(let ms=0;ms<900;ms+=10) {
      tick(860+ms);
      const a=damageSprite();
      assert(a,kind+' '+weapon+' '+ms);
      const red=run('g.red');
      assert(red>=0 && red<=.14);
      if(ms===140) assert(Math.abs(red-.14)<1e-6);
      assert.equal(a[1]/208,ms<160?0:ms<410?1:ms<700?2:3);
      assert.equal(a[2],weapon==='pistol'?0:187);
      assert.equal(a[3],208);
      assert.equal(a[4],187);
      assert.equal(a[6]+a[8],450);
      frames.add(a[1]/208);
      assert.equal(run('battleState.hp'),100-run('enemyClasses.'+kind+'.damage'));
    }
    assert.deepEqual([...frames],[0,1,2,3]);
    tick(1760);
    assert(!damageSprite() && !run('g.red'));
    assert(getCalls().some(a=>a[0]?.endsWith(weapon==='pistol'?'aim64.webp':'shotgun_combat_forward_v107.webp')));
  }
}
run("hitLeon(battleState,enemyClasses.fork);switchWeapon();cycleTarget();fireWeapon()");
assert.equal(run('battleState.ammo'),23);
assert.equal(run('battleState.target'),1);
tick(1790);
assert.equal(damageSprite()[2],0);
run("playerHurtSheet.complete=false");
tick(1820);
assert(!damageSprite() && run('g.red'));
assert(getCalls().some(a=>a[0]?.endsWith('aim64.webp')));
console.log('PASS: all damage sources, both weapon rows, four poses, flash, controls and fallback');

run('playerHurtSheet.complete=true;resetEncounter();encounterAt=0; battleState=createBattle(); tickBattle(850);hitLeon(battleState,enemyClasses.fork)');
let lastRed=0;
for(let ms=10;ms<=900;ms+=10){
  if(ms===500) run('hitLeon(battleState,enemyClasses.axe)');
  tick(850+ms);
  const red=run('g.red');
  assert(ms<=140?red>=lastRed:red<=lastRed);
  lastRed=red;
  if(ms===500)assert.equal(damageSprite()[1],416);
}
assert.equal(run('battleState.hp'),40);
assert(!damageSprite() && !lastRed);
console.log('PASS: smooth red fade, consecutive damage without a visual restart');
