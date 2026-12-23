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
  routeSave={stage:sortie.stage,kills:sortie.kills,wave,kit:copyKit(s),levels:[...sortie.levels]};
  try{localStorage.setItem(routeKey,JSON.stringify(routeSave))}catch{}
}
const goods=[
  ['Elixir',12,'Recupera 35 PV agora'],
  ['Pistola',10,'Adiciona 8 balas'],
  ['Calibre 12',20,'Adiciona 2 cartuchos'],
  ['Lente',18,'Garante um acerto de pistola • Use em Itens'],
  ['Estimulante',14,'Acelera 3 recargas • Use em Itens'],
  ['Vitalidade',36,'+20 PV máximos e atuais por nível'],
  ['Cano',42,'Pistola • +15% de dano corporal por nível'],
  ['Coronha',38,'Calibre 12 • +15% na área de acerto por nível']
];
function price(i){return goods[i][1]+(i>=5?gear(i-5)*16:0)}
function openMarket(s){
  const reward=22+s.threat*2;
  // Apply the next stage reserve before purchases so paid rounds always stack.
  if(!s.gate)s.ammo=Math.max(s.ammo,[24,24,32,22][sortie.stage+1]||0);
  s.stock[7]+=reward;
  s.paid=true;
  sortie.kills+=s.enemies.length;
  openPage({market:true,s,selected:0,reward,feedback:'',actions:[]});
  sound('chime');
}
function buy(p){
  const {s,selected:i}=p,cost=price(i);
  if(i>=5&&gear(i-5)>=3)return p.feedback='Nível máximo';
  if(!i&&s.hp>=maxLife())return p.feedback='Vida cheia';
  if(s.stock[7]<cost)return p.feedback='Moedas insuficientes';
  s.stock[7]-=cost;
  if(!i)s.hp=Math.min(maxLife(),s.hp+35);
  if(i===1)s.ammo+=8;
  if(i===2)s.shotgunAmmo+=2;
  if(i===3)s.stock[6]++;
  if(i===4)s.stock[3]++;
  if(i>=5)sortie.levels[i-5]++;
  if(i===5)s.hp+=20;
  sound('loadItem');
  p.feedback=goods[i][0]+' • Compra feita';
}
function leaveMarket(s){
  closePage();
  if(s.gate){
    if(!s.ammo&&!s.shotgunAmmo&&!s.stock[4]&&!s.stock[5])s.ammo=6;
    saveRoute(s.wave+1,s);
  }
  else finishFight();
}
function drawMarket(p){
  const {s,selected:i}=p;
  g.save();p.boxes=[];
  shade(0,0,800,450);
  if(routeArt[3].naturalWidth)g.drawImage(routeArt[3],0,0,800,450);
  shade(282,12,505,426,'#0b1014ef');lineBox(282,12,505,426);
  function icon(n,x,y,size){
    if(shopArt.naturalWidth)g.drawImage(shopArt,n%3*160,Math.floor(n/3)*160,160,160,x,y,size,size);
  }
  shade(12,299,257,139,'#130e0bea');lineBox(12,299,257,139);
  ink('O Mercador',28,334,27,goldInk,'left',225,true);
  ink('Leva '+s.wave+' vencida   •   +'+p.reward+' moedas',28,361,15,paleInk,'left',220);
  ink('PV  '+s.hp+' / '+maxLife(),28,391,17,'#9be4b2');
  ink('Pistola  '+s.ammo+'     Cal. 12  '+s.shotgunAmmo,28,416,15);
  ink('PROVISÕES E MELHORIAS',299,45,17,goldInk);
  icon(8,683,19,34);ink(''+s.stock[7],765,45,21,goldInk,'right');
  goods.forEach(([name],n)=>{
    const x=298+n%4*119,y=62+Math.floor(n/4)*117;
    shade(x,y,112,110,n===i?'#58432d':'#1b2529');
    lineBox(x,y,112,110,n===i?'#ffdb88':'#656052');
    icon(n,x+28,y+4,56);
    ink(name,x+56,y+79,15,paleInk,'center',105);
    const level=n>=5?'Nv.'+gear(n-5)+'  •  ':'';
    ink(level+(n>=5&&gear(n-5)===3?'Máx.':price(n)+' m'),x+56,y+100,14,goldInk,'center');
    p.boxes.push([x,y,112,()=>{p.selected=n;p.feedback=''},110]);
  });
  ink(goods[i][2],299,320,16,paleInk,'left',467);
  ink(p.feedback||'Melhorias valem até o fim desta jornada.',299,347,15,goldInk);
  for(const [x,label,fn] of [[298,'Comprar',()=>buy(p)],[538,'Seguir',()=>leaveMarket(s)]]){
    shade(x,370,230,50,x===298?'#edc584':'#243339');lineBox(x,370,230,50);
    ink(label,x+115,402,19,x===298?'#20170d':paleInk,'center');
    p.boxes.push([x,370,230,fn,50]);
  }
  g.restore();
}
