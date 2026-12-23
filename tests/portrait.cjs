const {run,elements,assert}=require('./harness.cjs');
const canvas=elements.canvas;
canvas.getBoundingClientRect=()=>({left:0,top:70,width:390,height:390*800/450});
function tap(i){
  const [x,y,w,,h]=run('page.boxes['+i+']');
  canvas.onclick({clientX:(x+w/2)*390/450,clientY:70+(y+h/2)*390/450});
}
run('showTitle()');
assert.equal(canvas.height,800);
tap(1);tap(1);run('frame(950)');
const press=key=>elements['#'+key].onpointerdown({preventDefault(){},pointerId:1});
press('right');assert.equal(run('battleState.target'),1);
press('left');assert.equal(run('battleState.target'),0);
press('up');press('up');press('up');assert.equal(run('selectedRegion'),0);
press('down');assert.equal(run('selectedRegion'),1);
press('a');run('frame(990);breathe(battleState,.53)');
elements['#a'].onpointerup({pointerId:1});
assert.equal(run('tally(battleState).crit'),1);
run('frame(1040);frame(1090);frame(1140);frame(1190);battleState.hp=40');
elements['#bag'].onclick();tap(0);tap(9);
assert.equal(run('battleState.hp'),65);tap(8);
assert(run('!page'));
for(const [stage,waves] of [3,4,5,1].entries()){
 run('enterStage({stage:'+stage+',kit:newKit(),kills:0});frame(last+950)');
 assert.equal(run('waveCount(battleState)'),waves);
 assert.equal(run('difficulty(battleState)'),1+stage*.25);
}
run('openMarket(battleState);battleState.stock[7]=120');tap(1);run('drawPage(last)');tap(2);tap(6);
assert.equal(run('gear(0)'),1);
run('leaveRoute();launchChapter()');assert.equal(canvas.width,800);assert.equal(canvas.height,450);
console.log('PASS mobile controls, store, inventory, waves and campaign');
