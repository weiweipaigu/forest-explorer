import * as THREE from 'three';

// A conservative screen-space cover test: cast a padded grid toward the hero,
// from the actual current camera. A static plant's bounds are enough for
// fading; this deliberately includes narrow gaps between papercraft planes.
export function createFoliageFader(roots){
 const foliage=roots.map(root=>{
  root.updateWorldMatrix(true,true);
  const box=new THREE.Box3().setFromObject(root).expandByScalar(.12);
  const mats=[],meshes=[];
  root.traverse(obj=>{
   if(!obj.isMesh)return;
   meshes.push({obj,castShadow:obj.castShadow});
   const copy=m=>{const c=m.clone();mats.push({material:c,opacity:c.opacity,transparent:c.transparent,depthWrite:c.depthWrite});return c;};
   obj.material=Array.isArray(obj.material)?obj.material.map(copy):copy(obj.material);
  });
  return {root,box,mats,meshes,alpha:1};
 });
 const ray=new THREE.Ray(),dir=new THREE.Vector3(),hit=new THREE.Vector3(),right=new THREE.Vector3(),target=new THREE.Vector3();
 const blocked=new Set();
 let eye;
 function mark(point){
  dir.subVectors(point,eye);
  const distance=dir.length();if(distance<=.15)return;
  ray.set(eye,dir.multiplyScalar(1/distance));
  for(const f of foliage){
   if(!f.root.visible||blocked.has(f))continue;
   // Only plant bounds on the LOS before the target count, never behind it.
   if(f.box.containsPoint(eye)||(ray.intersectBox(f.box,hit)&&hit.distanceTo(eye)<distance-.12))blocked.add(f);
  }
 }
 return {
  begin(camera,heroPosition){
   blocked.clear();eye=camera.position;
   right.setFromMatrixColumn(camera.matrixWorld,0);right.y=0;right.normalize();
   for(const y of [.18,.75,1.35,1.95,2.55])for(const x of [-.72,0,.72]){
    target.copy(heroPosition).addScaledVector(right,x);target.y+=y;mark(target);
   }
  },
  mark,
  apply(dt){
   for(const f of foliage){
    const desired=blocked.has(f)?.16:1;
    f.alpha+=(desired-f.alpha)*Math.min(1,dt*16);
    if(Math.abs(f.alpha-desired)<.01)f.alpha=desired;
    const fading=f.alpha<.99;
    for(const {material:m,opacity,transparent,depthWrite} of f.mats){
     const next=fading||transparent;
     if(m.transparent!==next){m.transparent=next;m.needsUpdate=true;}
     m.opacity=opacity*f.alpha;m.depthWrite=fading?false:depthWrite;
    }
    for(const {obj,castShadow} of f.meshes)obj.castShadow=!fading&&castShadow;
   }
  }
 };
}
