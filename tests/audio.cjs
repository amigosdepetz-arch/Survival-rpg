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
assert(clips[1].data.length>clips[0].data.length);
elements['#sound'].onclick();
play('pistol');
assert.equal(clips.length,names.length);
assert.equal(storage.get('survival.muted'),'1');
elements['#sound'].onclick();
play('pistol',.1);
assert.equal(clips.at(-1).time,.1);
assert.equal(clips.at(-1).data,clips[0].data);
console.log('PASS: '+names.length+' synthesized effects, gesture, mute, cache and scheduling');
