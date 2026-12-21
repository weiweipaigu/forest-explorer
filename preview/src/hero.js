import * as THREE from 'three';
import {makeCard,paperMaterial} from '../vendor/papercraft/lib/paperkit-3d.js';
export function createHero(paper){
 const group=new THREE.Group(),body=new THREE.Group();group.add(body);
 const rect=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]];
 function ellipse(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
 function line(g,pts,c,w=.025){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}
 function part(pts,color,x,y,z,front,back,thickness=.055){
  const paint=P=>{P.fill(color);if(front)front(P.g);};
  const m=makeCard(pts,{paper,thickness,pxPerUnit:72,back:back?P=>{P.fill(color);back(P.g);}: 'mirror',paint,edgeWidth:.035});
  m.position.set(x,y,z);return m;
 }
 function volume(geo,color,x,y,z){const m=new THREE.Mesh(geo,paperMaterial({color,map:paper.map,normalMap:paper.normalMap}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
 const jacket='#ce984d',hair='#49372a',skin='#efc49d',green='#526f58',boots='#6d5140';
 const shirt=[[-.38,0],[.38,0],[.46,.52],[.28,.72],[-.28,.72],[-.46,.52]];
 const torso=part(shirt,jacket,0,.64,0,g=>{
  g.fillStyle='#edc77e';g.fillRect(-.07,.04,.14,.62);line(g,[[0,.04],[0,.62]],'#997341',.02);
  for(const x of [-.26,.12]){g.fillStyle='#b58142';g.fillRect(x,.13,.15,.18);line(g,[[x,.27],[x+.15,.27]],'#f0cd8b',.025);}
  line(g,[[-.24,.7],[0,.53],[.24,.7]],'#86643e',.035);
  for(const x of [-.29,.29])line(g,[[x,.66],[x*.8,.12]],green,.075);
 },g=>{line(g,[[-.28,.62],[.28,.62]],'#af783a',.025);},.16);
 body.add(torso);
 // One thin illustrated head, with separately drawn front and rear.
 // No normal map, raised facial pieces, side plates or receiveShadow on the face.
 const outline=[[-.37,0],[.37,0],[.54,.12],[.62,.34],[.61,.60],[.49,.80],[.28,.91],[-.28,.91],[-.49,.80],[-.61,.60],[-.62,.34],[-.54,.12]];
 const shape=new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2(x,y)));
 function illustratedFace(rear){
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=320;const g=canvas.getContext('2d');
  g.setTransform(384/1.24,0,0,-320/.92,192,320);
  g.fillStyle=skin;g.fillRect(-.62,0,1.24,.92);
  g.fillStyle=hair;g.beginPath();
  if(rear){g.moveTo(-.64,.18);g.quadraticCurveTo(-.35,.045,0,.10);g.quadraticCurveTo(.35,.045,.64,.18);}
  else{g.moveTo(-.64,.40);g.quadraticCurveTo(-.51,.43,-.49,.64);g.quadraticCurveTo(-.18,.58,.09,.73);g.quadraticCurveTo(.31,.56,.48,.62);g.lineTo(.64,.43);}
  g.lineTo(.64,1);g.lineTo(-.64,1);g.closePath();g.fill();
  if(rear){line(g,[[-.36,.66],[-.28,.42],[-.21,.19]],'#644b37',.032);line(g,[[.09,.73],[.16,.42],[.25,.20]],'#644b37',.032);}
  else{
   for(const x of [-.22,.22])ellipse(g,x,.40,.041,.058,'#39342d');
   g.strokeStyle='#985e47';g.lineWidth=.025;g.lineCap='round';g.beginPath();g.moveTo(-.085,.23);g.quadraticCurveTo(0,.16,.085,.23);g.stroke();
  }
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;return tex;
 }
 const headGroup=new THREE.Group();body.add(headGroup);
 function facePlane(rear){const geo=new THREE.ShapeGeometry(shape);const uv=geo.attributes.uv,p=geo.attributes.position;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+.62)/1.24,p.getY(i)/.92);uv.needsUpdate=true;
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:illustratedFace(rear),side:THREE.FrontSide,toneMapped:false}));
  m.rotation.y=rear?Math.PI:0;m.position.set(0,1.31,rear?-.011:.011);m.castShadow=!rear;m.receiveShadow=false;headGroup.add(m);
 }
 facePlane(false);facePlane(true);
 // Folded hat brim and low crown are visible from above and behind.
 const brim=volume(new THREE.CylinderGeometry(.78,.78,.055,16),'#d9b55d',0,2.19,.02);brim.scale.z=.76;body.add(brim);
 const crown=volume(new THREE.CylinderGeometry(.44,.51,.34,12),'#c6a050',0,2.39,.02);crown.scale.z=.85;body.add(crown);
 const band=volume(new THREE.CylinderGeometry(.52,.52,.075,12),'#846641',0,2.26,.02);band.scale.z=.85;body.add(band);
 const bag=part([[-.34,0],[.34,0],[.42,.18],[.42,.59],[.26,.76],[-.26,.76],[-.42,.59],[-.42,.18]],green,0,.73,-.23,g=>{},g=>{
  g.fillStyle='#6c8967';g.fillRect(-.32,.36,.64,.28);line(g,[[-.30,.57],[-.30,.20],[.30,.20],[.30,.57]],'#b2b98a',.022);
  g.fillStyle='#3f5b49';g.fillRect(-.23,.10,.46,.25);line(g,[[-.20,.28],[.20,.28]],'#d4c58b',.025);
  for(const x of [-.20,.20]){line(g,[[x,.67],[x,.45]],'#d0bb79',.075);g.fillStyle='#dbbd70';g.fillRect(x-.045,.40,.09,.08);}
 },.26);body.add(bag);
 const handle=volume(new THREE.BoxGeometry(.20,.08,.09),'#3e5846',0,1.50,-.24);body.add(handle);
 const legs=[],arms=[];
 for(const side of [-1,1]){
  const leg=new THREE.Group();leg.position.set(side*.21,.67,0);
  leg.add(part(rect(.31,.51),'#596e69',0,-.51,0,g=>{line(g,[[-.09,.08],[-.09,.45]],'#85968b',.025);},null,.14));
  const shoe=volume(new THREE.BoxGeometry(.37,.18,.39),boots,0,-.58,.065);leg.add(shoe);
  const sole=volume(new THREE.BoxGeometry(.39,.055,.41),'#493e32',0,-.655,.065);leg.add(sole);
  leg.add(part(rect(.22,.12),'#d8b780',0,-.53,.267,g=>{line(g,[[-.07,.04],[.07,.04]],'#795f45',.02);},null,.025));
  body.add(leg);legs.push(leg);
  const arm=new THREE.Group();arm.position.set(side*.46,1.28,0);
  arm.add(part([[-.12,0],[.12,0],[.14,.35],[-.14,.35]],jacket,0,-.36,0,g=>{line(g,[[-.11,.04],[.11,.04]],'#e8bf75',.04);},null,.10));
  arm.add(part([[-.09,0],[.09,0],[.11,.10],[.08,.17],[-.08,.17],[-.11,.10]],skin,0,-.49,.015,null,null,.09));
  body.add(arm);arms.push(arm);
 }
 return {group,update(t,moving,dx,dz,cameraYaw){if(moving){const want=Math.atan2(dx,dz);const delta=Math.atan2(Math.sin(want-group.rotation.y),Math.cos(want-group.rotation.y));group.rotation.y+=delta*.35;}if(Number.isFinite(cameraYaw)){const rel=Math.atan2(Math.sin(cameraYaw-group.rotation.y),Math.cos(cameraYaw-group.rotation.y));const rear=Math.abs(rel)>Math.PI/2;const target=rear?rel-Math.sign(rel)*Math.PI:rel;headGroup.rotation.y=THREE.MathUtils.clamp(target,-.65,.65);}const swing=moving?Math.sin(t*12)*.48:0;legs[0].rotation.x=swing;legs[1].rotation.x=-swing;arms[0].rotation.x=-swing*.75;arms[1].rotation.x=swing*.75;body.position.y=moving?Math.abs(Math.sin(t*12))*.035:0;}};
}
