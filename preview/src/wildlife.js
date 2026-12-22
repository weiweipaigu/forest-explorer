import * as THREE from 'three';
import {paperMaterial} from '../vendor/papercraft/lib/paperkit-3d.js';
import {wildlife,groundHeight} from './scene-data.js?v=040';
import {buildSpeciesModel} from './species-models.js?v=037';
import {buildRemainingModel,articulateRemainingModel} from './remaining-models.js?v=039';
import {wildlifePose} from './wildlife-behavior.js?v=039';
export function buildWildlife(scene,paper){
 const mats=new Map();
 const mat=c=>{if(!mats.has(c))mats.set(c,paperMaterial({color:c,map:paper.map,normalMap:paper.normalMap,normalScale:.15}));return mats.get(c);};
 const oval=new THREE.IcosahedronGeometry(1,1),ball=new THREE.IcosahedronGeometry(1,0);
 function piece(parent,c,x,y,z,sx,sy,sz,geo=oval){const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m;}
 function rod(parent,a,b,r,c){const v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),d=w.clone().sub(v);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),5),mat(c));m.position.copy(v).add(w).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());parent.add(m);return m;}
 function wing(parent,s,c,lower=false){const shape=new THREE.Shape();shape.moveTo(0,0);shape.lineTo(s*.31,lower?-.27:.31);shape.lineTo(s*.60,lower?-.18:.36);if(lower){shape.lineTo(s*.48,-.30);shape.lineTo(s*.50,-.47);shape.lineTo(s*.38,-.31);}shape.lineTo(s*.49,lower?-.03:.04);shape.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(shape),mat(c).clone());m.material.side=THREE.DoubleSide;m.rotation.x=-Math.PI/2;parent.add(m);for(let j=0;j<4;j++){const spot=piece(parent,lower?'#4a917a':'#436f61',s*(.22+j*.075),.008,lower?.12:-.12,.038,.012,.06,ball);spot.rotation.y=s*.25;}if(lower){piece(parent,'#a35d68',s*.36,.015,.29,.045,.014,.035,ball);piece(parent,'#689aba',s*.47,.015,.19,.045,.014,.035,ball);}}
 const actors=wildlife.map(o=>{const root=new THREE.Group(),model=new THREE.Group();root.name="species:"+o.id;model.name="animal";root.add(model);root.position.set(o.target.x,o.target.y+groundHeight(o.target.x,o.target.z),o.target.z);scene.add(root);let wings=[],legs=[];
 if(o.kind==='frog'){
 piece(model,'#648b46',0,.14,0,.28,.17,.46);for(let j=0;j<5;j++)piece(model,'#4c5340',Math.sin(j*2.7)*.16,.29-Math.abs(j-2)*.013,-.22+j*.09,.055,.018,.05,ball);piece(model,'#7da54c',0,.17,.26,.29,.18,.20);
 for(const s of [-1,1]){piece(model,'#9bb767',s*.18,.29,.30,.095,.10,.09);piece(model,'#302e25',s*.18,.31,.36,.045,.048,.025);piece(model,'#81896c',s*.27,.09,-.14,.14,.10,.31);rod(model,[s*.17,.12,.20],[s*.30,.025,.41],.045,'#72964c');rod(model,[s*.30,.025,.41],[s*.40,.025,.46],.028,'#72964c');piece(model,'#b6b888',s*.40,.025,.46,.065,.025,.055,ball);}
 }else if(o.kind==='stick'){
 // A small branch and a six-legged insect with two antennae.
 const branch=new THREE.Group();root.add(branch);branch.position.y=-.75;rod(branch,[0,0,0],[0,.96,0],.045,'#806143');rod(branch,[0,.45,0],[.34,.72,0],.025,'#806143');
 rod(model,[0,-.42,0],[0,.42,0],.035,'#9b583b');piece(model,'#89523d',0,.42,0,.055,.075,.05);for(const s of [-1,1])rod(model,[s*.033,-.10,.015],[s*.033,.25,.015],.012,'#57888e');
 for(let i=0;i<3;i++)for(const s of [-1,1]){const y=-.22+i*.22;rod(model,[0,y,0],[s*.26,y+.09,0],.018,'#925b43');rod(model,[s*.26,y+.09,0],[s*.41,y-.13,.035],.013,'#8c7043');}
 for(const s of [-1,1])rod(model,[s*.025,.45,0],[s*.15,.72,0],.012,'#81633c');
 }else if(o.kind==='beetle'){
 piece(model,'#3d3b2b',0,.07,0,.16,.11,.25);piece(model,'#aa6337',0,.08,.23,.11,.09,.10);rod(model,[0,.177,-.19],[0,.16,.12],.011,'#747968');for(const s of [-1,1])piece(model,'#c9a35c',s*.095,.156,-.02,.045,.014,.085,ball);
 for(let i=0;i<3;i++)for(const s of [-1,1]){const leg=new THREE.Group();leg.position.set(s*.10,.07,-.14+i*.14);model.add(leg);rod(leg,[0,0,0],[s*.14,-.02,.04],.018,'#a35e34');rod(leg,[s*.14,-.02,.04],[s*.21,-.06,.10],.013,'#a35e34');legs.push(leg);}
 for(const s of [-1,1])rod(model,[s*.05,.10,.28],[s*.14,.10,.43],.013,'#a35e34');
 }else if(o.kind==='bird'){
 piece(model,'#273c62',0,.31,0,.24,.31,.32);piece(model,'#344e78',0,.61,.14,.19,.18,.19);
 for(const s of [-1,1]){piece(model,'#202f4c',s*.20,.30,-.04,.075,.20,.27);piece(model,'#4e6390',s*.21,.35,.02,.077,.10,.14,ball);piece(model,'#171f28',s*.145,.65,.235,.038,.038,.025,ball);rod(model,[s*.09,.15,.03],[s*.12,-.06,.12],.024,'#504f44');}
 rod(model,[0,.59,.26],[0,.55,.46],.037,'#514e3e');piece(model,'#233454',0,.23,-.36,.13,.085,.30,ball);
 }else if(o.kind==='marten'){
 piece(model,'#ae803c',0,.31,0,.24,.25,.52);piece(model,'#e3b64e',0,.34,.33,.23,.25,.23);
 piece(model,'#4d372d',0,.55,.45,.21,.18,.25);piece(model,'#594034',0,.49,.63,.14,.10,.15);
 for(const s of [-1,1]){piece(model,'#533b2f',s*.15,.70,.40,.085,.105,.06);piece(model,'#241f1b',s*.14,.59,.60,.035,.035,.022,ball);for(const z of [-.30,.29]){const leg=new THREE.Group();leg.position.set(s*.16,.25,z);model.add(leg);rod(leg,[0,0,0],[s*.035,-.19,.035],.058,'#5a4030');piece(leg,'#4e362b',s*.035,-.20,.08,.075,.05,.12,ball);legs.push(leg);}}
 rod(model,[0,.30,-.43],[0,.42,-.93],.10,'#594030');rod(model,[0,.42,-.93],[.12,.32,-1.23],.072,'#594030');
 }else if(buildSpeciesModel(o.kind,model,{piece,rod,ball,THREE})||buildRemainingModel(o.kind,model,{piece,rod,ball,THREE})){
 const y=o.target.y, support=new THREE.Group();root.add(support);model.traverse(part=>{if(part.name.startsWith('wing:'))wings.push({pivot:part,s:Number(part.name.split(':')[1])});});
 if(['barbet','moth','rhinoceros','damselfly','ratsnake'].includes(o.kind)){rod(support,[-.85,-.10,0],[.85,-.10,0],.09,'#796047');rod(support,[-.72,-.10,0],[-.83,-y,0],.085,'#796047');}
 if(o.kind==='treefrog'){rod(support,[-.65,-.08,0],[.65,-.08,0],.075,'#79583e');piece(support,'#628a4f',.22,-.04,0,.42,.035,.28,oval);}
 if(o.kind==='spider'){model.rotation.x=Math.PI/2;const lineMat=new THREE.LineBasicMaterial({color:0xc8c5a0,transparent:true,opacity:.62});const vertices=[];for(let i=0;i<12;i++){const a=i*Math.PI/6;vertices.push(0,0,0,Math.cos(a)*.92,Math.sin(a)*.92,0);for(let j=1;j<=4;j++){const r=j*.21,b=a+Math.PI/6;vertices.push(Math.cos(a)*r,Math.sin(a)*r,0,Math.cos(b)*r,Math.sin(b)*r,0);}}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));support.add(new THREE.LineSegments(geo,lineMat));rod(support,[-.96,.93,0],[-.96,-y,0],.045,'#796047');rod(support,[.96,.93,0],[.96,-y,0],.045,'#796047');}
 if(o.kind==='bat'){rod(support,[-.60,.47,0],[.60,.47,0],.09,'#796047');rod(support,[-.60,.47,0],[-.70,-y,0],.09,'#796047');}
 
 }else{
 piece(model,'#26312a',0,0,0,.045,.045,.23,ball);
 for(const s of [-1,1]){const pivot=new THREE.Group();model.add(pivot);wing(pivot,s,'#202b29');wing(pivot,s,'#263734',true);wings.push({pivot,s});}
 for(const s of [-1,1])rod(model,[s*.02,0,.19],[s*.10,.04,.30],.012,'#26312a');
 }
 return {o,root,model,wings,legs};});
 return {update(t,pos){for(const a of actors){const d=Math.hypot(pos.x-a.o.x,pos.z-a.o.z),p=wildlifePose(a.o.kind,t,d);a.model.position.set(p.x,p.y+(a.o.target.y===0?groundHeight(a.o.target.x+p.x,a.o.target.z+p.z)-groundHeight(a.o.target.x,a.o.target.z):0),p.z);articulateRemainingModel(a.o.kind,a.model,t);a.model.rotation.y=p.turn;a.model.rotation.z=p.sway;if(['treefrog','bat','muntjac','pheasant'].includes(a.o.kind))a.model.scale.y=1+.035*Math.sin(t*3); if(a.o.kind==='spider'){a.model.rotation.y=0;a.model.rotation.z=0;}for(const {pivot,s} of a.wings)pivot.rotation.z=s*p.wing;for(let i=0;i<a.legs.length;i++)a.legs[i].rotation.y=Math.sin(t*10+i*Math.PI*.5)*.22;for(const part of a.model.children){if(part.name.startsWith('walkleg:'))part.rotation.x=Math.sin(t*(a.o.kind==='muntjac'?5:7)+Number(part.name.split(':')[1])*Math.PI/2)*.32;}}},target(o){const a=actors.find(a=>a.o.id===o.id);if(!a)return o.target;return {x:a.root.position.x+a.model.position.x,y:a.root.position.y+a.model.position.y+({muntjac:.65,pheasant:.45,barbet:.40,bat:0,spider:0}[o.kind]??.12),z:a.root.position.z+a.model.position.z};}};
}
