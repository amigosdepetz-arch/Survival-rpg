const {run, math, assert, getCalls, resetDraw} = require('./harness.cjs');
math.random = () => 0;
const state = () => JSON.parse(run('JSON.stringify(battleState)'));
for (const [id,kind] of [[1,'fork'],[2,'axe']]) {
  const sheet = 'villager_'+kind+'_reaction_v115.webp';
  const frames = new Set();
  function tick(i) {
    resetDraw();
    run('tickBattle('+(850+i*20)+')');
    const call=getCalls().find(a=>a[0]?.endsWith(sheet));
    assert(call,kind+' frame '+i);
    frames.add(call[1]/160);
    return call[1]/160;
  }
  function setup(region) {
    run(`resetEncounter();encounterAt=0; battleState=createBattle(); tickBattle(850);
      battleState.target=${id};selectedRegion=${region};
      {const z=battleState.enemies[${id}];z.d=enemyClasses[z.kind].attackReach;
       z.charge=1;z.attack={t:.35,hit:false};}`);
    assert.equal(state().enemies.length,3);
    const before=run('visibleDistance(battleState.enemies['+id+'])');
    run('fireWeapon()');
    assert.equal(run('visibleDistance(battleState.enemies['+id+'])'),before);
  }
  for(const region of [4,5,6,7]) {
    setup(region);
    const down=region>=6, steps=down?228:40;
    const start=state().enemies[id];
    assert.equal(start.fall.mirror,region%2===1);
    for(let i=1;i<steps;i++) {
      const frame=tick(i);
      if(down && i>=29 && i<178) assert.equal(frame,3);
      assert(run('enemyPoints(battleState.enemies['+id+']).every(p=>Number.isFinite(p[1]+p[2]))'));
    }
    run('tickBattle('+(850+steps*20)+')');
    const z=state().enemies[id];
    assert.equal(z.fall,null);
    assert.equal(z.attack,null);
    assert.equal(z.charge,0);
    assert.equal(z.d,start.d+(down?1:.5));
    assert.equal(state().hp,100);
  }
  setup(0);
  for(let i=1;i<=70;i++)tick(i);
  assert.equal(state().end,'');
  assert.notEqual(state().target,id);
  assert.equal(frames.size,12);
  setup(6);
  for(let i=1;i<=100;i++)tick(i);
  run('selectedRegion=0;fireWeapon()');
  assert.equal(tick(101),11);
  console.log('PASS:',kind,'all 12 poses, interrupted lunge, recovery, lethal hits');
}
run('battleState=createBattle();switchWeapon();for(let i=0;i<3;i++){battleState.charge=1;fireWeapon()}');
assert.equal(state().end,'VITÓRIA');
assert(state().enemies.every(z=>z.death));
