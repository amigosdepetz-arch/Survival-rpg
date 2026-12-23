const {run,assert,elements}=require('./harness.cjs');
function start(){
 run('enterStage({stage:0,kit:newKit(),kills:0});frame(last+950);globalThis.s=battleState;globalThis.r=s.enemies.at(-1)');
}
start();
assert(run('r.ranged&&r.type===0'));
run('s.target=r.id;inhale(s,{pointerId:9});fireWeapon(2)');
assert(run('!s.focus&&s.ammo===24&&r.hp===r.maxHp'));
run('r.charge=.8;selectedRegion=0;fireWeapon(1)');
assert(run('r.hp===r.maxHp/2&&covered(r)'));
const event={pointerId:1,preventDefault(){}},btn=elements['#react'];
for(const [type,time,damage] of [[0,0,30],[0,.5,0],[0,.41,0],[0,.3,0],[1,.5,0],[1,.3,10],[1,.01,20]]){
 start();
 run(`s.ammo=s.shotgunAmmo=0;s.charge=.21;r.type=${type};windup(s,r,7);drawFlight(s,.18)`);
 btn.onpointerdown(event);
 run('drawFlight(s,'+time*1.12+')');
 btn.onpointerup(event);
 assert.equal(run('s.hp'),100-damage);
 assert(run('s.charge===.21&&!s.ammo&&!s.shotgunAmmo'));
 if(!type&&time===.5)assert(run('r.hp===0&&s.enemies[0].hp<s.enemies[0].maxHp'));
 if(!type&&time===.41)assert(run('r.hp===r.maxHp&&s.enemies[0].hp<s.enemies[0].maxHp'));
 run('drawFlight(s,.8)');
 assert(run('!s.flight'));
}
start();run('windup(s,r,7);drawFlight(s,.87)');
assert(run('s.hp===70&&s.flight.done'));
start();
run('s.hp=45;s.gate={time:0};s.stock[7]=0;openMarket(s);globalThis.money=s.stock[7];buy(page)');
assert(run('s.hp===80&&s.stock[7]===money-12'));
run('s.stock[7]=0;page.selected=1;buy(page)');
assert(run('s.ammo===24&&s.stock[7]===0'));
run('s.stock[7]=800;for(const i of [1,2,3,4,5,6,7,5,5,5]){page.selected=i;buy(page)};leaveMarket(s);enterStage(routeSave);frame(last+950)');
assert(run('maxLife()===160&&gear(1)===1&&gear(2)===1&&battleState.wave===2&&battleState.ammo===32&&battleState.shotgunAmmo===5&&battleState.hp===140&&battleState.enemies.at(-1).type===1'));
assert(run('battleState.stock[6]===2&&battleState.stock[3]===2'));
run('battleState.end="DERROTA";finishFight();enterStage(routeSave);frame(last+950)');
assert(run('battleState.wave===2&&maxLife()===160&&battleState.stock[7]===routeSave.kit.stock[7]'));
run('leaveRoute()');assert.equal(run('maxLife()'),100);
console.log('PASS: cover, interception, empty weapons, merchant, upgrades and retry');
