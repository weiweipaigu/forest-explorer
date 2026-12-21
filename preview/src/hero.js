import * as THREE from 'three';
import {paperMaterial} from '../vendor/papercraft/lib/paperkit-3d.js';

// Original low-poly reconstruction of the approved four-view character sheet.
// Local +Z is front. All geometry rotates with the character, not the camera.
export function createHero(paper){
 const group=new THREE.Group(),body=new THREE.Group();group.add(body);
 const colors={skin:'#efbc87',hair:'#754329',hairLight:'#925633',hairDark:'#51301f',coat:'#e9a02b',fold:'#f3bd51',shade:'#c87b20',shirt:'#f2d5a0',pack:'#77783d',strap:'#555b35',shorts:'#82703c',boot:'#75462e',sole:'#c9a477',sock:'#f5e0b7'};
 const mats=new Map();
 function material(c){if(!mats.has(c))mats.set(c,paperMaterial({color:c,map:paper.map,normalMap:paper.normalMap,normalScale:.25}));return mats.get(c);}
 function mesh(parent,geo,c,x=0,y=0,z=0){const m=new THREE.Mesh(geo,material(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function box(parent,w,h,d,c,x,y,z){return mesh(parent,new THREE.BoxGeometry(w,h,d),c,x,y,z);}
 function poly(parent,pts,c){const g=new THREE.BufferGeometry();const verts=[];for(let i=1;i<pts.length-1;i++)verts.push(...pts[0],...pts[i],...pts[i+1]);g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.computeVertexNormals();const mat=material(c).clone();mat.side=THREE.DoubleSide;const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 // Polygonal rounded rectangular cross sections, with real depth on all sides.
 function shell(parent,rings,c){const pts=[],idx=[];for(const [y,w,d,z=0] of rings){for(const [a,b] of [[-.72,1],[.72,1],[1,.65],[1,-.65],[.72,-1],[-.72,-1],[-1,-.65],[-1,.65]])pts.push(a*w/2,y,b*d/2+z);}
 for(let r=0;r<rings.length-1;r++)for(let i=0;i<8;i++){const a=r*8+i,b=r*8+(i+1)%8;idx.push(a,b,b+8,a,b+8,a+8);}
 for(let i=1;i<7;i++){idx.push(0,i+1,i);const a=(rings.length-1)*8;idx.push(a,a+i,a+i+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();const m=mesh(parent,g.toNonIndexed(),c);m.material=material(c).clone();m.material.side=THREE.DoubleSide;m.material.flatShading=true;return m;}
 // A coherent closed head: rounded chin, cheeks, forehead and hair volume.
 const head=new THREE.Group();head.position.y=1.47;body.add(head);
 shell(head,[[0,.66,.56],[.13,1.02,.76],[.48,1.16,.84],[.76,1.02,.79],[.90,.62,.58]],colors.skin);
 for(const s of [-1,1]){const ear=mesh(head,new THREE.IcosahedronGeometry(.16,1),colors.skin,s*.55,.33,.015);ear.scale.set(.66,1,.55);}
 // Painted facial marks lie on one flat front surface. No raised eyes, nose or eyebrows.
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;const g=canvas.getContext('2d');
 g.clearRect(0,0,512,512);
 function ellipse(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
 for(const x of [147,365]){ellipse(x,227,19,36,'#39291e');g.strokeStyle='#543522';g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(x-24,160);g.quadraticCurveTo(x,143,x+24,160);g.stroke();}
 g.fillStyle='#cc8244';g.beginPath();g.moveTo(256,235);g.lineTo(239,277);g.lineTo(273,277);g.closePath();g.fill();
 g.fillStyle='#823c26';g.beginPath();g.moveTo(209,310);g.lineTo(303,310);g.quadraticCurveTo(298,369,256,370);g.quadraticCurveTo(214,369,209,310);g.fill();
 g.fillStyle='#e88b57';g.beginPath();g.ellipse(256,351,28,12,0,0,Math.PI*2);g.fill();
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
 const face=new THREE.Mesh(new THREE.PlaneGeometry(.79,.70),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,alphaTest:.03,toneMapped:false}));face.position.set(0,.43,.423);head.add(face);
 // Dark brown folded hair cap wraps back and sides, never mirrored facial art.
 shell(head,[[.55,1.19,.91,-.07],[.82,1.22,1.00,-.07],[1.02,.91,.80,-.08],[1.10,.35,.40,-.10]],colors.hair);
 shell(head,[[.08,.76,.28,-.32],[.30,1.09,.42,-.29],[.66,1.19,.49,-.24]],colors.hairDark);
 // Angular locks on the front, sides and rear, matching the reference silhouette.
 const locks=[
 [[-.64,.79,.43],[-.20,1.04,.40],[.13,.91,.50],[-.36,.49,.47]],
 [[-.27,.92,.49],[.23,1.06,.36],[.51,.85,.44],[-.07,.57,.48]],
 [[.23,.96,.43],[.64,.81,.37],[.68,.47,.28],[.38,.63,.47]],
 [[-.62,.85,.12],[-.70,.57,.09],[-.53,.37,.18],[-.42,.72,.36]],
 [[.62,.85,.12],[.70,.57,.09],[.53,.37,.18],[.42,.72,.36]],
 [[-.60,.80,-.27],[-.36,1.04,-.28],[.03,.83,-.53],[-.44,.38,-.51]],
 [[-.13,.97,-.48],[.39,1.02,-.34],[.60,.68,-.45],[.08,.39,-.55]],
 [[.38,.91,-.36],[.67,.67,-.17],[.52,.30,-.42],[.23,.62,-.56]],
 [[-.34,.96,.04],[-.38,1.22,-.03],[.09,1.02,-.13]],
 [[.02,1.02,-.05],[.32,1.22,-.17],[.46,.93,-.24]]
 ];locks.forEach((p,i)=>poly(head,p,i%3===0?colors.hairLight:colors.hair));
 // Jacket with folded collar, cream opening, leaf badge, flap pockets.
 shell(body,[[.68,.78,.48],[.94,.83,.51],[1.27,.88,.49],[1.40,.58,.40]],colors.coat);
 box(body,.30,.61,.035,colors.shirt,0,1.03,.257);
 for(const s of [-1,1]){
 poly(body,[[s*.08,1.39,.29],[s*.43,1.43,.19],[s*.31,1.16,.31],[s*.12,1.24,.30]],colors.fold);
 box(body,.24,.23,.055,colors.shade,s*.25,.84,.275);
 box(body,.27,.085,.07,colors.fold,s*.25,.96,.30);
 box(body,.08,.48,.055,colors.strap,s*.29,1.15,.27);
 box(body,.115,.10,.065,colors.sole,s*.29,1.18,.31);
 }
 poly(body,[[.16,1.16,.32],[.19,1.30,.32],[.30,1.34,.32],[.28,1.21,.32]],'#a5ad4c');
 box(body,.64,.075,.49,colors.shorts,0,.69,0);
 // Folded backpack: full rear and side geometry, with flap and clasp.
 shell(body,[[.78,.57,.29,-.36],[.91,.73,.36,-.38],[1.33,.72,.35,-.38],[1.43,.48,.24,-.34]],colors.pack);
 poly(body,[[-.35,1.34,-.57],[.35,1.34,-.57],[.31,1.15,-.60],[-.31,1.15,-.60]],'#91904b');
 box(body,.105,.23,.04,'#b6a064',0,1.11,-.60);
 const legs=[],arms=[];
 for(const s of [-1,1]){
 const leg=new THREE.Group();leg.position.set(s*.205,.72,0);body.add(leg);legs.push(leg);
 shell(leg,[[-.31,.36,.38],[-.05,.37,.41],[0,.34,.39]],colors.shorts);
 box(leg,.16,.19,.13,'#9d8951',s*.14,-.16,.17);
 box(leg,.17,.06,.14,'#b09a5d',s*.14,-.075,.18);
 box(leg,.19,.19,.20,colors.skin,0,-.39,0);
 box(leg,.205,.09,.215,colors.sock,0,-.49,0);
 shell(leg,[[-.69,.34,.46,.07],[-.54,.34,.45,.07],[-.47,.24,.27,.02]],colors.boot);
 box(leg,.36,.055,.48,colors.sole,0,-.697,.07);
 for(let j=0;j<2;j++)box(leg,.20,.035,.028,colors.sole,0,-.55-j*.06,.29);
 const arm=new THREE.Group();arm.position.set(s*.43,1.30,0);arm.rotation.z=s*.10;body.add(arm);arms.push(arm);
 shell(arm,[[-.35,.25,.31],[-.08,.30,.33],[0,.24,.27]],colors.coat);
 box(arm,.30,.105,.34,colors.fold,0,-.34,0);
 const hand=mesh(arm,new THREE.IcosahedronGeometry(.15,1),colors.skin,0,-.47,.015);hand.scale.set(.78,1.15,.78);
 }
 return {group,update(t,moving,dx,dz){if(moving){const want=Math.atan2(dx,dz);const delta=Math.atan2(Math.sin(want-group.rotation.y),Math.cos(want-group.rotation.y));group.rotation.y+=delta*.35;}const swing=moving?Math.sin(t*12)*.48:0;legs[0].rotation.x=swing;legs[1].rotation.x=-swing;arms[0].rotation.x=-swing*.75;arms[1].rotation.x=swing*.75;body.position.y=moving?Math.abs(Math.sin(t*12))*.035:0;}};
}
