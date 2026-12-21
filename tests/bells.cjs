const {run,assert,getLabels,resetDraw}=require('./harness.cjs');
const tap=i=>run('page.actions['+i+'][1]()');
const check=()=>{
  resetDraw();run('drawPage(100)');
  assert(getLabels().includes(run('bellClue')));
};
run('launchChapter();closePage();journal()');tap(0);
assert(!run('page.body.includes(bellClue)'));
run("closePage();chapter.flags.letter=true;mark('well');launchChapter(backup);journal()");
tap(0);check();tap(1);
assert(run('page.title===writings.letter[0]'));
tap(2);tap(2);
run("travelTo('chapel',395,282);chapterAction()");
check();
for(let i=0;i<4;i++){tap(0);check();}
assert(!run('chapter.flags.bells'));
for(const i of [1,0,2]){tap(i);check();}
assert(run('page.body.endsWith("Médio       Grave       Agudo        — ")'));
tap(1);assert(run('chapter.flags.bells'));
run('closePage();journal()');tap(0);check();
console.log('PASS: inscription after reload, each note, retry, success, archive');
