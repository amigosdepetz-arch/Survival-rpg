const {run, math, assert, getCalls, resetDraw} = require('./harness.cjs');
run("formation.splice(1)"); // Isolate the original unarmed fixture.
math.random = () => .999999;
const state = () => JSON.parse(run('JSON.stringify(battleState)'));
for (const region of [6,7,4,5]) {
  run('resetEncounter(); encounterAt=0; tickBattle(850)');
  assert(state().fallLab);
  assert.equal(state().enemies.length,1);
  assert.equal(state().enemies[0].kind,'unarmed');
  for(let i=0;i<8;i++) assert.equal(run('selectedRegion='+i+';hitChance(battleState.enemies[0])'),100);
  run('selectedRegion='+region+'; battleState.enemies[0].charge=.95; fireWeapon()');
  const down=region>=6;
  assert.equal(state().enemies[0].fall.mirror,region%2===1);
  const frames=new Set();
  const steps=down?456:80;
  for(let i=1;i<=steps;i++){
    resetDraw();
    run('tickBattle('+(850+i*10)+')');
    const z=state().enemies[0];
    assert.equal(z.charge,0);
    assert.equal(z.hp,down?50:45);
    if(i===steps) {
      assert.equal(z.fall,null);
      assert.equal(z.d,down?3:2.5);
      break;
    }
    const call=getCalls().find(a=>a[0]?.endsWith('villager_fall_v113.webp'));
    assert(call);
    frames.add(call[1]/160);
    if(down && i>=57 && i<356) assert.equal(call[1],640);
    if(down && i>=357) assert(call[1]>=800);
  }
  assert.equal(frames.size,down?9:2);
  run('advanceCombat(battleState,.05)');
  assert(state().enemies[0].d<(down?3:2.5));
  assert(run("villagerFrame((battleState.enemies[0].startDistance-battleState.enemies[0].d)/4)!==villagerFrame((battleState.enemies[0].startDistance-battleState.enemies[0].d+.1)/4)"));
}
run('battleState=createBattle();selectedRegion=6;fireWeapon();for(let i=0;i<40;i++)advanceCombat(battleState,.05);fireWeapon()');
assert.equal(state().enemies[0].hp,40);
assert(state().enemies[0].fall.t>1.99);
run('battleState.charge=1;selectedRegion=0;fireWeapon()');
assert.equal(state().end,'VITÓRIA');
console.log('PASS: solo lab, both feet, both legs, 9 frames, timing, follow-up and elimination');

function deathCrop(now) {
  resetDraw();
  run('tickBattle('+now+')');
  const crop=getCalls().find(a=>a[0]?.endsWith('villager_death_v114.webp'));
  assert(crop);
  return crop[1]/160;
}
assert.equal(deathCrop(850),5);
for (const weapon of ['pistol','shotgun']) {
  run("resetEncounter(); encounterAt=0; tickBattle(850);selectedRegion=0;battleState.weapon='"+weapon+"';fireWeapon()");
  assert.equal(state().end,'VITÓRIA');
  const frames=new Set();
  for(let i=0;i<=30;i++) {
    frames.add(deathCrop(850+50*i));
    assert.equal(require('./harness.cjs').getLabels().includes('VITÓRIA'),i>=25);
  }
  assert.deepEqual([...frames],[0,1,2,3,4,5]);
  assert.equal(deathCrop(3000),5);
  assert.equal(state().enemies[0].d,2);
}
run("resetEncounter(); encounterAt=0; tickBattle(850);selectedRegion=7;fireWeapon();for(let i=0;i<80;i++)advanceCombat(battleState,.05);selectedRegion=0;fireWeapon()");
assert.equal(state().enemies[0].death.mirror,true);
assert.equal(deathCrop(850),3);
console.log('PASS: death from standing, prone and rising, both weapons and delayed victory banner');
