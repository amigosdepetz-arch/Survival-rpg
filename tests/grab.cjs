const {run, assert, elements, resetDraw, getCalls}=require('./harness.cjs');
const state=()=>JSON.parse(run('JSON.stringify(battleState)'));
const touch={preventDefault(){}};
const press=()=>elements['#a'].onpointerdown(touch);
let now;
function step(n) {
  for(let i=0;i<n;i++) {
    resetDraw();
    run('tickBattle('+(now+=50)+')');
  }
}
function start() {
  elements['#testGrab'].onclick();
  now=950;
  step(1);
  assert.equal(elements['#game'].dataset.scene,'hold');
  assert(getCalls().some(c=>c[0].endsWith('hold.webp')));
  assert(getCalls().some(c=>c[0].endsWith('meter.webp')));
}
for(const [ticks,result] of [[11,'miss'],[19,'push'],[23,'kick'],[27,'push'],[53,'kick'],[68,'miss']]){
  start();
  const before=state();
  press();
  assert(!state().grab.result);
  step(ticks);
  elements['#b'].onpointerdown(touch);
  elements['#weaponSwitch'].onclick();
  press();press();
  assert.equal(state().grab.result,result);
  step(1);
  assert(getCalls().some(c=>c[0].endsWith(result+'.webp')));
  const during=state();
  for(const field of ['enemies','target','weapon','ammo','charge','hp'])assert.deepEqual(during[field],before[field]);
  step(25);
  const after=state();
  assert(!after.grab);
  assert.equal(after.hp,result==='miss'?85:100);
  assert.equal(after.enemies[1].charge,result==='kick'?0:.65);
  if(result!=='miss')assert.equal(after.enemies[0].fall.down,result==='kick');
  assert.equal(elements['#game'].dataset.scene,undefined);
}
start();
run('battleState.hp=15');
step(94);
assert.equal(state().end,'DERROTA');
start();
elements['#reset'].onclick();
assert.equal(state(),null);
assert.equal(elements['#game'].dataset.scene,undefined);
run('battleState=createBattle();encounterAt=0;battleState.enemies[0].d=0;battleState.enemies[0].charge=.999;');
step(2);
assert(state().grab);
console.log('PASS: natural grab, hidden controls, both passes, freeze, all outcomes, timeout, defeat, reset');
