
const bg=new Image(),sp=new Image(),idle=new Image();bg.src='assets/cenario.webp';sp.src='assets/walk_v007.webp';idle.src='assets/idle_v007.webp';const c=document.querySelector('canvas'),g=c.getContext('2d'),j=document.querySelector('#joy'),k=document.querySelector('#knob'),msg=document.querySelector('#msg');let x=830,y=500,dx=0,dy=0,t=0,face=0,keys={},notice='';// Walkable ground traced against the background; coordinates in original world space.
const walk=[[640,180],[800,165],[850,235],[900,320],[980,365],[1100,380],[1170,380],[1260,390],[1340,405],[1430,415],[1470,445],[1380,460],[1350,490],[1300,525],[1290,585],[1260,620],[1210,642],[1150,645],[1090,650],[1060,660],[1030,675],[980,740],[950,800],[900,900],[650,900],[650,820],[665,750],[680,650],[650,560],[620,480],[650,390],[625,300]];
const obstacles=[[[1165,404],[1210,400],[1240,418],[1240,450],[1215,466],[1160,459],[1148,440]],[[1340,365],[1435,365],[1460,402],[1415,418],[1340,402]]];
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
g.save();g.beginPath();const rock=[[1065,649],[1070,611],[1090,596],[1104,563],[1130,548],[1160,541],[1192,548],[1215,540],[1244,553],[1265,571],[1280,604],[1298,628],[1298,675],[1270,696],[1210,710],[1150,705],[1100,686]];
rock.forEach(([rx,ry],n)=>n?g.lineTo(rx-cx,ry-cy):g.moveTo(rx-cx,ry-cy));g.closePath();g.clip();g.drawImage(bg,cx,cy,800,450,0,0,800,450);g.restore();}
msg.textContent=notice||'V0.0.11 • Explore';requestAnimationFrame(frame)}requestAnimationFrame(frame);