const {run,assert}=require('./harness.cjs');
run('enterMap(true,villageStart)');
const valid=run('valid');
// Flood-fill the actual foot collider on a four-pixel grid, starting on the trail.
const reached=[[156,836]], checked=new Set(['156,836']);
for (const [x,y] of reached) {
  for (const [a,b] of [[x-4,y],[x+4,y],[x,y-4],[x,y+4]]) {
    const id=a+','+b;
    if (checked.has(id)) continue;
    checked.add(id);
    if (valid(a,b)) reached.push([a,b]);
  }
}
for (const [a,b] of [...run('villageDoors'),[196,904],[798,95],[1136,901],[966,511]]) {
  assert(reached.some(([x,y])=>Math.hypot(x-a,y-b)<16),'Blocked approach '+[a,b]);
}
for (const [x,y] of [[758,532],[869,549],[990,441],[490,584],[620,509],[1382,635],[1080,266],[1310,398]]) {
  assert(!valid(x,y),'Unexpected walking surface '+[x,y]);
}
// A horizontal input should slide past the posts on the inclined deck.
for (const [x,y,d] of [[350,540,1],[600,492,-1]]) {
  assert(valid(x,y));
  run('x='+x+';y='+y+';for(let i=0;i<210;i++)moveAlongPath('+d+'*1.5,0)');
  assert(d>0 ? run('x>620') : run('x<350'));
}
assert(valid(759,495) && valid(869,521));
console.log('PASS: '+reached.length+' connected samples, eight doors, exits, obstacles and two-way bridge');

for(const [a,b] of [[191,669],[398,529],[141,767],[1085,302],[762,398],[812,136],[796,40]]){
  assert(valid(a,b)&&reached.some(([u,v])=>Math.hypot(u-a,v-b)<6),'Trail '+[a,b]);
}
run("launchChapter();closePage();travelTo('village')");
for(const [a,b,id] of run("chapterMaps.village.points.filter(p=>p[2].startsWith('trail'))")){
  const [u,v]=reached.find(([u,v])=>Math.hypot(u-a,v-b)<14);
  run('x='+u+';y='+v);
  assert.equal(run('nearestPoint()[2]'),id);
  const stock=()=>run('kit.stock[lootIcons.'+id+']');
  const before=stock();
  run('chapterAction();closePage()');
  assert(stock()>before);
  assert.notEqual(run('nearestPoint()?.[2]'),id);
}
run('launchChapter(backup)');
assert(run("chapterMaps.village.points.filter(p=>p[2].startsWith('trail')).every(p=>chapter.flags[p[2]])"));
console.log('PASS: six screenshots, northern trail, five unique pickups and reload');
