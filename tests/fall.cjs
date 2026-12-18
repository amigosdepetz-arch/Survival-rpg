const {run, math, assert, getCalls, resetDraw} = require('./harness.cjs');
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
      assert.equal(z.d,down?4:3);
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
  assert(state().enemies[0].d<(down?4:3));
  assert(run("villagerFrame((battleState.enemies[0].startDistance-battleState.enemies[0].d)/4)!==villagerFrame((battleState.enemies[0].startDistance-battleState.enemies[0].d+.1)/4)"));
}
run('battleState=createBattle();selectedRegion=6;fireWeapon();for(let i=0;i<40;i++)advanceCombat(battleState,.05);fireWeapon()');
assert.equal(state().enemies[0].hp,40);
assert(state().enemies[0].fall.t>1.99);
run('battleState.charge=1;selectedRegion=0;fireWeapon()');
assert.equal(state().end,'VITÓRIA');
console.log('PASS: solo lab, both feet, both legs, 9 frames, timing, follow-up and elimination');
