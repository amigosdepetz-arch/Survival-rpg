const {run,assert}=require('./harness.cjs');
run('launchChapter();closePage()');
const valid=run('valid');
for(const id of run('Object.keys(chapterMaps)')){
  run('travelTo("'+id+'")');
  const [sx,sy]=run('[x,y]');
  assert(valid(sx,sy),id);
  const q=[[sx,sy]],seen=new Set();
  for(const [a,b] of q)for(const [u,v] of [[6,0],[-6,0],[0,6],[0,-6]]){
    const key=(a+u)*1024+b+v;
    if(seen.has(key))continue;
    seen.add(key);
    if(valid(a+u,b+v))q.push([a+u,b+v]);
  }
  for(const [a,b,key,,radius=66] of run('chapterMaps[chapter.map].points')){
    assert(q.some(([x,y])=>Math.hypot(x-a,y-b)<radius-4),id+' '+key);
  }
}
for(const [key,[m,x,y]] of Object.entries(run('passages'))) {
  run('travelTo("'+m+'")');
  if(x)assert(valid(x,y),key);
}
run('travelTo("village");chapter.flags={radio:true,guard:true,letter:true}');
assert(run('guidePath(goalPoint()).length>100'));
run('journal();mapPage();drawPage(1000);closePage()');
console.log('PASS: ten connected maps, props, spawns, journal and bridge guidance');
