import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

function replaceHead(model,actor){
 model.updateMatrixWorld(true);model.traverse(o=>{if(/visor/i.test(o.name))o.visible=false;if(o.isSkinnedMesh)o.skeleton.update();});
 let bone;model.traverse(o=>{if(o.isBone&&/Head$/i.test(o.name))bone=o;});
 if(!bone){console.warn('Head bone missing');return;}
 const origin=bone.getWorldPosition(new THREE.Vector3());
 const v=new THREE.Vector3();
 model.traverse(o=>{
 if(!o.isSkinnedMesh)return;
 if(/visor/i.test(o.name)){o.visible=false;return;}
 const geo=o.geometry.clone(),pos=geo.attributes.position,si=geo.attributes.skinIndex,sw=geo.attributes.skinWeight;
 if(!si||!sw)return;
 const ids=geo.index?Array.from(geo.index.array):Array.from({length:pos.count},(_,j)=>j);
 const headIds=new Set(o.skeleton.bones.map((b,j)=>/Head(?:Top_End)?$/i.test(b.name)?j:-1).filter(j=>j>=0));
 function isHead(j){let weight=0;for(let k=0;k<4;k++)if(headIds.has(si.array[j*4+k]))weight+=sw.array[j*4+k];v.fromBufferAttribute(pos,j);o.applyBoneTransform(j,v);o.localToWorld(v);return weight>.25||v.y>origin.y+.035;}
 let keep=[];for(let j=0;j<ids.length;j+=3){let a=ids[j],b=ids[j+1],c=ids[j+2];if(!(isHead(a)||isHead(b)||isHead(c)))keep.push(a,b,c);}
 geo.setIndex(keep);o.geometry=geo;
 });
 const h=new THREE.Group();actor.add(h);h.position.copy(actor.worldToLocal(origin.clone()));
 const skin=new THREE.MeshStandardMaterial({color:0xc99a78,roughness:.85}),hair=new THREE.MeshStandardMaterial({color:0x9c793d,roughness:.88}),dark=new THREE.MeshStandardMaterial({color:0x51432f}),eye=new THREE.MeshStandardMaterial({color:0x39464b});
 function ell(mat,x,y,z,a,b,c,rx=0,rz=0){let q=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),mat);q.position.set(x,y,z);q.scale.set(a,b,c);q.rotation.set(rx,0,rz);h.add(q);return q;}
 ell(skin,0,.095,0,.087,.112,.078);ell(skin,0,.045,-.023,.065,.064,.064);ell(skin,0,.085,-.079,.019,.032,.025);ell(skin,0,-.005,0,.044,.065,.043);
 for(let s of [-1,1]){ell(skin,s*.086,.085,0,.017,.032,.019);ell(eye,s*.033,.105,-.071,.019,.008,.007);ell(dark,s*.034,.121,-.071,.024,.005,.007,0,s*.08);}
 ell(dark,0,.039,-.075,.026,.004,.006);
 ell(hair,0,.16,.012,.093,.066,.083);ell(hair,0,.116,.049,.087,.082,.047);
 for(let j=0;j<5;j++){let x=-.065+j*.026;ell(hair,x,.155-j*.006,-.057,.025,.073,.025,-.18,-.45);}
 ell(hair,.073,.105,.012,.022,.065,.043,0,.18);ell(hair,-.073,.115,.014,.022,.057,.04,0,-.15);
 actor.updateMatrixWorld(true);bone.attach(h);
}

let renderer,scene,camera,actor,mixer,idle,walk,ready=false,last=0;
try{
renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(256,256,false);renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
scene=new THREE.Scene();camera=new THREE.OrthographicCamera(-1.5,1.5,1.5,-1.5,.01,30);camera.position.set(0,3.5,5);camera.lookAt(0,1,0);
scene.add(new THREE.HemisphereLight(0xe2e8dc,0x51463b,2));let light=new THREE.DirectionalLight(0xffe8ca,2);light.position.set(-3,5,4);scene.add(light);
new GLTFLoader().load('https://threejs.org/examples/models/gltf/Soldier.glb',gltf=>{
actor=new THREE.Group();scene.add(actor);let model=gltf.scene;actor.add(model);let bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());let scale=1.8/size.y;model.scale.setScalar(scale);model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);try{replaceHead(model,actor);}catch(err){console.error('Head replacement failed',err);}mixer=new THREE.AnimationMixer(model);let clips=gltf.animations;let ic=clips.find(c=>/idle/i.test(c.name)),wc=clips.find(c=>/walk/i.test(c.name));if(!ic||!wc)throw Error('Missing idle/walk');idle=mixer.clipAction(ic);walk=mixer.clipAction(wc);idle.play();walk.play();walk.setEffectiveWeight(0);ready=true;
},undefined,err=>console.warn('Soldier load failed',err));
}catch(err){console.warn('3D init failed',err);}
window.drawSoldier=function(g,px,py,heading,blend,travel,dt){if(!ready)return false;actor.rotation.y=3*Math.PI/2-heading;idle.setEffectiveWeight(1-blend);walk.setEffectiveWeight(blend);walk.setEffectiveTimeScale(Math.max(.15,Math.min(2,travel/Math.max(dt,.1)/2.4)));mixer.update(Math.min(.05,dt/60));renderer.render(scene,camera);g.drawImage(renderer.domElement,px-102,py-162,204,204);return true;};