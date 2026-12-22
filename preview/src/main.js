import * as THREE from 'three';
import {paperTextures,paperLights,fitShadow} from '../vendor/papercraft/lib/paperkit-3d.js';
import {palette as C,spawn,observations as habitatObservations,wildlife,groundHeight,surfaceHeight,zones} from './scene-data.js?v=041';
import {buildHabitat} from './habitat.js?v=041';
import {createHero} from './hero.js?v=023';
import {WALK_SPEED,stepPosition,pathTo} from './movement.js?v=041';
import {buildWildlife} from './wildlife.js?v=041';
import {createMinimap} from './minimap.js?v=041';
import {createAudio} from './audio.js?v=041';
import {createFieldGuide} from './field-guide.js?v=042';
import {createCollection} from './collection.js?v=041';
const observations=[...habitatObservations,...wildlife];
const speciesById=new Map(observations.filter(o=>o.scientific).map(o=>[o.id,o]));
export function start(){
 const stage=document.getElementById('stage'),status=document.getElementById('status'),note=document.getElementById('observation');
 const header=document.querySelector('header'),controls=document.querySelector('aside');function measureUI(){document.documentElement.style.setProperty('--forest-header-bottom',Math.ceil(header.getBoundingClientRect().bottom)+'px');document.documentElement.style.setProperty('--forest-controls-height',Math.ceil(innerHeight-controls.getBoundingClientRect().top)+'px');}measureUI();if(window.ResizeObserver){const observer=new ResizeObserver(measureUI);observer.observe(header);observer.observe(controls);}addEventListener('resize',measureUI);
 window.forestStage='建立 WebGL renderer';const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.shadowMap.enabled=true;renderer.setClearColor(C.ground);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.1,130);
 window.forestStage='生成紙張材質';const paper=paperTextures(renderer,{color:'#f6efe2',size:256,unitsPerTile:5});const lights=paperLights(scene,{mapSize:1024,shadowExtent:19,distance:40,keyIntensity:2,fillIntensity:.7});
 window.forestStage='生成森林微棲地';const habitat=buildHabitat(scene,paper);
 window.forestStage='生成主人翁';const hero=createHero(paper);scene.add(hero.group);
 window.forestStage='生成森林生物';const fauna=buildWildlife(scene,paper);const audio=createAudio(document.getElementById('audio-toggle'),document.getElementById('audio-volume'));
 const collection=createCollection(speciesById.keys());
 const count=document.getElementById('species-count'),total=speciesById.size;
 function updateCount(){count.textContent=collection.ids().length+' / '+total+' 種已發現';}
 updateCount();
 let pos={...spawn},path=[],keys=new Set(),angle=.35,follow=new THREE.Vector3(pos.x,1,pos.z),last=performance.now(),time=0,seen=null,stopped=false;
 const minimap=createMinimap();
 const helpPanel=document.getElementById('help-panel'),helpButton=document.getElementById('help-toggle'),helpClose=document.getElementById('help-close');
 document.getElementById('help-total').textContent=total;
 const guideButton=document.getElementById('guide-toggle');
 const guide=createFieldGuide({button:guideButton,total,exploreHref:'https://explore.weiweipaigu.com/',getEntries:()=>collection.ids().map(id=>speciesById.get(id)),onReset(){collection.clear();updateCount();returnToEntrance();minimap.close();guide.refresh();}});
 guideButton.disabled=false;

 const offset=new THREE.Vector3(),ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3(),pointer=new THREE.Vector2();
 const marker=new THREE.Mesh(new THREE.RingGeometry(.18,.24,24),new THREE.MeshBasicMaterial({color:0xffefbb,side:THREE.DoubleSide}));marker.rotation.x=-Math.PI/2;marker.visible=false;scene.add(marker);
 function pauseMovement(){keys.clear();path=[];marker.visible=false;}
 guideButton.addEventListener('click',pauseMovement);
 const overlayOpen=()=>guide.isOpen()||helpPanel.open;
 function dismissHelp(){if(!helpPanel.open)return;helpPanel.close();helpButton.setAttribute('aria-expanded','false');helpButton.focus({preventScroll:true});}
 helpButton.addEventListener('click',()=>{pauseMovement();helpPanel.querySelector('.help-body').scrollTop=0;helpPanel.showModal();helpButton.setAttribute('aria-expanded','true');helpClose.focus({preventScroll:true});});
 helpClose.addEventListener('click',dismissHelp);
 helpPanel.addEventListener('cancel',e=>{e.preventDefault();dismissHelp();});
 helpPanel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dismissHelp();}});
 helpButton.disabled=false;
 function view(){const dist=camera.aspect<1?15:18;offset.set(Math.sin(angle)*dist,dist*.95,Math.cos(angle)*dist);camera.position.copy(follow).add(offset);camera.lookAt(follow);}
 function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.fov=camera.aspect<1?49:38;camera.updateProjectionMatrix();view();if(overlayOpen())renderer.render(scene,camera);}
 // Only foreground foliage intersecting the sightline to a nearby observation is faded.
 const sightRay=new THREE.Raycaster(),sightTarget=new THREE.Vector3(),sightDir=new THREE.Vector3();
 const foliage=habitat.occluders.map(root=>{const mats=[];root.traverse(obj=>{if(obj.isMesh){const copy=m=>{const c=m.clone();mats.push(c);return c;};obj.material=Array.isArray(obj.material)?obj.material.map(copy):copy(obj.material);}});return {root,mats,alpha:1};});
 const observationButtons=observations.map(o=>{const b=document.createElement('button');b.className='sighting';b.textContent=(o.station||o.trailMarker)?'觀察點':'觀察';b.setAttribute('aria-label',o.title);b.hidden=true;document.getElementById('sightings').append(b);b.addEventListener('click',()=>{keys.clear();path=pathTo(pos,{x:o.x,z:o.z});if(Math.hypot(o.x-pos.x,o.z-pos.z)<1.45)showNote(o);});return {o,b};});
 function showNote(o){
  seen=o.id;if(o.scientific&&collection.add(o.id)){updateCount();guide.refresh();}
  document.getElementById('note-title').textContent=o.title;
  document.getElementById('note-text').textContent=o.text;
  const image=document.getElementById('note-image'),name=document.getElementById('note-scientific'),
   caption=document.getElementById('note-caption'),creditLink=document.getElementById('note-credit-link');
  name.textContent=o.scientific||'';name.hidden=!o.scientific;
  image.onerror=null;image.onload=null;image.hidden=true;creditLink.hidden=true;
  caption.hidden=false;caption.textContent='載入照片…';image.alt=o.title;
  const fallback=()=>{
   creditLink.hidden=true;
   image.onerror=()=>{image.hidden=true;caption.textContent='圖片暫時無法載入';};
   image.onload=()=>{image.hidden=false;};
   if(o.image){image.src=o.image;caption.textContent=o.imageCredit||'外觀示意圖・非生態照片';}
   else{image.removeAttribute('src');caption.textContent=o.scientific?'照片待補・先閱讀生態紀錄':'';caption.hidden=!o.scientific;}
  };
  if(o.photo){
   image.onerror=fallback;
   image.onload=()=>{
    image.hidden=false;caption.textContent=o.photoCredit;
    if(o.photoLicense){creditLink.href='./photo-credits.html#'+encodeURIComponent(o.id);creditLink.hidden=false;}
   };
   image.src=o.photo;
  }else{fallback();}
  note.hidden=false;
 }
 function updateSightlines(dt){
  camera.updateMatrixWorld();const blocked=new Set();
  for(const {o,b} of observationButtons){const d=Math.hypot(o.x-pos.x,o.z-pos.z);const target=(o.station||o.trailMarker)?{x:o.x,y:groundHeight(o.x,o.z)+.35,z:o.z}:fauna.target(o);sightTarget.set(target.x,target.y,target.z);if(d<6){sightDir.subVectors(sightTarget,camera.position);const distance=sightDir.length();sightRay.set(camera.position,sightDir.normalize());sightRay.far=Math.max(0,distance-.15);for(const f of foliage){if(f.root.visible&&Math.hypot(f.root.position.x-pos.x,f.root.position.z-pos.z)<32&&sightRay.intersectObject(f.root,true).length)blocked.add(f);}}const p=sightTarget.clone().project(camera);b.hidden=!(d<4.5&&p.z>-1&&p.z<1&&Math.abs(p.x)<.88&&Math.abs(p.y)<.75);if(!b.hidden){b.style.left=((p.x+1)*50)+'%';b.style.top=((1-p.y)*50)+'%';}}
  for(const f of foliage){const target=blocked.has(f)?.18:1;f.alpha+=(target-f.alpha)*Math.min(1,dt*12);if(Math.abs(f.alpha-target)<.01)f.alpha=target;for(const m of f.mats){const transparent=f.alpha<.99;if(m.transparent!==transparent){m.transparent=transparent;m.needsUpdate=true;}m.opacity=f.alpha;m.depthWrite=!transparent;}}
 }
 const movementKeys=new Set(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d']);
 addEventListener('keydown',e=>{if(overlayOpen())return;const k=e.key.toLowerCase();if(movementKeys.has(k)){e.preventDefault();keys.add(k);path=[];marker.visible=false;}});
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>{keys.clear();path=[];marker.visible=false;});document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();path=[];marker.visible=false;}last=performance.now();});
 renderer.domElement.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);const hits=ray.intersectObjects(habitat.grounds,false);if(hits.length)hit.copy(hits[0].point);else if(!ray.ray.intersectPlane(plane,hit))return;keys.clear();path=pathTo(pos,{x:hit.x,z:hit.z});if(path.length){const dest=path[path.length-1];marker.position.set(dest.x,.11+groundHeight(dest.x,dest.z),dest.z);marker.visible=true;status.textContent='沿著可行走的地面探索';}else{marker.visible=false;status.textContent='這裡無法直接抵達，試試附近步道。';}});
 document.getElementById('turn').onclick=()=>{angle+=Math.PI/8;};
 function returnToEntrance(){pos={...spawn};minimap.update(pos,zones[0].title);path=[];keys.clear();angle=.35;follow.set(pos.x,1,pos.z);marker.visible=false;seen=null;note.hidden=true;}
 document.getElementById('reset').onclick=returnToEntrance;
 document.getElementById('close-note').onclick=()=>{note.hidden=true;};
 stage.append(renderer.domElement);resize();addEventListener('resize',resize);
 function frame(now){if(stopped)return;const dt=Math.min(.045,Math.max(0,(now-last)/1000));last=now;if(document.hidden||overlayOpen())return;time+=dt;let dx=0,dz=0;const forward=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0),right=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
 if(forward||right){dx=-Math.sin(angle)*forward+Math.cos(angle)*right;dz=-Math.cos(angle)*forward-Math.sin(angle)*right;const n=Math.hypot(dx,dz);dx=dx/n*WALK_SPEED*dt;dz=dz/n*WALK_SPEED*dt;}else if(path.length){const p=path[0],x=p.x-pos.x,z=p.z-pos.z,d=Math.hypot(x,z);if(d<.08){path.shift();if(!path.length)marker.visible=false;}else{const step=Math.min(d,WALK_SPEED*dt);dx=x/d*step;dz=z/d*step;}}
 const next=stepPosition(pos,dx,dz),mx=next.x-pos.x,mz=next.z-pos.z,moving=Math.hypot(mx,mz)>.0001;if(path.length&&!moving&&(Math.abs(dx)+Math.abs(dz)>.001)){path=[];marker.visible=false;}pos=next;audio.update(pos,moving,Math.hypot(mx,mz));hero.group.position.set(pos.x,surfaceHeight(pos.x,pos.z),pos.z);hero.update(time,moving,mx,mz);follow.lerp(new THREE.Vector3(pos.x,1+groundHeight(pos.x,pos.z),pos.z),1-Math.exp(-6*dt));view();fitShadow(lights,follow);const zone=zones.reduce((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)<Math.hypot(b.x-pos.x,b.z-pos.z)?a:b);document.getElementById('zone-name').textContent=zone.title;minimap.update(pos,zone.title);habitat.update(time,pos);scene.updateMatrixWorld(true);fauna.update(time,pos);updateSightlines(dt);
 const near=observations.filter(o=>Math.hypot(o.x-pos.x,o.z-pos.z)<1.45).sort((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)-Math.hypot(b.x-pos.x,b.z-pos.z))[0];if(near&&seen!==near.id){showNote(near);}if(!near){seen=null;note.hidden=true;}
 renderer.render(scene,camera);}
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();stopped=true;renderer.setAnimationLoop(null);window.forestFail('WebGL 已中斷，請重新整理。');});
 window.forestStage='繪製 3D 場景';frame(performance.now());window.forestStage='渲染完成';document.getElementById('fallback').hidden=true;status.textContent=matchMedia('(max-width:600px), (hover:none) and (pointer:coarse)').matches?'點地面移動':'點擊地面探索 · WASD / 方向鍵';renderer.setAnimationLoop(frame);
}