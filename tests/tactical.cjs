const {run,assert,resetDraw,elements}=require('./harness.cjs');
const storage=new Map();
run('globalThis').localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
function tap(title){
 const hit=run('page.actions.findIndex(a=>a[0]==='+JSON.stringify(title)+')');
 assert(hit>=0,title);
 run('page.actions['+hit+'][1]()');
}
run('launchChapter();closePage();kit.hp=61;saveChapter();showTitle()');
const campaign=storage.get('cedro.chapter1.v1');
tap('Tiro tático');tap('Iniciar');
run('frame(900);battleState.hp=0;battleState.end="DERROTA";finishFight()');
tap('Tentar de novo');run('frame(900)');
assert.equal(run('battleState.hp'),100);
const foes=new Set();
for(const [stage,id] of ['guard','farm','graves','warden'].entries()){
 assert.equal(run('storyFight'),id);
 if(stage===1){
   elements['#reset'].onclick();tap('Menu inicial');tap('Tiro tático');tap('Continuar');
 }
 run('frame(last+900)');
 assert.equal(run('storyFight'),id);
 for(let i=0;i<4500 && run('!!storyFight');i++){
  if(run("page?.score")){run("page.actions[0][1]()");continue;}
  if(run("battleState.flight")){run("if(!battleState.flight.done){battleState.flight.held=true;battleState.flight.hold=.5;resolveFlight(battleState,true)};frame(last+50)");continue;}
  if(run('!battleState.grab && battleState.charge===1 && !battleState.gate && !battleState.end')){
   for(const z of run('battleState.enemies'))foes.add(z.kind);
   run('selectedRegion=0;inhale(battleState,{pointerId:1});for(let n=0;n<19;n++)frame(last+30);releaseShot({pointerId:1})');
  }
  run('frame(last+50)');
  if(i%100===0)resetDraw();
 }
 assert(run('sortie?.walk'),id);
 run('for(let i=0;i<145 && sortie?.walk;i++)frame(last+32)');
 if(stage<3){assert(run("page.market"));run("leaveMarket(page.s)")}
 assert.equal(storage.get('cedro.chapter1.v1'),campaign);
}
assert.equal(foes.size,6);
assert(run('!routeSave && !sortie && page.body.includes("50 inimigos")'));
tap('Menu inicial');tap('Continuar');
assert.equal(run('kit.hp'),61);
console.log('PASS: tactical route, six classes, defeat, resume, 50 enemies, 4 marches, campaign save');
for(const kind of ['brute','reaper','hood']){
  run(`globalThis.foe={...createBattle(1).enemies[0],kind:'${kind}',d:enemyClasses.${kind}.attackReach,charge:.8};
       globalThis.roundTest=createBattle(1);roundTest.hp=100`);
  assert.equal(run('specialPose(foe)'),0);
  run('updateEnemy(roundTest,foe,.5);updateEnemy(roundTest,foe,enemyClasses[foe.kind].swingSeconds*.5)');
  assert.equal(run('specialPose(foe)'),1);
  assert(run('roundTest.hp===100-enemyClasses[foe.kind].damage'));
  run('startFall(foe,6);updateFall(foe,.3)');
  assert.equal(run('specialPose(foe)'),2);
  run('updateFall(foe,.4)');
  assert.equal(run('specialPose(foe)'),3);
  assert(run('enemyPoints(foe)[0][2]>100'));
  run('updateFall(foe,4)');
  assert(!run('foe.fall'));
}
console.log('PASS: new attacks, damage, knockdown, prone targeting and recovery');
