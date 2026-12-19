const fs = require('node:fs');
const {assert,run,elements} = require('./harness.cjs');
const events = {}, clips = [], storage = new Map();
class MockAudio {
  sampleRate = 44100;
  currentTime = 0;
  state = 'running';
  createGain() {return {connect(){},gain:{setTargetAtTime(){}}};}
  createBuffer(_,size) {
    const data = new Float32Array(size);
    return {getChannelData:()=>data};
  }
  createBufferSource() {
    return {connect(){},start(time) {
      const data=this.buffer.getChannelData(0);
      assert(data.every(v=>Number.isFinite(v)&&Math.abs(v)<=1));
      assert(data.some(v=>Math.abs(v)>.01));
      clips.push({time,data});
    }};
  }
}
Object.assign(run('globalThis'), {
  AudioContext:MockAudio,
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  addEventListener:(name,callback)=>events[name]=callback
});
const audioSource=fs.readFileSync(require.resolve('../engine/audio.js'),'utf8');
const play=run('(()=>{'+audioSource+'\nreturn sound;})()');
play('pistol');
assert.equal(clips.length,0);
events.touchend();
const names=[...new Set([...audioSource.matchAll(/^    (\w+):\[/gm)].map(m=>m[1]))];
assert(names.length>=16);
for (const name of names) play(name);
assert.equal(clips.length,names.length);
assert(clips[names.indexOf('shotgun')].data.length>clips[names.indexOf('pistol')].data.length);
elements['#sound'].onclick();
play('pistol');
assert.equal(clips.length,names.length);
assert.equal(storage.get('survival.muted'),'1');
elements['#sound'].onclick();
play('pistol',.1);
assert.equal(clips.at(-1).time,.1);
assert.equal(clips.at(-1).data,clips[names.indexOf('pistol')].data);
console.log('PASS: '+names.length+' synthesized effects, gesture, mute, cache and scheduling');

// Exercise the actual door handler with a held directional input and repeated taps.
const {soundEvents:cues}=require('./harness.cjs');
run('enterMap(true,villageStart); x=1004; y=291; dx=1; velX=1; keys.ArrowRight=true');
for(let i=0;i<100;i++) {
  run("document.querySelector('#a').onclick(); frame(last+16)");
}
assert.deepEqual(cues,['latch']);
assert(run('x===1004 && y===291 && dx===0 && velX===0 && !keys.ArrowRight'));
run("x=1090;y=301;frame(last+16);x=1004;y=291;document.querySelector('#a').onclick()");
assert.deepEqual(cues,['latch','latch']);
console.log('PASS: 100 repeated door presses, one latch and no stuck movement');
