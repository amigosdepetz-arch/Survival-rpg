const {run, math, assert, elements, getCalls}=require('./harness.cjs');
run('encounterAt=0; tickBattle(850)');
const state=()=>JSON.parse(run('JSON.stringify(battleState)'));
elements['#bag'].onclick();
run('tickBattle(950); fireWeapon(); switchWeapon(); cycleTarget()');
assert.equal(state().enemies[0].d,4);
assert.equal(state().ammo,24);
assert.equal(state().target,0);
assert.equal(state().weapon,'pistol');
const use=i=>run('useSupply(battleState,'+i+')');
assert.equal(use(0),'Vida cheia');
run('battleState.hp=5');
use(0);
assert.equal(state().hp,30);
assert.equal(use(1),'Falta a erva verde');
run('battleState.stock[0]++');
use(1);
assert.equal(state().hp,90);
use(2);
assert.equal(state().hp,100);
for(const i of [3,4,5,6,7]) use(i);
assert.equal(state().ammo,30);
assert.equal(state().shotgunAmmo,4);
assert.equal(state().stock[7],1);
math.random=()=>.999;
run('battleState.bagOpen=false; selectedRegion=0; fireWeapon()');
assert.equal(state().enemies[0].hp,0);
assert.equal(state().precise,false);
assert.equal(state().stock[0],1);
run('for(let i=0;i<20;i++) advanceCombat(battleState,.05)');
assert.equal(state().charge,1);
assert.equal(state().boost,2);
math.random=()=>0;
let now=950;
run('battleState.hp=74');
for(const wave of [1,2,3]){
  assert.equal(state().wave,wave);
  assert.equal(state().threat,[3,5,6][wave-1]);
  assert.equal(state().hp,74);
  while(state().enemies.some(z=>z.hp>0)){
    run('selectedRegion=0;fireWeapon()');
    for(let i=0;i<45 && !state().gate && !state().end;i++) run('tickBattle('+(now+=50)+')');
  }
  if(wave===3) break;
  assert.equal(state().end,'');
  for(let i=0;i<125 && state().wave===wave;i++) run('tickBattle('+(now+=50)+')');
}
assert.equal(state().ammo,22);
assert.equal(state().end,'VITÓRIA');
assert.equal(state().boost,0);
assert.equal(new Set(getCalls().filter(a=>a[0]?.endsWith('portao.webp')).map(a=>a[2])).size,5);
console.log('PASS: supplies, pause, pickups, gate, resource carryover and final victory');

// Sample both entrances at 60 Hz, including the handoff to combat.
run(`for (const group of waves.slice(1)) group.forEach((z,i)=>{
  const {first, stagger, end, close}=gateTiming;
  const start=first+i*stagger;
  if(gateEntry(z,i,start-.01) || gateFrame(start)!==4) throw Error('entry timing');
  if(gateEntry(z,i,close).pose.y+144*gateEntry(z,i,close).pose.s<170) throw Error('door overlap');
  const dest=enemyGeometry({...z,d:z.startDistance});
  let prev=0;
  for(let frame=0;frame<=Math.ceil((end-start)*60);frame++){
    const e=gateEntry(z,i,start+frame/60);
    const steps=e.q*230/villagerCycleDistance*villagerFrameCount;
    if(steps<prev-1e-8 || steps-prev>12/60+1e-8) throw Error('gait speed');
    prev=steps;
  }
  const e=gateEntry(z,i,end);
  if(['x','y','s'].some(k=>Math.abs(dest[k]-e.pose[k])>1e-8) ||
    villagerFrame(e.q,z.phaseOffset)!==villagerFrame(0,z.phaseOffset)) throw Error('handoff');
})`);
console.log('PASS: staggered entrances, door clearance, walking cadence and final poses');

for(const [id,count] of [['farm',2],['graves',3]]){
  run("launchChapter();closePage();practiceMenu();startPractice('"+id+"');tickBattle(900);battleState.hp=71");
  for(let wave=1;wave<=count;wave++){
    assert.equal(state().arena,id);
    assert.equal(state().wave,wave);
    assert.equal(state().hp,71);
    assert.equal(state().enemies.length,3);
    run('for(const z of battleState.enemies){z.hp=0;finishKill(battleState,z)}');
    if(wave<count){
      assert(!state().end && state().gate);
      run('tickGate(battleState,3,3000);tickGate(battleState,4,7000)');
    }else assert.equal(state().end,'VITÓRIA');
  }
  run('finishFight();leavePractice()');
  assert.equal(run('chapter.kills'),0);
}
console.log('PASS: farm and cemetery practice, reinforcements, health and final victory');
