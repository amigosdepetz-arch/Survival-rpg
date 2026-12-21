const {run,assert}=require('./harness.cjs');
run('launchChapter();closePage()');
for(const [id,start] of Object.entries({guard:192.32,farm:255,graves:273,warden:263})){
  run("resetEncounter();beginFight('"+id+"');tickBattle(900)");
  for(const enemy of run('battleState.enemies')){
    let previous=0;
    for(let i=0;i<=40;i++){
      enemy.d=4-i/10;
      const a=run('enemyGeometry')(enemy);
      const feet=a.y+144*a.s;
      if(!i)assert(Math.abs(feet-start)<.01);
      assert(feet>previous && feet<423);
      previous=feet;
      for(let j=0;j<8;j++){
        run('selectedRegion='+j);
        const pt=run('aimPoint')(enemy);
        const [,u,v]=run('enemyPoints')(enemy)[j];
        assert(Math.abs(pt.y-(a.y+v*a.s))<.01 && Math.abs(pt.x-(a.x+(u-48)*a.s))<.01);
      }
    }
  }
}
console.log('PASS: ground projection and aim in four encounters');
