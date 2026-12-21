const {run,assert,getLabels,getCalls,resetDraw,soundEvents}=require('./harness.cjs');
run('launchChapter();closePage()');
assert(run('debug===1 && kit.stock.every(n=>n===0) && kit.shotgunAmmo===0'));
for(const [px,py,key,slot,n] of [[309,260,'herbBox',0,1],[478,231,'shellBox',5,2],[606,235,'roadsup',4,1],[1150,479,'stump',6,1]]){
  if(key==='stump')run("travelTo('clearing')");
  run('x='+px+';y='+py);
  assert(run('valid(x,y)'),key);
  assert.equal(run('nearestPoint()[2]'),key);
  run('chapterAction();closePage()');
  assert.equal(run('kit.stock['+slot+']'),n);
  assert.notEqual(run('nearestPoint()?.[2]'),key);
}
run('pauseChapter();page.actions[2][1]()');
assert(!run('debug'));
for(let i=0;i<8;i++){
  resetDraw();
  run('walkPhase=0;heading='+i+'*Math.PI/4-Math.PI/2; for(let j=0;j<4;j++)drawWorld(16,true)');
  const seq=getCalls().filter(r=>r[0]?.includes('leon_')).map(r=>r[1]);
  assert.deepEqual(seq,[96,192,288,0]);
}
run('kit.hp=43;pauseChapter();page.actions[1][1]()');
const saved=run('JSON.stringify(backup)');
for(const id of ['farm','guard','graves','warden']){
  run("startPractice('"+id+"');frame(900);battleState.enemies.forEach(z=>z.d=3.94655)");
  resetDraw();run('renderBattle(battleState,910)');
  assert(!getLabels().some(s=>/Garfo|Desarmado|Machado|Vigia|\.\d+%/i.test(s)));
  assert(getCalls().filter(c=>c[0]?.endsWith('life128.webp')).length>=4);
  run('battleState.hp=4;battleState.stock.fill(0);battleState.end="DERROTA";finishFight();page.actions[2][1]();frame(950)');
  assert(run('battleState.hp===100 && battleState.stock[0]===1'));
  run('battleState.end="VITÓRIA";finishFight();page.actions[1][1]()');
  assert.equal(run('JSON.stringify(backup)'),saved);
}
run('leavePractice()');
assert(run('!page && !practice && !storyFight && kit.hp===43 && chapter.kills===0 && kit.stock[5]===2'));
console.log('PASS: caches, collision toggle, eight strides, HUD, isolated retries and victories');
