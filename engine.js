
const bg=new Image(),sp=new Image(),idle=new Image();bg.src='assets/cenario.webp';sp.src='assets/walk_v007.webp';idle.src='assets/idle_v007.webp';const c=document.querySelector('canvas'),g=c.getContext('2d'),j=document.querySelector('#joy'),k=document.querySelector('#knob'),msg=document.querySelector('#msg');let x=830,y=500,dx=0,dy=0,t=0,face=0,keys={},notice='';// Walkable ground traced against the background; coordinates in original world space.
const walk=[[640,180],[800,165],[850,235],[900,320],[980,365],[1100,380],[1170,380],[1260,390],[1340,405],[1430,415],[1500,425],[1560,445],[1600,465],[1600,550],[1510,545],[1430,532],[1380,520],[1350,515],[1300,525],[1290,585],[1260,620],[1210,642],[1150,645],[1090,650],[1060,660],[1030,675],[980,740],[950,800],[900,900],[620,900],[590,850],[555,810],[525,775],[550,750],[600,725],[620,695],[635,665],[645,635],[630,605],[610,570],[600,530],[585,490],[600,450],[620,390],[610,300]];
const obstacles=[[[1169,438],[1190,432],[1222,437],[1240,450],[1228,465],[1190,469],[1158,460],[1153,449]],[[1340,365],[1435,365],[1460,392],[1415,405],[1340,397]]];
function inside(x,y,poly){let v=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])v=!v;}return v;}
function valid(x,y){return [[0,0],[-5,0],[5,0],[0,-3],[0,3]].every(([dx,dy])=>inside(x+dx,y+dy,walk)&&!obstacles.some(p=>inside(x+dx,y+dy,p)));}
function move(e){let r=j.getBoundingClientRect(),u=e.clientX-r.left-r.width/2,v=e.clientY-r.top-r.height/2,n=Math.max(r.width*.35,Math.hypot(u,v));dx=u/n;dy=v/n;k.style.transform=`translate(${dx*r.width*.29}px,${dy*r.width*.29}px)`}j.onpointerdown=e=>{j.setPointerCapture(e.pointerId);move(e)};j.onpointermove=e=>{if(j.hasPointerCapture(e.pointerId))move(e)};j.onpointerup=j.onpointercancel=j.onlostpointercapture=()=>{dx=dy=0;k.style.transform='none'};onkeydown=e=>{keys[e.key]=true};onkeyup=e=>{keys[e.key]=false};document.querySelector('#a').onclick=()=>{notice=Math.hypot(x-1300,y-430)<110?'A porta está fechada.':'Nada para interagir aqui.'};document.querySelector('#b').onclick=()=>notice='';document.querySelector('#reset').onclick=()=>{x=830;y=500;notice=''};// Distance-driven gait: one contact-to-contact step per 48 world pixels.
const stepDistance=48;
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
let last=0;function frame(now){let dt=Math.min(32,now-last||16)/16;last=now;let u=dx+(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),v=dy+(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0),n=Math.max(1,Math.hypot(u,v));u=u/n*2.4*dt;v=v/n*2.4*dt;let ox=x,oy=y;if(valid(x+u,y))x+=u;if(valid(x,y+v))y+=v;let moving=Math.hypot(x-ox,y-oy)>.03;if(Math.hypot(u,v)>.15){let next=Math.abs(u)>Math.abs(v)?(u>0?1:3):(v>0?0:2);if(next!==face)t=0;face=next;}animate(moving,face,Math.hypot(x-ox,y-oy));let cx=Math.max(0,Math.min(872,x-400)),cy=Math.max(0,Math.min(491,y-225));if(bg.complete&&bg.naturalWidth)g.drawImage(bg,cx,cy,800,450,0,0,800,450);let px=x-cx,py=y-cy;g.fillStyle='#0006';g.beginPath();g.ellipse(px,py,20,7,0,0,7);g.fill();if(sp.complete&&sp.naturalWidth){let f=anim.frame;if(anim.state==='idle'&&idle.complete&&idle.naturalWidth){g.drawImage(idle,face*96,0,96,144,px-40,py-115,80,120)}else{g.drawImage(sp,f*96,face*144,96,144,px-40,py-115,80,120)}}// Foreground rock silhouette, drawn from the original background after the actor.
if(bg.complete&&bg.naturalWidth&&y<675&&x>1000&&x<1340){
g.save();g.beginPath();const rock=[[1080,649],[1082,622],[1090,609],[1102,604],[1110,590],[1120,568],[1125,552],[1137,548],[1150,546],[1163,548],[1175,543],[1190,545],[1204,543],[1218,542],[1231,548],[1244,548],[1253,559],[1266,568],[1274,586],[1283,604],[1293,623],[1298,649],[1298,675],[1270,696],[1210,710],[1150,705],[1100,686]];
rock.forEach(([rx,ry],n)=>n?g.lineTo(rx-cx,ry-cy):g.moveTo(rx-cx,ry-cy));g.closePath();g.clip();g.drawImage(bg,cx,cy,800,450,0,0,800,450);g.restore();}
// Fence: separate opaque wooden members, leaving the gaps transparent.
if(bg.complete&&bg.naturalWidth&&y<570&&x>1300){
const fence=[[[1355,431],[1371,431],[1371,535],[1354,535]],[[1488,465],[1507,465],[1507,574],[1488,574]],[[1609,480],[1627,480],[1627,566],[1609,566]],[[1367,470],[1495,493],[1495,508],[1367,486]],[[1500,493],[1618,505],[1618,520],[1500,508]],[[1367,514],[1495,541],[1495,554],[1367,528]],[[1500,541],[1618,550],[1618,563],[1500,554]]];
g.save();g.beginPath();for(const p of fence){p.forEach(([rx,ry],n)=>n?g.lineTo(rx-cx,ry-cy):g.moveTo(rx-cx,ry-cy));g.closePath();}g.clip();g.drawImage(bg,cx,cy,800,450,0,0,800,450);g.restore();}
// Stump and axe foreground: collision at roots, silhouette above them.
if(bg.complete&&bg.naturalWidth&&y<455&&x>1090&&x<1300){
const stump=[[1148,441],[1158,425],[1162,401],[1170,392],[1183,389],[1176,380],[1183,373],[1193,380],[1199,389],[1239,350],[1245,355],[1206,394],[1221,397],[1234,405],[1237,433],[1244,449],[1232,458],[1214,461],[1192,459],[1175,463],[1155,455]];
g.save();g.beginPath();stump.forEach(([rx,ry],n)=>n?g.lineTo(rx-cx,ry-cy):g.moveTo(rx-cx,ry-cy));g.closePath();g.clip();g.drawImage(bg,cx,cy,800,450,0,0,800,450);g.restore();}
msg.textContent=notice||'V0.0.15 • Explore';requestAnimationFrame(frame)}requestAnimationFrame(frame);