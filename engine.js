const ne45=new Image();ne45.src='assets/leon_ne_v052.webp';
const se44=new Image();se44.src='assets/leon_se_v044.webp';
const east43=new Image();east43.src='assets/leon_east_v043.webp';
const north42=new Image();north42.src='assets/leon_north_v042.webp';
const ready41=new Image(),south41=new Image();ready41.src='assets/leon_ready_v041.webp';south41.src='assets/leon_south_v041.webp';let phase41=0;

const paletteCache=new WeakMap();
function paletteStats(img){const cv=document.createElement('canvas');cv.width=img.naturalWidth;cv.height=img.naturalHeight;const ctx=cv.getContext('2d');ctx.drawImage(img,0,0);const d=ctx.getImageData(0,0,cv.width,cv.height).data;let sum=0,n=0;for(let j=0;j<d.length;j+=4){if(d[j+3]<220)continue;let l=.2126*d[j]+.7152*d[j+1]+.0722*d[j+2];if(l>25&&l<220){sum+=l;n++;}}return {cv,ctx,mean:sum/Math.max(1,n)};}
function harmonized(img){if(img===se44||!se44.complete||!se44.naturalWidth)return img;if(paletteCache.has(img))return paletteCache.get(img);try{const ref=paletteStats(se44),src=paletteStats(img);const gain=Math.max(.78,Math.min(1.22,ref.mean/Math.max(1,src.mean)));const data=src.ctx.getImageData(0,0,src.cv.width,src.cv.height);for(let j=0;j<data.data.length;j+=4){for(let c=0;c<3;c++)data.data[j+c]=Math.min(255,data.data[j+c]*gain);}src.ctx.putImageData(data,0,0);paletteCache.set(img,src.cv);return src.cv;}catch{return img;}}
const leon38=new Image();let gait38=0, bounds39=[],scale39=[];
leon38.onload=()=>{const cv=document.createElement('canvas');cv.width=768;cv.height=1152;const ctx=cv.getContext('2d');ctx.drawImage(leon38,0,0);for(let r=0;r<8;r++){let heights=[];for(let f=0;f<8;f++){let a=ctx.getImageData(f*96,r*144,96,144).data,l=96,t=144,b=-1,rr=-1;for(let y=0;y<144;y++)for(let x=0;x<96;x++)if(a[(y*96+x)*4+3]>100){l=Math.min(l,x);rr=Math.max(rr,x);t=Math.min(t,y);b=Math.max(b,y);}let h=b-t+1;bounds39[r*8+f]=h>0?{l,t,b,w:rr-l+1,h}:null;if(h>0)heights.push(h);}heights.sort((a,b)=>a-b);scale39[r]=heights.length?100/heights[Math.floor(heights.length/2)]:.85;}};
leon38.src='assets/leon_walk_v038.webp';

const torso=new Image();torso.src='assets/torso_v023.webp';const torsoBounds=[];torso.onload=()=>{const cv=document.createElement('canvas');cv.width=torso.naturalWidth;cv.height=torso.naturalHeight;const ctx=cv.getContext('2d');ctx.drawImage(torso,0,0);for(let d=0;d<8;d++){const a=ctx.getImageData(d*96,0,96,82).data;let top=82,bottom=-1;for(let y=0;y<82;y++)for(let x=0;x<96;x++)if(a[(y*96+x)*4+3]>100){top=Math.min(top,y);bottom=Math.max(bottom,y);}torsoBounds[d]=bottom>top?[top,bottom-top+1]:[0,82];}};const bg=new Image(),sp=new Image(),idle=new Image();bg.src='assets/cenario.webp';sp.src='assets/walk_v007.webp';idle.src='assets/idle_v007.webp';const c=document.querySelector('canvas'),g=c.getContext('2d'),j=document.querySelector('#joy'),k=document.querySelector('#knob'),msg=document.querySelector('#msg');let x=830,y=500,dx=0,dy=0,t=0,face=0,keys={},notice='';// Walkable ground traced against the background; coordinates in original world space.
function rounded(poly){return poly.flatMap((p,i)=>{let a=poly[(i+poly.length-1)%poly.length],b=poly[(i+1)%poly.length];let q=[p[0]*.8+a[0]*.2,p[1]*.8+a[1]*.2],s=[p[0]*.8+b[0]*.2,p[1]*.8+b[1]*.2];return Array.from({length:5},(_,j)=>{let t=j/4,k=1-t;return [k*k*q[0]+2*k*t*p[0]+t*t*s[0],k*k*q[1]+2*k*t*p[1]+t*t*s[1]];});});}
const walk=rounded([[640,180],[800,165],[850,235],[900,320],[980,365],[1100,380],[1260,390],[1340,405],[1500,425],[1600,465],[1635,570],[1640,650],[1580,690],[1460,680],[1350,635],[1320,650],[1320,735],[1250,800],[1150,850],[1000,935],[580,935],[555,890],[530,850],[505,810],[500,775],[535,740],[580,715],[605,680],[615,640],[600,600],[575,550],[565,490],[580,450],[600,390],[610,300]]);
const obstacles=[[[1169,438],[1190,432],[1222,437],[1240,450],[1228,465],[1190,469],[1158,460],[1153,449]],[[1340,365],[1435,365],[1460,392],[1415,405],[1340,397]]].concat([rounded([[1090,650],[1150,640],[1240,640],[1290,665],[1290,715],[1240,740],[1150,725],[1090,700]]),rounded([[1190,735],[1250,710],[1300,735],[1320,780],[1270,815],[1200,800]]),[[1350,525],[1375,525],[1375,542],[1350,542]],[[1485,555],[1510,555],[1510,575],[1485,575]],[[1370,535],[1495,555],[1618,558],[1618,570],[1495,567],[1370,547]]]);
function inside(x,y,poly){let v=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])v=!v;}return v;}
const debug=0;function valid(x,y){if(debug===2)return x>=8&&x<=1664&&y>=8&&y<=933;return [[0,0],[-5,0],[5,0],[0,-3],[0,3]].every(([dx,dy])=>inside(x+dx,y+dy,walk)&&!obstacles.some(p=>inside(x+dx,y+dy,p)));}
function move(e){let r=j.getBoundingClientRect(),u=e.clientX-r.left-r.width/2,v=e.clientY-r.top-r.height/2,n=Math.max(r.width*.35,Math.hypot(u,v));dx=u/n;dy=v/n;k.style.transform=`translate(${dx*r.width*.29}px,${dy*r.width*.29}px)`}j.onpointerdown=e=>{j.setPointerCapture(e.pointerId);move(e)};j.onpointermove=e=>{if(j.hasPointerCapture(e.pointerId))move(e)};j.onpointerup=j.onpointercancel=j.onlostpointercapture=()=>{dx=dy=0;k.style.transform='none'};onkeydown=e=>{keys[e.key]=true};onkeyup=e=>{keys[e.key]=false};document.querySelector('#a').onclick=()=>{notice=Math.hypot(x-1300,y-430)<110?'A porta está fechada.':'Nada para interagir aqui.'};document.querySelector('#b').onclick=()=>notice='';document.querySelector('#reset').onclick=()=>{x=830;y=500;notice=''};// Distance-driven gait: one contact-to-contact step per 48 world pixels.
const stepDistance=56;
// Contact, passing, contact: provisional visual phase maps for each direction.
const gait=[[0,1,2,3,4,5,6,7],[0,4,5,6,7,8,9,10],[0,1,2,3,4,5,6,7],[0,3,4,5,6,7,8,9]];
const anim={state:'idle',face:0,frame:0,progress:0};
function animate(moving,direction,distance){
 anim.face=direction;
 if(!moving){anim.state='idle';anim.progress=0;anim.frame=0;return;}
 anim.state='walk';anim.progress=(anim.progress+distance)%(2*stepDistance);
 const sequence=gait[direction];
 anim.frame=sequence[Math.min(sequence.length-1,Math.floor(anim.progress/(2*stepDistance)*sequence.length))];
}
const modelMode=0;
let heading=Math.PI/2;function bodyPose(){const p=anim.progress/(2*stepDistance)*Math.PI*2,m=anim.state==='walk'?1:0;return {bob:m*2.4*Math.sin(2*p-Math.PI/2),sway:m*2.5*Math.sin(p)*Math.sin(heading),tilt:m*(.035*Math.sin(p)*Math.sin(heading)+.045*Math.cos(heading))};}
function drawLegs(px,py){
 const moving=anim.state==='walk',phase=anim.progress/(2*stepDistance);
 const forward=[Math.cos(heading),Math.sin(heading)],side=[forward[1],-forward[0]];
 const {bob,sway}=bodyPose();
 const legs=[-1,1].map((sign,index)=>{
 let p=(phase+index*.5)%1,stance=p<.6;
 let q=stance?p/.6:(p-.6)/.4;
 let travel=moving?(stance?22-44*q:-22+44*(q*q*(3-2*q))):0;
 let lift=moving&&!stance?8*Math.sin(Math.PI*q):0;
 let lateral=sign*9;
 let hip=[px+sway+side[0]*lateral,py-45+bob+side[1]*lateral*.35];
 let foot=[px+side[0]*lateral+forward[0]*travel,py+side[1]*lateral*.35+forward[1]*travel*.58-lift];
 let knee=[(hip[0]+foot[0])/2+forward[0]*(4+lift*.3),(hip[1]+foot[1])/2+forward[1]*3-lift*.2];
 return {hip,knee,foot,depth:foot[1]+lift,sign};
 }).sort((a,b)=>a.depth-b.depth);
 g.save();g.lineCap='round';g.lineJoin='round';
 function line(points,width,color){g.beginPath();points.forEach((p,n)=>n?g.lineTo(...p):g.moveTo(...p));g.lineWidth=width;g.strokeStyle=color;g.stroke();}
 function cloth(sx,hip,knee,foot){
 const pts=[hip,knee,foot], widths=[9.5,7.6,6];
 function center(t){let u=1-t;return [u*u*hip[0]+2*u*t*(2*knee[0]-(hip[0]+foot[0])/2)+t*t*foot[0],u*u*hip[1]+2*u*t*(2*knee[1]-(hip[1]+foot[1])/2)+t*t*foot[1]];}
 function edge(t,sign){let p=center(t),a=center(Math.max(0,t-.01)),b=center(Math.min(1,t+.01)),dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1,w=t<.5?widths[0]+(widths[1]-widths[0])*t*2:widths[1]+(widths[2]-widths[1])*(t-.5)*2;return [p[0]+sign*dy/n*w,p[1]-sign*dx/n*w];}
 const N=24;
 g.save();g.beginPath();for(let j=0;j<=N;j++){let p=edge(j/N,-1);j?g.lineTo(...p):g.moveTo(...p);}for(let j=N;j>=0;j--)g.lineTo(...edge(j/N,1));g.closePath();g.clip();g.fillStyle='#41463e';g.fill();
 for(let j=0;j<N;j++){let t=j/N,t1=(j+1)/N,L=edge(t,-1),R=edge(t,1),B=edge(t1,-1),h=42/N;g.save();g.transform((R[0]-L[0])/13,(R[1]-L[1])/13,(B[0]-L[0])/h,(B[1]-L[1])/h,L[0],L[1]);g.drawImage(idle,sx,82+j*h,13,h,0,0,13,h+.65);g.restore();}
 g.restore();
 }
 if(idle.complete&&idle.naturalWidth){g.drawImage(idle,34,74,28,13,px+sway-17,py-45+bob-5,34,12);}
 for(const l of legs){let {hip,knee,foot}=l;if(idle.complete&&idle.naturalWidth){const sx=l.sign<0?34:49;cloth(sx,hip,knee,foot);g.save();g.translate(foot[0],foot[1]);g.rotate(Math.atan2(forward[1],forward[0])-Math.PI/2);g.drawImage(idle,sx,123,14,14,-6,-6,12,14);g.restore();}else{line([hip,knee,foot],12,'#44483f');}}
 g.restore();
}
const aimSprites=[0,1,2].map(n=>{const im=new Image();im.src='assets/aim61_'+n+'.webp';return im;});let aimPose=1,aimX=3,aimY=2,aimLast=0;const aim64=new Image();aim64.src='assets/aim64.webp';const shotgun107=new Image();shotgun107.src='assets/shotgun_combat_forward_v107.webp';const battleLeon=new Image();battleLeon.src='assets/leon_battle_v059.webp';const battleBg=new Image();battleBg.src='assets/battle_v058.webp';const encounter={x:1430,y:510,r:48};let encounterAt=null,battle=false;
function resetEncounter(){weaponBtn107.hidden=true;combat89=null;selected88=3;held88=false;repeat88=0;aimPose=1;aimX=3;aimY=2;aimLast=0;encounterAt=null;battle=false;dx=dy=velX=velY=0;keys={};k.style.transform='none';}
const originalReset=document.querySelector('#reset').onclick;document.querySelector('#reset').onclick=()=>{resetEncounter();originalReset();};
document.querySelector('#testCombat').onclick=()=>{resetEncounter();encounterAt=performance.now();};const aimBoard={x:220,y:125,w:360,h:190};function aimCell(){const x=80+aimX/6*640,y=25+aimY/4*300;return {col:Math.max(0,Math.min(6,Math.floor((x-aimBoard.x)/aimBoard.w*7))),row:Math.max(0,Math.min(4,Math.floor((y-aimBoard.y)/aimBoard.h*5)))};}function drawAimBoard(){let b=aimBoard,a=aimCell(),w=b.w/7,h=b.h/5;g.save();g.strokeStyle='rgba(100,190,255,.65)';g.lineWidth=1;g.fillStyle='rgba(110,210,140,.22)';g.fillRect(b.x+a.col*w,b.y+a.row*h,w,h);for(let n=0;n<=7;n++){g.beginPath();g.moveTo(b.x+n*w,b.y);g.lineTo(b.x+n*w,b.y+b.h);g.stroke();}for(let n=0;n<=5;n++){g.beginPath();g.moveTo(b.x,b.y+n*h);g.lineTo(b.x+b.w,b.y+n*h);g.stroke();}g.restore();}const enemy86={x:400,y:80,s:.78};const points86=[['Testa',48,23],['Braço direito',28,53],['Braço esquerdo',66,53],['Tronco',48,72],['Perna direita',38,99],['Perna esquerda',57,99],['Pé direito',40,128],['Pé esquerdo',57,128]];function drawEnemy86(){let a=enemy86;if(!south41.complete||south41.naturalWidth!==384)return;g.save();if('filter' in g)g.filter='brightness(0.65) saturate(0.45)';g.drawImage(south41,0,0,96,144,a.x-48*a.s,a.y,96*a.s,144*a.s);g.restore();}function drawPoints86(){let a=enemy86,mx=80+aimX/6*640,my=25+aimY/4*300,selected=null,best=10;g.save();for(let [name,x,y] of points86){let px=a.x+(x-48)*a.s,py=a.y+y*a.s,d=Math.hypot(mx-px,my-py);if(name===points86[selected88][0]){selected=name;}g.beginPath();g.arc(px,py,3,0,Math.PI*2);g.fillStyle=name===points86[selected88][0]?'#ffda68':'#e9e4cc';g.fill();g.strokeStyle='#222';g.lineWidth=1;g.stroke();}if(selected){g.font='bold 14px sans-serif';g.fillStyle='#fff1bd';g.textAlign='center';g.fillText(selected,a.x,a.y-8);}g.restore();}let selected88=3,repeat88=0,held88=false;function selectTarget88(u,v,now){const points=enemy86.points||points86;let mag=Math.hypot(u,v);if(mag<.25){held88=false;}else if(!held88||now>=repeat88){let p=points86[selected88],best=Infinity,next=selected88;for(let j=0;j<points86.length;j++){if(j===selected88)continue;let q=points86[j],x=q[1]-p[1],y=q[2]-p[2],d=Math.hypot(x,y),dot=(x*u+y*v)/(d*mag);if(dot<.45)continue;let score=d/(dot*dot);if(score<best){best=score;next=j;}}selected88=next;held88=true;repeat88=now+330;}let p=points[selected88],x=enemy86.x+(p[1]-48)*enemy86.s,y=enemy86.y+p[2]*enemy86.s;aimX=(x-80)/640*6;aimY=(y-25)/300*4;}const walk97=new Image();walk97.src='assets/villager_walk_v097.webp';const villager97=new Image();villager97.src='assets/villager_idle_v097.webp';let combat89=null;
// V103: attackReach is the stopping distance, independent of the starting distance.
// Provisional movement tuning in board-distance units per second.
const enemyClasses102={
 unarmed:{moveSpeed:4/14,attackReach:0,threat:1,attackSeconds:1.6,hp:60,damage:15,label:'Desarmado'},
 fork:{moveSpeed:2/16,attackReach:2,threat:3,attackSeconds:1.6,hp:60,damage:15,label:'Garfo',prepDistance:.12,swingSeconds:1.0,strikeDistance:.60},
 axe:{moveSpeed:3/15,attackReach:1,threat:2,attackSeconds:1.6,hp:60,damage:15,label:'Machado',prepDistance:.10,swingSeconds:1.05,strikeDistance:.35}
};
const anatomicalOffsets102={
 unarmed:[[0,23],[-23,59],[23,59],[0,64],[-8,99],[8,99],[-9,130],[8,130]],
 fork:[[0,27],[-19,59],[24,49],[0,60],[-9,100],[9,100],[-9,131],[8,130]],
 axe:[[0,18],[-23,50],[25,46],[0,61],[-9,96],[10,96],[-10,131],[9,131]]
};
// V105: anatomical landmarks in the six attack cells, relative to the body anchor.
// Offsets include the renderer's -4px top adjustment; target selection itself keeps a stable directional grid.
const attackOffsets105={
 fork:[
 [[0,26],[-21,51],[20,50],[0,62],[-9,98],[12,101],[-13,134],[17,135]],
 [[0,32],[-22,56],[20,58],[0,66],[-9,99],[14,102],[-14,134],[17,135]],
 [[0,34],[-18,52],[19,53],[0,64],[-9,99],[16,102],[-12,129],[18,135]],
 [[0,35],[-18,53],[15,50],[0,68],[-12,98],[13,103],[-17,120],[12,135]],
 [[0,35],[-16,53],[14,53],[0,66],[-15,96],[9,103],[-23,120],[8,135]],
 [[0,23],[-19,51],[20,47],[0,60],[-11,98],[10,107],[-15,128],[11,135]]
 ],
 axe:[
 [[0,23],[-23,54],[23,51],[0,65],[-16,99],[17,99],[-30,135],[30,135]],
 [[-3,25],[-17,50],[20,46],[0,60],[-16,99],[15,99],[-29,135],[31,135]],
 [[0,36],[-18,29],[18,29],[0,60],[-12,97],[15,102],[-20,132],[18,135]],
 [[0,20],[-13,52],[13,52],[0,60],[-16,100],[17,105],[-22,125],[17,135]],
 [[0,24],[-13,53],[13,53],[0,63],[-15,103],[18,107],[-23,125],[20,136]],
 [[-4,22],[-20,49],[23,45],[0,61],[-14,98],[17,103],[-26,133],[28,135]]
 ]
};
function enemyPoints102(z){
 const frame=attackFrame105(z);const offsets=frame>=0&&attackAssetReady105(z.kind)?attackOffsets105[z.kind][frame]:anatomicalOffsets102[z.kind];
 return points86.map(([name],i)=>[name,48+offsets[i][0],offsets[i][1]]);
}
function init89(){
 return {hp:100,ammo:24,shotgunAmmo:3,weapon:'pistol',shotgunFlash:0,shotgunDir:1,charge:1,target:0,last:0,log:'A: disparar | B: trocar alvo',end:'',flash:0,
 threat:movementEnemies99.reduce((sum,z)=>sum+enemyClasses102[z.kind].threat,0),
 enemies:movementEnemies99.map((z,id)=>{const stats=enemyClasses102[z.kind];return {...z,id,hp:stats.hp,maxHp:stats.hp,d:z.startDistance,charge:0,stun:0,slow:1,hit:0,attack105:null};})};
}
// V104: stronger perspective, with scale and ground contact sharing the same projection; keep lateral lanes.
// The board distance remains at weapon reach; only the attack animation changes apparent depth.
const impactFraction105=.43,returnFraction105=.62;
function ease105(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);}
function lunge105(z){
 const a=z.attack105,p=enemyClasses102[z.kind];if(!a||!p.swingSeconds)return 0;
 if(a.cancelled)return a.from*(1-ease105(a.t/.30));
 const t=a.t/p.swingSeconds;
 if(t<impactFraction105)return ease105(t/impactFraction105);
 if(t<=returnFraction105)return 1;
 return 1-ease105((t-returnFraction105)/(1-returnFraction105));
}
function visibleDistance105(z){
 const p=enemyClasses102[z.kind];return p.swingSeconds?z.d-(p.attackReach-p.strikeDistance)*lunge105(z):z.d;
}
function geom89(z){
 const q=Math.max(0,Math.min(1,(4-visibleDistance105(z))/4)),p=q*(1.65-.65*q),s=.78+1.58*p;
 return {x:400+z.lane*(80+q*125)*(1-.28*lunge105(z)),y:192.32+p*230-144*s,s};
}
function chance89(z){if(combat89?.weapon==='shotgun')return 100;return Math.max(35,Math.min(98,[65,80,80,95,85,85,70,70][selected88]+(2-visibleDistance105(z))*5));}
function attackFrame105(z){
 const p=enemyClasses102[z.kind];if(!p.swingSeconds||movementTest95)return -1;
 if(z.attack105){
  if(z.attack105.cancelled)return 5;
  const t=z.attack105.t/p.swingSeconds;
  return t<.12?2:t<impactFraction105?3:t<returnFraction105?4:5;
 }
 if(z.stun>0)return -1;
 if(z.d>p.attackReach){const remaining=z.d-p.attackReach;return remaining>p.prepDistance?-1:remaining>p.prepDistance*.5?0:1;}
 return z.charge<.48?1:2;
}
function interruptAttack105(z){
 if(z.attack105&&!z.attack105.cancelled){const from=lunge105(z);z.attack105={cancelled:true,t:0,from};}
 z.charge=0;
}
function hitLeon105(c,p){
 c.hp=Math.max(0,c.hp-p.damage);c.log='Leon sofreu '+p.damage+' de dano';c.hurt=.35;if(!c.hp)c.end='DERROTA';
}
function updateEnemy105(c,z,dt){
 if(z.hp<=0)return;
 z.hit=Math.max(0,z.hit-dt);
 const p=enemyClasses102[z.kind],stunned=z.stun>0;z.stun=Math.max(0,z.stun-dt);
 if(z.attack105?.cancelled){z.attack105.t+=dt;if(z.attack105.t>=.30)z.attack105=null;return;}
 if(stunned)return;
 if(z.attack105){
  const a=z.attack105;a.t=Math.min(p.swingSeconds,a.t+dt);
  if(!a.hit&&a.t>=p.swingSeconds*impactFraction105){a.hit=true;z.charge=0;hitLeon105(c,p);}
  if(a.t>=p.swingSeconds){z.attack105=null;z.charge=0;}
  return;
 }
 let atbDt=dt;
 if(z.d>p.attackReach){
  const speed=p.moveSpeed*z.slow,remaining=z.d-p.attackReach;
  z.d-=Math.min(remaining,dt*speed);atbDt=0;
  if(z.d-p.attackReach<1e-9){z.d=p.attackReach;atbDt=Math.max(0,dt-remaining/speed);}
 }
 if(z.d<=p.attackReach){
  z.charge=Math.min(1,z.charge+atbDt/p.attackSeconds);
  if(z.charge>=1){
   if(p.swingSeconds)z.attack105={t:0,hit:false};
   else{z.charge=0;hitLeon105(c,p);}
  }
 }
}
function cycle89(){
 let c=combat89;if(!c||c.end)return;
 for(let i=1;i<c.enemies.length;i++){const id=(c.target+i)%c.enemies.length;if(c.enemies[id].hp>0){c.target=id;selected88=3;held88=false;repeat88=0;return;}}
}
// V107: the two weapons share the player's ATB but maintain independent ammunition.
function ammo107(c){return c.weapon==='shotgun'?c.shotgunAmmo:c.ammo;}
function weaponLabel107(c){return c.weapon==='shotgun'?'Cal. 12':'Pistola';}
function shotgunColumn107(z){return z.lane<0?0:z.lane>0?2:1;}
function updateWeaponButton107(c){
 weaponBtn107.hidden=false;
 const next=c.weapon==='shotgun'?'Pistola':'12';
 const label='Usar '+next;
 if(weaponBtn107.textContent!==label)weaponBtn107.textContent=label;
}
function switchWeapon107(){
 const c=combat89;if(!c||c.end)return;
 c.weapon=c.weapon==='pistol'?'shotgun':'pistol';updateWeaponButton107(c);
 c.log=weaponLabel107(c)+' equipada | '+ammo107(c)+' mun.';
}
function fireShotgun107(c,z){
 c.shotgunAmmo--;c.charge=0;c.flash=.12;c.shotgunFlash=.18;c.shotgunDir=shotgunColumn107(z);
 z.hp=0;z.hit=.22;let interrupted=0;
 for(const o of c.enemies){
  if(o===z||o.hp<=0)continue;
  // Reset preparations already underway, including committed but not yet landed strikes.
  // An approaching enemy (ATB still zero) is unaffected.
  if(o.charge>0||(o.attack105&&!o.attack105.cancelled&&!o.attack105.hit)){
   interruptAttack105(o);interrupted++;
  }
 }
 c.log='Cal. 12: abatido | Interrompidos: '+interrupted;
 cycle89();if(c.enemies.every(o=>o.hp<=0))c.end='VITÓRIA';
}
function fire89(){let c=combat89;if(!c||c.end||c.charge<1)return;if(!ammo107(c)){c.log='Sem munição para '+weaponLabel107(c)+'!';return;}let z=c.enemies[c.target];if(z.hp<=0)return;if(c.weapon==='shotgun'){fireShotgun107(c,z);return;}c.ammo--;c.charge=0;c.flash=.12;if(Math.random()*100>=chance89(z)){c.log='Errou!';return;}let damage=[36,18,18,24,16,16,12,12][selected88];z.hp=Math.max(0,z.hp-damage);z.hit=.22;c.log=points86[selected88][0]+' - '+damage+' PV';if(selected88!==3){z.stun=selected88>=4?1.4:.6;interruptAttack105(z);}if(selected88>=4){z.slow=.65;const lateral=(selected88===4||selected88===6)?-1:1;let other=c.enemies.find(o=>o.hp>0&&o.lane===z.lane+lateral&&Math.abs(o.d-z.d)<1);if(other){other.stun=1;interruptAttack105(other);c.log+=' | vizinho atrasado';}}if(z.hp<=0){cycle89();if(c.enemies.every(o=>o.hp<=0))c.end='VITÓRIA';}}
const weaponBtn107=document.querySelector('#weapon107');weaponBtn107.onclick=switchWeapon107;
const a89=document.querySelector('#a'),b89=document.querySelector('#b'),oldA89=a89.onclick,oldB89=b89.onclick;a89.onclick=()=>{if(encounterAt===null)oldA89();};b89.onclick=()=>{if(encounterAt===null)oldB89();};a89.onpointerdown=e=>{if(encounterAt!==null){e.preventDefault();fire89();}};b89.onpointerdown=e=>{if(encounterAt!==null){e.preventDefault();cycle89();}};
function bar89(x,y,w,p,color){g.fillStyle='#171914';g.fillRect(x,y,w,7);g.fillStyle=color;g.fillRect(x,y,w*Math.max(0,Math.min(1,p)),7);g.strokeStyle='#d0c8b0';g.strokeRect(x,y,w,7);}
const movementTest95=false; // active combat restored; the isolated preview remains available in code
// Eight equally spaced poses; phase follows the projected approach distance.
const villagerFrameCount97=8,villagerFrameW97=96,villagerFrameH97=144;
const villagerCycleDistance97=11.5;
function villagerFrame97(q,phaseOffset=0){return (Math.floor(Math.max(0,Math.min(1,q))*230/villagerCycleDistance97*villagerFrameCount97)+phaseOffset)%villagerFrameCount97;}
function drawVillager97(a,q,moving,phaseOffset=0){
 const scale=a.s,px=a.x-48*scale,py=a.y+4*scale;
 if(moving&&walk97.complete&&walk97.naturalWidth===768&&walk97.naturalHeight===144){
  g.drawImage(walk97,villagerFrame97(q,phaseOffset)*villagerFrameW97,0,villagerFrameW97,villagerFrameH97,px,py,96*scale,144*scale);
  return true;
 }
 if(villager97.complete&&villager97.naturalWidth===96&&villager97.naturalHeight===144){
  g.drawImage(villager97,px,py,96*scale,144*scale);
  return true;
 }
 return false;
}
// V0.0.98: isolated axe-carrier trial; approved unarmed renderer remains unchanged.
const movementEnemies99=[{kind:'unarmed',lane:-1,startDistance:4,phaseOffset:0},{kind:'fork',lane:0,startDistance:4,phaseOffset:2},{kind:'axe',lane:1,startDistance:4,phaseOffset:4}];
const axeWalk98=new Image(),axeReady98=new Image();
axeWalk98.src='assets/villager_axe_walk_v098.webp';
axeReady98.src='assets/villager_axe_ready_v098.webp';
const axeFrameW98=112,axeFrameH98=152;
// Apply an identical palette correction to every axe pose, keeping the source
// atlas, cell dimensions, silhouettes and movement timing intact.
const enemyPalette101=new WeakMap();
const clamp01_100=n=>Math.max(0,Math.min(1,n));
function gradeAxeColor100(r,g,b){
 const l=.2126*r+.7152*g+.0722*b;
 const warm=clamp01_100((r-g-8)/35)*clamp01_100((g-b-4)/25)*clamp01_100((l-65)/50);
 const channel=c=>((l+(c-l)*1.25-128)*1.18+128)*.94+warm*24;
 return [channel(r),channel(g),channel(b)];
}
function harmonizeEnemy101(img,grade){
 if(enemyPalette101.has(img))return enemyPalette101.get(img);
 try{
  const cv=document.createElement('canvas');cv.width=img.naturalWidth;cv.height=img.naturalHeight;
  const ctx=cv.getContext('2d');ctx.drawImage(img,0,0);
  const data=ctx.getImageData(0,0,cv.width,cv.height),p=data.data;
  for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const [r,g,b]=grade(p[i],p[i+1],p[i+2]);p[i]=r;p[i+1]=g;p[i+2]=b;}
  ctx.putImageData(data,0,0);enemyPalette101.set(img,cv);return cv;
 }catch{enemyPalette101.set(img,img);return img;}
}

function drawAxeVillager98(a,q,moving,phaseOffset=0){
 const scale=a.s,px=a.x-56*scale,py=a.y-4*scale;
 if(moving&&axeWalk98.complete&&axeWalk98.naturalWidth===896&&axeWalk98.naturalHeight===152){
  g.drawImage(harmonizeEnemy101(axeWalk98,gradeAxeColor100),villagerFrame97(q,phaseOffset)*axeFrameW98,0,axeFrameW98,axeFrameH98,px,py,axeFrameW98*scale,axeFrameH98*scale);
  return true;
 }
 if(axeReady98.complete&&axeReady98.naturalWidth===112&&axeReady98.naturalHeight===152){
  g.drawImage(harmonizeEnemy101(axeReady98,gradeAxeColor100),px,py,axeFrameW98*scale,axeFrameH98*scale);
  return true;
 }
 return false;
}
// V0.0.102: pitchfork carrier, same body height and contact baseline as the axe carrier.
const forkWalk101=new Image(),forkReady101=new Image();
forkWalk101.src='assets/villager_fork_walk_v101.webp';
forkReady101.src='assets/villager_fork_ready_v101.webp';
const forkFrameW101=136,forkFrameH101=152;
function gradeForkColor101(r,g,b){
 const l=.2126*r+.7152*g+.0722*b;
 const channel=c=>((l+(c-l)*1.20-128)*1.04+128)*1.03;
 return [channel(r),channel(g),channel(b)];
}
function drawForkVillager101(a,q,moving,phaseOffset=0){
 const scale=a.s,px=a.x-68*scale,py=a.y-4*scale;
 if(moving&&forkWalk101.complete&&forkWalk101.naturalWidth===1088&&forkWalk101.naturalHeight===152){
  g.drawImage(harmonizeEnemy101(forkWalk101,gradeForkColor101),villagerFrame97(q,phaseOffset)*forkFrameW101,0,forkFrameW101,forkFrameH101,px,py,forkFrameW101*scale,forkFrameH101*scale);
  return true;
 }
 if(forkReady101.complete&&forkReady101.naturalWidth===136&&forkReady101.naturalHeight===152){
  g.drawImage(harmonizeEnemy101(forkReady101,gradeForkColor101),px,py,forkFrameW101*scale,forkFrameH101*scale);
  return true;
 }
 return false;
}
const forkAttack105=new Image(),axeAttack105=new Image();
forkAttack105.src='assets/villager_fork_attack_v105.webp';
axeAttack105.src='assets/villager_axe_attack_v105.webp';
function attackAssetReady105(kind){
 const img=kind==='fork'?forkAttack105:kind==='axe'?axeAttack105:null;
 const w=kind==='fork'?136:112;
 return !!(img&&img.complete&&img.naturalWidth===w*6&&img.naturalHeight===152);
}
function drawAttack105(z,a,frame){
 if(frame<0||!attackAssetReady105(z.kind))return false;
 const fork=z.kind==='fork',img=fork?forkAttack105:axeAttack105,w=fork?136:112,scale=a.s;
 g.drawImage(harmonizeEnemy101(img,fork?gradeForkColor101:gradeAxeColor100),w*frame,0,w,152,a.x-w*.5*scale,a.y-4*scale,w*scale,152*scale);
 return true;
}
function drawEnemy102(z,a,q,moving){
 if(drawAttack105(z,a,attackFrame105(z)))return true;
 if(z.kind==='fork')return drawForkVillager101(a,q,moving,z.phaseOffset);
 if(z.kind==='axe')return drawAxeVillager98(a,q,moving,z.phaseOffset);
 return drawVillager97(a,q,moving,z.phaseOffset);
}
function movementPreview95(now){
 let elapsed=Math.max(0,now-encounterAt-850)/1000;
 if(battleBg.complete&&battleBg.naturalWidth)g.drawImage(battleBg,0,0,800,450);else{g.fillStyle='#282a23';g.fillRect(0,0,800,450);}
 // Independent positions in the same invisible depth/lane model used by the combat.
 const enemies=movementEnemies99.map(z=>({...z,d:Math.max(0,z.startDistance-elapsed*4/30)})).sort((a,b)=>b.d-a.d);
 for(const z of enemies){
  const a=geom89(z),q=(z.startDistance-z.d)/4,moving=elapsed>0&&z.d>0;
  drawEnemy102(z,a,q,moving);
 }
 msg.textContent='V0.0.107 • Teste de caminhada: três inimigos';
}
function drawShotgun107(c,z){
 if((c.weapon!=='shotgun'&&c.shotgunFlash<=0)||!shotgun107.complete||shotgun107.naturalWidth!==864||shotgun107.naturalHeight!==400)return false;
 const fired=c.shotgunFlash>0,col=fired?c.shotgunDir:shotgunColumn107(z),row=fired?1:0,w=288,h=200,s=247.5/175;
 g.drawImage(shotgun107,col*w,row*h,w,h,400-w*s/2,450-h*s,w*s,h*s);return true;
}
function battlePreview(now){if(movementTest95){movementPreview95(now);return;}let elapsed=now-encounterAt;if(elapsed<850){g.fillStyle='rgba(0,0,0,'+Math.min(1,elapsed/850)+')';g.fillRect(0,0,800,450);return;}if(!combat89)combat89=init89();let c=combat89,dt=Math.min(.05,Math.max(0,(now-(c.last||now))/1000));c.last=now;updateWeaponButton107(c);c.flash=Math.max(0,c.flash-dt);c.shotgunFlash=Math.max(0,c.shotgunFlash-dt);c.hurt=Math.max(0,(c.hurt||0)-dt);if(!c.end){c.charge=Math.min(1,c.charge+dt/2);for(let z of c.enemies){updateEnemy105(c,z,dt);if(c.end)break;}if(!ammo107(c)&&!c.end&&c.charge>=1)c.log='Sem munição para '+weaponLabel107(c)+'!';}
if(battleBg.complete&&battleBg.naturalWidth)g.drawImage(battleBg,0,0,800,450);else{g.fillStyle='#282a23';g.fillRect(0,0,800,450);}
for(let z of [...c.enemies].sort((a,b)=>visibleDistance105(b)-visibleDistance105(a))){
 if(z.hp<=0)continue;let a=geom89(z);g.save();
 if('filter' in g&&z.hit>0)g.filter='brightness(1.5)';
 drawEnemy102(z,a,(z.startDistance-z.d)/4,z.d>enemyClasses102[z.kind].attackReach&&z.stun<=0&&!c.end);g.restore();
 bar89(a.x-32,a.y-13,64,z.hp/z.maxHp,'#a74d42');bar89(a.x-32,a.y-4,64,z.charge,'#d3a34c');
 g.fillStyle='#fff';g.font='12px sans-serif';g.textAlign='center';
 g.fillText((z.id+1)+' '+enemyClasses102[z.kind].label+' | D '+visibleDistance105(z).toFixed(1),a.x,a.y-17);
}
let z=c.enemies[c.target],a=geom89(z);Object.assign(enemy86,a,{points:enemyPoints102(z)});if(!c.end)selectTarget88(dx+(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),dy+(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0),now);
if(!drawShotgun107(c,z)){
if(aim64.complete&&aim64.naturalWidth===1344&&aim64.naturalHeight===935){const s=247.5/175;g.drawImage(aim64,((aimCell().col>=2&&aimCell().col<=4)?3:(aimCell().col===6&&aimCell().row===2)?5:aimCell().col)*192,((aimCell().col>=2&&aimCell().col<=4&&aimCell().row<=1)||(aimCell().col>=5&&aimCell().row===2)?0:(aimCell().col===1&&aimCell().row===2)?1:aimCell().row)*187,192,187,400-96*s,450-187*s,192*s,187*s);}else if(aimSprites[1].complete&&aimSprites[1].naturalWidth){g.drawImage(aimSprites[1],272.7142857,202.5,254.5714286,247.5);}}
if(z.hp>0&&!c.end){let p=enemy86.points[selected88],mx=a.x+(p[1]-48)*a.s,my=a.y+p[2]*a.s;g.strokeStyle='#ffda68';g.lineWidth=2;g.beginPath();g.arc(mx,my,9,0,Math.PI*2);g.stroke();g.font='bold 14px sans-serif';g.fillStyle='#fff1bd';g.textAlign='center';g.fillText((c.weapon==='shotgun'?'Alvo':p[0])+' '+chance89(z)+'%',mx,my-13);}
if(c.hurt>0){g.fillStyle='rgba(180,20,15,.28)';g.fillRect(0,0,800,450);}if(c.flash>0){g.fillStyle='rgba(255,220,140,.16)';g.fillRect(0,0,800,450);}
g.fillStyle='#10130ddd';g.fillRect(270,8,260,48);g.font='bold 14px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText('LEON '+c.hp+' PV | '+weaponLabel107(c)+' '+ammo107(c),400,24);bar89(285,30,230,c.charge,c.charge>=1?'#77bc83':'#c5aa69');g.fillText((c.charge>=1?'PRONTO':'Recuperando')+' | Ameaça '+c.threat,400,51);g.fillStyle='#10130ddd';g.fillRect(225,405,350,35);g.fillStyle='#fff';g.fillText(c.log,400,427);if(c.end){g.fillStyle='#000b';g.fillRect(0,0,800,450);g.fillStyle='#fff';g.font='bold 34px serif';g.fillText(c.end,400,210);g.font='16px sans-serif';g.fillText('Reiniciar para testar novamente',400,240);}msg.textContent='V0.0.107 • A disparar / B trocar inimigo';}
let last=0,actorPhase=0,actorBlend=0,velX=0,velY=0;function frame(now){let dt=Math.min(32,now-last||16)/16;last=now;if(encounterAt!==null){battlePreview(now);requestAnimationFrame(frame);return;}let u=dx+(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),v=dy+(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0),n=Math.max(1,Math.hypot(u,v));u=u/n*2.4*dt;v=v/n*2.4*dt;velX+=(u-velX)*Math.min(1,.22*dt);velY+=(v-velY)*Math.min(1,.22*dt);u=velX;v=velY;let ox=x,oy=y;let turn=0;if(valid(x+u,y+v)){x+=u;y+=v;}else{if(valid(x+u,y))x+=u;if(valid(x,y+v))y+=v;}let moving=Math.hypot(x-ox,y-oy)>.03;if(Math.hypot(u,v)>.15){const target=Math.atan2(v,u);const delta=Math.atan2(Math.sin(target-heading),Math.cos(target-heading));turn=Math.sign(delta)*Math.min(Math.abs(delta),.13*dt);heading=Math.atan2(Math.sin(heading+turn),Math.cos(heading+turn));let next=Math.abs(u)>Math.abs(v)?(u>0?1:3):(v>0?0:2);if(next!==face)t=0;face=next;}animate(moving,face,Math.hypot(x-ox,y-oy));const travel=Math.hypot(x-ox,y-oy);actorPhase=(actorPhase+(travel+Math.abs(turn)*12)/60)%1;actorBlend+=((moving||Math.abs(turn)>.005?1:0)-actorBlend)*Math.min(1,.22*dt);let cx=Math.max(0,Math.min(872,x-400)),cy=Math.max(0,Math.min(491,y-225));if(bg.complete&&bg.naturalWidth)g.drawImage(bg,cx,cy,800,450,0,0,800,450);let px=x-cx,py=y-cy;g.save();g.translate(encounter.x-cx,encounter.y-cy);g.fillStyle='#0008';g.beginPath();g.ellipse(0,0,18,6,0,0,Math.PI*2);g.fill();g.strokeStyle='#b64b42';g.lineWidth=2;g.beginPath();g.ellipse(0,-4,15,8,0,0,Math.PI*2);g.stroke();g.fillStyle='#d46b59';g.font='bold 24px sans-serif';g.textAlign='center';g.fillText('!',0,-24);g.restore();g.fillStyle='#0006';g.beginPath();g.ellipse(px,py,20,7,0,0,7);g.fill();if(ready41.complete&&ready41.naturalWidth===768){let row=((Math.round((heading+Math.PI/2)/(Math.PI/4))%8)+8)%8;phase41=(phase41+travel/((row===1||row===7)?80:64))%1;let south=row===4&&moving&&south41.complete&&south41.naturalWidth===384;let north=row===0&&moving&&north42.complete&&north42.naturalWidth===384;let east=(row===2||row===6)&&moving&&east43.complete&&east43.naturalWidth===384;let se=(row===3||row===5)&&moving&&se44.complete&&se44.naturalWidth===384;let ne=(row===1||row===7)&&moving&&ne45.complete&&ne45.naturalWidth===384;let img=ne?ne45:se?se44:east?east43:north?north42:south?south41:ready41;let col=(ne||se||east||north||south)?Math.floor(phase41*4):row;let mirror=(ne&&row===7)||(east&&row===6)||(se&&row===5);let s=100/124;g.save();g.translate(px,py);if(mirror)g.scale(-1,1);const anchorAdjust=0;g.drawImage(harmonized(img),col*96,0,96,144,-48*s,(-136+anchorAdjust)*s,96*s,144*s);g.restore();}else drawActor3D(g,px,py,heading,actorPhase,actorBlend);// Foreground rock silhouette, drawn from the original background after the actor.
if(bg.complete&&bg.naturalWidth&&y<675&&x>1000&&x<1340){
g.save();g.beginPath();const rock=[[1080,649],[1082,622],[1090,609],[1102,604],[1110,590],[1120,568],[1125,552],[1137,548],[1150,546],[1163,548],[1175,543],[1190,545],[1204,543],[1218,542],[1231,548],[1244,548],[1253,559],[1266,568],[1274,586],[1283,604],[1293,623],[1298,649],[1298,675],[1270,696],[1210,710],[1150,705],[1100,686]];
rock.forEach(([rx,ry],n)=>n?g.lineTo(rx-cx,ry-cy):g.moveTo(rx-cx,ry-cy));g.closePath();g.clip();g.drawImage(bg,cx,cy,800,450,0,0,800,450);g.restore();}
// Fence depth is determined by the feet relative to the local fence baseline.
const fenceBase=535+Math.max(0,Math.min(260,x-1360))*.12;
if(bg.complete&&bg.naturalWidth&&y<fenceBase&&x>1300){
const fence=[[[1361,432],[1377,432],[1377,535],[1361,535]],[[1495,465],[1511,465],[1511,574],[1495,574]],[[1615,480],[1631,480],[1631,566],[1615,566]],[[1372,471],[1501,493],[1501,507],[1372,485]],[[1505,493],[1623,505],[1623,519],[1505,507]],[[1372,514],[1501,541],[1501,554],[1372,528]],[[1505,541],[1623,550],[1623,563],[1505,554]]];
g.save();for(const p of fence){g.beginPath();p.forEach(([rx,ry],n)=>n?g.lineTo(rx-cx,ry-cy):g.moveTo(rx-cx,ry-cy));g.closePath();g.save();g.clip();g.drawImage(bg,cx,cy,800,450,0,0,800,450);g.restore();}g.restore();}
// Stump and axe foreground: collision at roots, silhouette above them.
if(bg.complete&&bg.naturalWidth&&y<455&&x>1090&&x<1300){
const stump=[[1148,441],[1158,425],[1162,401],[1170,392],[1183,389],[1176,380],[1183,373],[1193,380],[1199,389],[1239,350],[1245,355],[1206,394],[1221,397],[1234,405],[1237,433],[1244,449],[1232,458],[1214,461],[1192,459],[1175,463],[1155,455]];
g.save();g.beginPath();stump.forEach(([rx,ry],n)=>n?g.lineTo(rx-cx,ry-cy):g.moveTo(rx-cx,ry-cy));g.closePath();g.clip();g.drawImage(bg,cx,cy,800,450,0,0,800,450);g.restore();}
if(debug){g.save();g.lineWidth=2;function outline(poly,color,fill){g.beginPath();poly.forEach(([a,b],n)=>n?g.lineTo(a-cx,b-cy):g.moveTo(a-cx,b-cy));g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=color;g.stroke();}outline(walk,'#00ff88','#00ff8815');for(const p of obstacles)outline(p,'#ff4040','#ff404044');g.strokeStyle='#ffff00';g.beginPath();g.ellipse(px,py,5,3,0,0,Math.PI*2);g.stroke();g.fillStyle='#fff';g.font='12px monospace';g.fillText(Math.round(x)+','+Math.round(y),px+9,py+14);g.restore();}if(Math.hypot(x-encounter.x,y-encounter.y)<encounter.r){encounterAt=now;dx=dy=velX=velY=0;keys={};k.style.transform='none';}msg.textContent=notice||'V0.0.107 • Explore';requestAnimationFrame(frame)}requestAnimationFrame(frame);