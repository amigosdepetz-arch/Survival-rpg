const {run,elements,assert,resetDraw,math}=require('./harness.cjs');
const storage=new Map();
run('globalThis').localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
elements.canvas.getBoundingClientRect=()=>({left:0,top:0,width:elements.canvas.width,height:elements.canvas.height});
function tap(i=0){
  const box=run('page.boxes['+i+']');
  assert(box,run('page.title'));
  elements.canvas.onclick({clientX:box[0]+20,clientY:box[1]+22});
}
function at(id){
  assert(!run('page'),id);
  const point=run('chapterMaps[chapter.map].points.find(p=>p[2]==="'+id+'")');
  assert(point,id);
  // Find the closest walkable position to a prop.
  const [a,b]=point,valid=run('valid');
  let best=100, pos;
  for(let i=-30;i<=30;i+=2)for(let j=-30;j<=30;j+=2){
    const d=Math.hypot(i,j);
    if(d<best && valid(a+i,b+j)){pos=[a+i,b+j];best=d;}
  }
  assert(pos,id);
  run('x='+pos[0]+';y='+pos[1]+';releaseMovement()');
  assert.equal(run('nearestPoint()?.[2]'),id);
  elements['#a'].onclick();
}
function fight(id,retry=false) {
  tap(1);
  assert.equal(run('storyFight'),id);
  run('frame(encounterAt+860)');
  if(retry) {
    run('battleState.hp=1;hitLeon(battleState,enemyClasses.axe);frame(last+32);frame(last+1800)');
    assert.equal(run('page.tag'),'DERROTA');
    tap(1);run('frame(encounterAt+870)');
    assert(run('battleState.hp>1'));
  }
  // Use the normal ATB, weapon and victory paths with deterministic pistol hits.
  math.random=()=>0;
  for(let t=0;t<4000 && run('!!storyFight');t++){
    run('if(battleState && !battleState.ammo && battleState.stock[4])useSupply(battleState,4)');
    run('if(battleState?.charge===1&&!battleState.gate&&!battleState.end){selectedRegion=0;fireWeapon()} frame(last+50)');
    if(t%150===0)resetDraw();
  }
  assert(run('chapter.flags.'+id),id);
  tap();
}
run('showTitle()');tap();tap();
at('radio');tap();at('roadsup');tap();at('toClearing');
at('toCabin');fight('guard',true);
at('toCabin');at('letter');tap();at('leaveCabin');at('toVillage');
at('toShop');at('trade');tap();tap(3);at('leaveShop');
at('toFarm');at('rope');fight('farm');at('rope');tap();at('leaveFarm');
at('well');tap();
run('backup=null;showTitle()');tap();
assert(run("chapter.flags.well && chapter.map==='village'"));
at('toChapel');at('bells');
for(const i of [0,0,0,0])tap(i);
assert(!run('chapter.flags.bells'));
for(const i of [1,0,2,1])tap(i);
tap();at('leaveChapel');at('toGraves');at('angel');fight('graves');
at('angel');tap();at('toBank');at('toMill');at('ledger');tap();
at('lever');fight('warden');at('lever');tap(1);
assert(!run('chapter.flags.finished'));
run('drawPage(page.brake+2700)');tap(1);
assert(run('chapter.flags.finished && page.end && chapter.kills===24'));
console.log('PASS: full chapter, defeat, retry, trade, reload, puzzles, 24 enemies, ending');
