const {run, assert, getCalls, resetDraw} = require('./harness.cjs');
const damageSprite = () => getCalls().find(a=>a[0]?.endsWith('leon_dano.webp'));
run("g.fillRect=function(x,y,w,h){if(this.fillStyle==='rgba(180,20,15,.28)' && w===800 && h===450) this.red=true}");
function tick(now) {
  resetDraw();
  run('g.red=false;tickBattle('+now+')');
}
for (const kind of ['fork','axe','unarmed']) {
  for (const weapon of ['pistol','shotgun']) {
    run(`resetEncounter(); encounterAt=0; tickBattle(850);
      battleState.weapon='${weapon}';
      {const b=battleState, z=b.enemies.find(e=>e.kind==='${kind}');
       if (z.kind==='unarmed') {
         beginGrab(b,z); b.grab.result='miss'; b.grab.elapsed=grabTiming.result-.01;
       } else {
         z.attack={t:enemyClasses[z.kind].swingSeconds*impactFraction-.0001,hit:false};
       }}`);
    const frames=new Set();
    for(let ms=0;ms<350;ms+=10) {
      tick(860+ms);
      const a=damageSprite();
      assert(a,kind+' '+weapon+' '+ms);
      assert(run('g.red'));
      assert.equal(a[2],weapon==='pistol'?0:187);
      assert.equal(a[3],208);
      assert.equal(a[4],187);
      assert.equal(a[6]+a[8],450);
      frames.add(a[1]/208);
      assert.equal(run('battleState.hp'),100-run('enemyClasses.'+kind+'.damage'));
    }
    assert.deepEqual([...frames],[0,1,2,3]);
    tick(1220);
    assert(!damageSprite() && !run('g.red'));
    assert(getCalls().some(a=>a[0]?.endsWith(weapon==='pistol'?'aim64.webp':'shotgun_combat_forward_v107.webp')));
  }
}
run("hitLeon(battleState,enemyClasses.fork);switchWeapon();cycleTarget();fireWeapon()");
assert.equal(run('battleState.ammo'),23);
assert.equal(run('battleState.target'),1);
tick(1250);
assert.equal(damageSprite()[2],0);
run("playerHurtSheet.complete=false");
tick(1280);
assert(!damageSprite() && run('g.red'));
assert(getCalls().some(a=>a[0]?.endsWith('aim64.webp')));
console.log('PASS: all damage sources, both weapon rows, four poses, flash, controls and fallback');
