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
const aimSprites=[0,1,2].map(n=>{const im=new Image();im.src='assets/aim61_'+n+'.webp';return im;});let aimPose=1;const battleLeon=new Image();battleLeon.src='assets/leon_battle_v059.webp';const battleBg=new Image();battleBg.src='assets/battle_v058.webp';const encounter={x:1430,y:510,r:48};let encounterAt=null,battle=false;
function resetEncounter(){aimPose=1;encounterAt=null;battle=false;dx=dy=velX=velY=0;keys={};k.style.transform='none';}
const originalReset=document.querySelector('#reset').onclick;document.querySelector('#reset').onclick=()=>{resetEncounter();originalReset();};
document.querySelector('#testCombat').onclick=()=>{resetEncounter();encounterAt=performance.now();};function battlePreview(now){let elapsed=now-encounterAt;let p=Math.min(1,elapsed/850);if(elapsed>=850&&battleBg.complete&&battleBg.naturalWidth){g.drawImage(battleBg,0,0,800,450);let aim=dx+(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);if(aim<-.25)aimPose=0;else if(aim>.25)aimPose=2;else if(Math.abs(dy)>.25||keys.ArrowUp||keys.ArrowDown)aimPose=1;if(aimSprites[aimPose].complete&&aimSprites[aimPose].naturalWidth){g.drawImage(aimSprites[aimPose],272.7142857,202.5,254.5714286,247.5);}else if(battleLeon.complete&&battleLeon.naturalWidth){const sh=247.5,sw=sh*battleLeon.naturalWidth/battleLeon.naturalHeight;g.drawImage(battleLeon,400-sw/2,202.5,sw,sh);}g.fillStyle='rgba(0,0,0,'+Math.max(0,1-(elapsed-850)/650)+')';g.fillRect(0,0,800,450);msg.textContent='V0.0.63 • Combate';return;}g.fillStyle='rgba(0,0,0,'+p+')';g.fillRect(0,0,800,450);if(p===1){battle=true;g.fillStyle='#c9c5b7';g.textAlign='center';g.font='24px serif';g.fillText('ENCONTRO',400,205);g.font='14px sans-serif';g.fillText('Cenário de combate em desenvolvimento',400,235);g.fillText('Reiniciar para testar novamente',400,265);g.textAlign='start';}msg.textContent='V0.0.63 • Combate';}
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
if(debug){g.save();g.lineWidth=2;function outline(poly,color,fill){g.beginPath();poly.forEach(([a,b],n)=>n?g.lineTo(a-cx,b-cy):g.moveTo(a-cx,b-cy));g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=color;g.stroke();}outline(walk,'#00ff88','#00ff8815');for(const p of obstacles)outline(p,'#ff4040','#ff404044');g.strokeStyle='#ffff00';g.beginPath();g.ellipse(px,py,5,3,0,0,Math.PI*2);g.stroke();g.fillStyle='#fff';g.font='12px monospace';g.fillText(Math.round(x)+','+Math.round(y),px+9,py+14);g.restore();}if(Math.hypot(x-encounter.x,y-encounter.y)<encounter.r){encounterAt=now;dx=dy=velX=velY=0;keys={};k.style.transform='none';}msg.textContent=notice||'V0.0.63 • Explore';requestAnimationFrame(frame)}requestAnimationFrame(frame);