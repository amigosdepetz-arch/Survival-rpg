// Equipment belongs to the current tactical run, separate from the chapter.
const routeArt=['assets/environments/route137-0.webp','assets/environments/route137-1.webp',
  'assets/environments/route137-2.webp','assets/environments/route137-3.webp'].map(src=>{
  const img=new Image();img.src=src;return img;
});
const shopArt=new Image();
shopArt.src='assets/supplies/shop137.webp';
function gear(i){return sortie?.levels?.[i]||0}
function maxLife(){return 100+20*gear(0)}
function saveRoute(wave,s){
  routeSave={stage:sortie.stage,score:sortie.score,kills:sortie.kills,wave,kit:copyKit(s),levels:[...sortie.levels]};
  try{localStorage.setItem(routeKey,JSON.stringify(routeSave))}catch{}
}
const goods=[
  ['Erva verde',9,0],['Erva vermelha',12,1],['Spray médico',28,2],
  ['Balas ×6',10,4],['Cartucho ×1',11,5],['Estimulante',14,3],['Mira de precisão',18,6],
  ['Vitalidade',45,'+20 PV máximos e atuais'],
  ['Cano',52,'+15% de dano corporal da pistola'],
  ['Coronha',48,'+15% na área de acerto da 12']
];
function price(i){return goods[i][1]+(i>=7?gear(i-7)*22:0)}
function openMarket(s){
  openPage({market:true,s,selected:0,feedback:'',actions:[]});
}
function buy(p){
  const {s,selected:i}=p,cost=price(i);
  if(i>=7&&gear(i-7)>=3)return p.feedback='Nível máximo';
  if(s.stock[7]<cost)return p.feedback='Moedas insuficientes';
  s.stock[7]-=cost;
  if(i<7)s.stock[goods[i][2]]++;
  else sortie.levels[i-7]++;
  if(i===7)s.hp+=20;
  sound('loadItem');
  p.feedback=goods[i][0]+(i<7?' no inventário':' equipada');
}
function leaveMarket(s){
  closePage();
  enterStage({stage:sortie.stage+1,kit:s,kills:sortie.kills,levels:sortie.levels,score:sortie.score});
}
