// Executed by Chrome in an isolated QA-only page using the same production meshes.
export async function renderModelAtlas(){
 const THREE=await import('three');
 const {paperTextures,paperLights}=await import('./vendor/papercraft/lib/paperkit-3d.js');
 const {buildWildlife}=await import('./src/wildlife.js?v=041');
 const {buildHabitat}=await import('./src/habitat.js?v=044');
 const {species}=await import('./src/species-data.js?v=040');
 const source=new THREE.Scene(),scene=new THREE.Scene();
 const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(240,180);renderer.setPixelRatio(1);renderer.setClearColor('#e6e1d1');
 const paper=paperTextures(renderer,{color:'#f6efe2',size:256,unitsPerTile:5});paperLights(scene,{keyIntensity:2.4,fillIntensity:.9,mapSize:512,shadowExtent:4,distance:10});
 const fauna=buildWildlife(source,paper);const habitat=buildHabitat(source,paper);
 const {createFoliageFader}=await import('./src/foliage-visibility.js?v=044');
 const {bounds,trees}=await import('./src/scene-data.js?v=041');
 const countsByType={};for(const o of habitat.occluders){if(!o.name.startsWith('tree:'))continue;countsByType[o.name]=(countsByType[o.name]||0)+1;}
 if(Object.keys(countsByType).length!==3||Object.values(countsByType).reduce((a,b)=>a+b,0)!==trees.length)throw Error('tree diversity / locations');
 for(const t of ['tree:broadleaf','tree:conifer','tree:slender'])if(!countsByType[t])throw Error('missing tree '+t);
 const posts=source.getObjectByName('map-boundary-posts'),rails=source.getObjectByName('map-boundary-rails');
 if(posts?.count!==100||rails?.count!==200)throw Error('boundary rail count');
 const edgeMatrix=new THREE.Matrix4(),edgePt=new THREE.Vector3();for(let i=0;i<posts.count;i++){posts.getMatrixAt(i,edgeMatrix);edgePt.setFromMatrixPosition(edgeMatrix);if(![edgePt.x-(bounds.minX-.7),edgePt.x-(bounds.maxX+.7),edgePt.z-(bounds.minZ-.7),edgePt.z-(bounds.maxZ+.7)].some(v=>Math.abs(v)<.001))throw Error('rail offset does not match character clearance');}
 // Test foreground/behind geometry from eight directions, without user data.
 const heroPos=new THREE.Vector3(0,0,0),testCamera=new THREE.PerspectiveCamera(38,1,.1,100);
 const makePlant=(x,y,z,w=1.5)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,3,1),new THREE.MeshBasicMaterial({transparent:true,opacity:.8,depthWrite:false}));mesh.position.set(x,y,z);mesh.castShadow=true;return mesh;};
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,dx=Math.sin(a),dz=Math.cos(a);
  const front=makePlant(dx*5,4,dz*5),back=makePlant(-dx*4,1,-dz*4);
  testCamera.position.set(dx*12,9,dz*12);testCamera.lookAt(0,1,0);testCamera.updateMatrixWorld(true);
  const fader=createFoliageFader([front,back]);fader.begin(testCamera,heroPos);fader.apply(1);
  if(front.material.opacity>.2||front.castShadow||back.material.opacity!==.8)throw Error('foreground transparency view '+i);
  front.visible=false;fader.begin(testCamera,heroPos);fader.apply(1);front.visible=true;
  if(front.material.opacity!==.8||!front.castShadow||front.material.depthWrite!==false)throw Error('restore materials view '+i);
 }
 testCamera.position.set(0,6,10);testCamera.lookAt(0,1,0);testCamera.updateMatrixWorld(true);
 const sidePlant=makePlant(.43,3,4,.10),sideFader=createFoliageFader([sidePlant]);
 sideFader.begin(testCamera,heroPos);sideFader.apply(1);if(sidePlant.material.opacity>.2)throw Error('hero silhouette side is not covered');
 console.log('QA boundary, trees and 8 camera angles',countsByType);
 const motionIds=['barbet','spider','muntjac','bat','ratsnake','millipede','treefrog','rhinoceros','pheasant','moth','damselfly','bluebottle','grasshopper','stag','watersnake','bitterling','squirrel'];const snapshot=id=>{const model=source.getObjectByName('species:'+id).getObjectByName('animal');const values=[];model.traverse(o=>values.push(...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()));return values;};fauna.update(0,{x:0,z:8});const first=Object.fromEntries(motionIds.map(id=>[id,snapshot(id)]));const animated=new Set();for(let t=.25;t<3;t+=.25){fauna.update(t,{x:0,z:8});for(const id of motionIds)if(snapshot(id).some((v,i)=>Math.abs(v-first[id][i])>.025))animated.add(id);}if(animated.size!==motionIds.length)throw Error('missing visible motion: '+motionIds.filter(id=>!animated.has(id)));console.log('Animated models',animated.size);fauna.update(0,{x:0,z:8});
 const grid=document.createElement('main');grid.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:12px;';document.body.style.cssText='margin:0;padding:16px;background:#f5f1e7;color:#293c30;font:16px system-ui,"Noto Sans CJK TC",sans-serif;';
 const title=document.createElement('h1');title.textContent='Forest 0.4.1：25 種生物照片與紙雕模型';document.body.append(title,grid);
 const ids=Object.keys(species);const counts=[];
 const camera=new THREE.OrthographicCamera(-1,1,.75,-.75,.01,100);
 for(const id of ids){
  const actor=source.getObjectByName('species:'+id);if(!actor)throw Error('missing model '+id);
  const model=(actor.getObjectByName('animal')||actor).clone(true);if(id==='inkcap')model.position.set(0,0,0);scene.add(model);model.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(model),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());if(box.isEmpty()||!Number.isFinite(size.length()))throw Error('invalid model '+id);
  let meshes=0;model.traverse(o=>{if(o.isMesh){meshes++;if(!o.geometry?.attributes?.position)throw Error('invalid geometry '+id);}});if(!meshes)throw Error('empty model '+id);
  const tile=document.createElement('section');tile.style.cssText='background:white;border:1px solid #ddd7c9;border-radius:8px;padding:8px;overflow:hidden;';const name=document.createElement('h2');name.textContent=species[id].title;name.style.cssText='font-size:17px;margin:0 0 6px;';tile.append(name);
  const row=document.createElement('div');row.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:4px;';tile.append(row);
  const photo=document.createElement('img');photo.src=species[id].photo;photo.alt='photo';photo.style.cssText='width:100%;aspect-ratio:4/3;object-fit:cover;background:#e6e1d1;';row.append(photo);await photo.decode();
  const radius=Math.max(size.x,size.y,size.z)*.76;camera.left=-radius*1.333;camera.right=radius*1.333;camera.top=radius;camera.bottom=-radius;camera.updateProjectionMatrix();
  for(const dir of [[1.2,.85,1.5],[-1.4,.60,-1.25]]){camera.position.copy(center).add(new THREE.Vector3(...dir).normalize().multiplyScalar(Math.max(3,radius*5)));camera.lookAt(center);renderer.render(scene,camera);const img=document.createElement('img');img.src=renderer.domElement.toDataURL('image/png');img.style.cssText='width:100%;aspect-ratio:4/3;object-fit:contain;background:#e6e1d1;';row.append(img);await img.decode();}
  const caption=document.createElement('small');caption.textContent='真實照片｜紙雕正側面｜紙雕背側面';caption.style.cssText='font-size:12px;color:#63705f;';tile.append(caption);grid.append(tile);scene.remove(model);counts.push({id,meshes});
 }
 renderer.dispose();return counts;
}
