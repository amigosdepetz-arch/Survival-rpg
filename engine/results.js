// A wave is paid once, before the next checkpoint is written.
function tally(s){
  return s.stats??={shots:0,miss:0,crit:0,head:0,stops:0,blocks:0,blast:0,chain:0,hurt:0};
}
function grade(r){return r>=2?'S':r>=1.7?'A':r>=1.35?'B':r>=1?'C':'D'}
function scoreWave(s){
  if(s.paid)return;
  const t=tally(s),n=s.enemies.length;
  const rows=[
    ['Abates',100*n],['Críticos e tiros na cabeça',50*t.crit+30*t.head],
    ['Interrupções e defesas',40*t.stops+60*t.blocks],['Fogo amigo',150*t.blast],
    ['Reação em cadeia',t.chain>=3?200:0],['Economia de guerra',t.shots===1?150:0],
    ['Intocável',t.hurt?0:300],['Erros',-20*t.miss]
  ];
  const points=Math.max(0,rows.reduce((v,r)=>v+r[1],0)),rank=grade(points/(100*n));
  const coins=Math.round((12+points/35)*({S:1.5,A:1.25,B:1,C:.75,D:.5})[rank]);
  s.paid=true;s.stock[7]+=coins;sortie.kills+=n;sortie.score+=points;
  const last=s.enemies[0].boss;
  openPage({score:true,rows,points,rank,coins,s,start:performance.now(),actions:[
    [last?'Concluir':s.gate?'Próxima leva':'Ir ao mercador',()=>{
      closePage();
      if(s.gate){
        if(!s.ammo&&!s.shotgunAmmo&&!s.stock[4]&&!s.stock[5])s.ammo=6;
        saveRoute(s.wave+1,s);
      }else finishFight();
    }]
  ]});
  sound('chime');
}
function difficulty(s){
  return sortie?1+sortie.stage*.25+(s.wave-1)*.03:1;
}
function configureFoes(s){
  if(!sortie)return;
  for(const z of s.enemies){
    if(!z.boss)z.hp=z.maxHp=Math.round(z.hp*(1+.15*sortie.stage));
    z.tempo=1+.05*sortie.stage;
  }
}
