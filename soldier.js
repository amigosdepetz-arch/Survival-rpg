import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
let renderer,scene,camera,actor,mixer,idle,walk,ready=false,last=0;
try{
renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(256,256,false);renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
scene=new THREE.Scene();camera=new THREE.OrthographicCamera(-1.5,1.5,1.5,-1.5,.01,30);camera.position.set(0,3.5,5);camera.lookAt(0,1,0);
scene.add(new THREE.HemisphereLight(0xe2e8dc,0x51463b,2));let light=new THREE.DirectionalLight(0xffe8ca,2);light.position.set(-3,5,4);scene.add(light);
new GLTFLoader().load('https://threejs.org/examples/models/gltf/Soldier.glb',gltf=>{
actor=new THREE.Group();scene.add(actor);let model=gltf.scene;actor.add(model);let bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());let scale=1.8/size.y;model.scale.setScalar(scale);model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);mixer=new THREE.AnimationMixer(model);let clips=gltf.animations;let ic=clips.find(c=>/idle/i.test(c.name)),wc=clips.find(c=>/walk/i.test(c.name));if(!ic||!wc)throw Error('Missing idle/walk');idle=mixer.clipAction(ic);walk=mixer.clipAction(wc);idle.play();walk.play();walk.setEffectiveWeight(0);ready=true;
},undefined,err=>console.warn('Soldier load failed',err));
}catch(err){console.warn('3D init failed',err);}
window.drawSoldier=function(g,px,py,heading,blend,travel,dt){if(!ready)return false;actor.rotation.y=3*Math.PI/2-heading;idle.setEffectiveWeight(1-blend);walk.setEffectiveWeight(blend);walk.setEffectiveTimeScale(Math.max(.15,Math.min(2,travel/Math.max(dt,.1)/2.4)));mixer.update(Math.min(.05,dt/60));renderer.render(scene,camera);g.drawImage(renderer.domElement,px-102,py-162,204,204);return true;};