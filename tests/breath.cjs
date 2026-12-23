const {run,assert,elements}=require('./harness.cjs');
const a=elements['#a'], event={pointerId:7,preventDefault(){}};
function start(){
  run('enterStage({stage:1,kit:newKit(),kills:0});frame(last+950);selectedRegion=3');
}
function hold(){a.onpointerdown(event);assert(run('!!battleState.focus'))}
function release(){a.onpointerup(event)}
start();
const d=run('battleState.enemies[0].d');
run('advanceCombat(battleState,.1)');
const moved=d-run('battleState.enemies[0].d');
hold();
run('advanceCombat(battleState,.1)');
assert(Math.abs(d-run('battleState.enemies[0].d')-1.1*moved)<1e-6);
const hp=run('battleState.enemies[0].hp');
run('breathe(battleState,.47)');
a.onpointerup({pointerId:12});assert(run('!!battleState.focus'));
release();release();
assert.equal(run('battleState.ammo'),23);
assert.equal(run('battleState.enemies[0].hp'),hp-50);
assert(run('battleState.log.includes("CRÍTICO")'));
start();hold();
for(let i=0;i<4;i++){
 assert.equal(run('battleState.focus.pass'),i);
 run('breathe(battleState,1.14/speeds[battleState.focus.pass]+.001)');
}
release();
assert(run('!battleState.focus && battleState.ammo===24 && battleState.charge===.5'));
run('advanceCombat(battleState,1)');hold();a.onpointercancel(event);release();
assert.equal(run('battleState.ammo'),24);
start();hold();release();assert.equal(run('battleState.log'),'Errou!');
start();run('switchWeapon()');hold();run('breathe(battleState,.57)');release();
assert(run('battleState.shotgunAmmo===2 && battleState.enemies[0].hp===0'));
start();hold();run('pauseRoute()');release();
assert(run('!battleState.focus && battleState.ammo===24'));
console.log('PASS breath');
