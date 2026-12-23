const {run,assert}=require('./harness.cjs');
run('enterStage({stage:1,kit:newKit(),kills:0});frame(last+950)');
run(`for(const weapon of ['pistol','shotgun'])for(let i=0;i<8;i++)for(let pass=0;pass<4;pass++){
  selectedRegion=i;
  let prev=0;
  for(const d of [4,2,0]){
    const zones=precisionZones({weapon,focus:{pass}},{...battleState.enemies[0],d});
    if(zones.hit<=prev)throw Error('distance');
    prev=zones.hit;
    let edge=0;
    for(const b of zones.bands){
      if(b.width<=edge)throw Error('overlap');
      for(const sign of [-1,1]){
        if(shotBand(zones,.5+sign*b.width/2)!==b)throw Error('boundary');
        if(shotBand(zones,.5+sign*(edge+b.width)/4)!==b)throw Error('midpoint');
      }
      edge=b.width;
    }
  }
}`);
for(const [weapon,stage,expected] of [['pistol',1,[50,38,25,13,0]],['shotgun',1,[100,75,50,25,0]],['pistol',3,[60,45,30,15,0]],['shotgun',3,[128,96,64,32,0]]]){
 for(let i=0;i<5;i++){
  run(`enterStage({stage:${stage},kit:newKit(),kills:0});frame(last+950);
    battleState.weapon='${weapon}';selectedRegion=3;
    {const z=battleState.enemies[0];z.hp=z.maxHp=${stage===3?380:100};
     inhale(battleState,{pointerId:8});
     const bs=precisionZones(battleState,z).bands;
     battleState.focus.pos=.5+(bs[${i}].width+(bs[${i-1}]?.width||0))/4;
     releaseShot({pointerId:8})}`);
  assert.equal(run('battleState.enemies[0].maxHp-battleState.enemies[0].hp'),expected[i]);
 }
}
assert.equal(run("shotBand(precisionZones({weapon:'pistol',precise:true},battleState.enemies[0]),0).power"),1);

// A fresh common enemy survives every noncritical headshot, even at 60 HP.
for(const kind of run('Object.keys(enemyClasses)')){
  for(const power of [.5,1,1.5,2]){
    run(`enterStage({stage:1,kit:newKit(),kills:0});frame(last+950);
      selectedRegion=0;
      {const z=battleState.enemies[0];z.kind='${kind}';z.hp=z.maxHp=enemyClasses[z.kind].hp;}`);
    const z=run('battleState.enemies[0]');
    run('fireWeapon('+power+')');
    assert.equal(z.hp,z.maxHp-Math.ceil(z.maxHp*power/2),kind);
    assert.equal(z.hp===0,power===2,kind);
    if(power===1){
      run('battleState.charge=1;fireWeapon(1)');
      assert.equal(z.hp,0,kind);
    }
  }
}
