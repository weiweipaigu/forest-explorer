import * as THREE from 'three';
import {paperMaterial,makeCard,crossCard} from '../vendor/papercraft/lib/paperkit-3d.js';
import {palette as C,trees,ferns,logs,rocks,stream} from './scene-data.js?v=031a';
export function buildHabitat(scene,paper){
 const occluders=[];
 const mat=c=>paperMaterial({color:c,map:paper.map,normalMap:paper.normalMap});
 function mesh(geo,color,x,y,z){const m=new THREE.Mesh(geo,mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
 function plane(w,h,color,x,z,y=.015){const m=mesh(new THREE.PlaneGeometry(w,h),color,x,y,z);m.rotation.x=-Math.PI/2;return m;}
 function card(pts,paint,cross=false){return (cross?crossCard:makeCard)(pts,{paper,paint,thickness:.055,pxPerUnit:28,back:'mirror'});}
 function put(proto,x,z,k=1,y=0,angle=0){const o=proto.clone(true);o.position.set(x,y,z);o.scale.setScalar(k);o.rotation.y=angle;scene.add(o);return o;}
 function ellipse(g,x,y,rx,ry,a,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,Math.PI*2);g.fill();}
 plane(70,70,C.ground,0,0,0);
 const path=new THREE.Shape();path.moveTo(-1.6,-14);path.bezierCurveTo(-3,-6,1,1,-1.5,14);path.lineTo(1.5,14);path.bezierCurveTo(4,1,0,-6,1.7,-14);path.closePath();const trail=mesh(new THREE.ShapeGeometry(path),C.path,0,.025,0);trail.rotation.x=-Math.PI/2;
 plane(stream.width+.5,30,'#748b6c',stream.x,0,.032);plane(stream.width,30,C.water,stream.x,0,.04);
 const ripples=[];for(let i=0;i<18;i++){const m=plane(.55+(i%3)*.24,.035,'#b4d2bd',stream.x+(i%3-1)*.62,-12+i*1.4,.052);ripples.push(m);}
 for(let i=0;i<9;i++){mesh(new THREE.BoxGeometry(stream.width+.8,.12,.25),'#b99768',stream.x,.09,stream.bridgeZ-1.1+i*.275);}
 const outline=[[-.45,0],[.45,0],[.55,2.3],[1.8,2.5],[2.45,3.4],[2.2,4.6],[1.1,5.45],[-.3,5.7],[-1.9,5.1],[-2.5,4],[-2,2.9],[-.45,2.2]];
 const tree=card(outline,P=>{P.fill(C.leaf[0]);const g=P.g;g.fillStyle=C.trunk;g.fillRect(-.36,0,.72,3.3);for(let i=0;i<22;i++){ellipse(g,Math.sin(i*2.4)*1.65,2.65+(i%6)*.46,.67,.39,i*.6,C.leaf[i%3]);}for(let j=0;j<4;j++){g.strokeStyle='#a38a5b';g.lineWidth=.05;g.beginPath();g.moveTo(-.22+j*.12,.2);g.lineTo(-.19+j*.12,2.1);g.stroke();}},true);
 for(const [x,z,k] of trees){const o=put(tree,x,z,k,0,(x+z)*.05);occluders.push(o);}
 const fernPts=[[-1.45,.35],[-1.2,.9],[-.6,1.3],[-.3,1.05],[0,1.9],[.34,1.05],[.8,1.4],[1.45,.45],[.25,0],[-.25,0]];
 const fern=card(fernPts,P=>{P.fill('#416b42');const g=P.g;for(let j=-2;j<=2;j++){const a=j*.48;for(let i=1;i<=5;i++){const y=i*.25,x=Math.sin(a)*y;ellipse(g,x-.14,y,.28,.11,a+.65,'#a4ba67');ellipse(g,x+.14,y,.28,.11,a-.65,'#779a50');}}},true);
 for(const [x,z] of ferns){const o=put(fern,x,z,.7+(Math.abs(x)%3)*.1,0,x*.13);occluders.push(o);}
 const stone=new THREE.DodecahedronGeometry(1,0);for(const [x,z,k] of rocks){const r=mesh(stone,'#797e70',x,k*.32,z);r.scale.set(k,.48*k,.8*k);const moss=mesh(new THREE.DodecahedronGeometry(.72,0),'#66834b',x,k*.68,z);moss.scale.set(k,.18*k,.65*k);}
 const ear=card([[-.4,0],[-.65,.23],[-.54,.65],[-.1,.8],[.48,.65],[.6,.3],[.3,.08]],P=>{P.fill('#795247');ellipse(P.g,0,.39,.39,.22,.2,'#ab7862');ellipse(P.g,-.12,.42,.24,.12,.2,'#bc9077');});
 const inkcap=card([[-.08,0],[.08,0],[.09,.65],[.42,.65],[.33,1.04],[.17,1.22],[-.17,1.22],[-.34,1.03],[-.42,.65],[-.09,.65]],P=>{P.fill('#e5d7bb');const g=P.g;g.fillStyle='#8a8172';g.fillRect(-.45,.64,.9,.57);for(let j=-3;j<=3;j++){g.strokeStyle='#c2b39b';g.lineWidth=.025;g.beginPath();g.moveTo(j*.1,.67);g.lineTo(j*.035,1.2);g.stroke();}g.fillStyle='#4c4941';g.fillRect(-.42,.65,.84,.09);},true);
 for(const l of logs){const log=mesh(new THREE.CylinderGeometry(.45,.53,l.length,9),'#805b40',l.x,.48,l.z);log.rotation.z=Math.PI/2;log.rotation.y=l.angle;for(let j=0;j<4;j++){const t=(j-1.5)*.6;put(ear,l.x+Math.cos(l.angle)*t,l.z-Math.sin(l.angle)*t+.43,.68,.66,.35);mesh(new THREE.DodecahedronGeometry(.38,0),'#71884c',l.x+Math.cos(l.angle)*t,.83,l.z-Math.sin(l.angle)*t).scale.y=.3;}for(let j=0;j<3;j++)put(inkcap,l.x-1+j*.38,l.z+1.15,.52+j*.06,0,.35);}
 for(let i=0;i<55;i++){const x=Math.sin(i*12.989)*11,z=Math.cos(i*8.17)*11;if(Math.abs(x)<2||Math.abs(x-stream.x)<1.6)continue;const m=plane(.28+(i%3)*.15,.14,'#aa8255',x,z,.045);m.rotation.z=i;}
 return {occluders,update(t){for(let i=0;i<ripples.length;i++)ripples[i].scale.x=1+.16*Math.sin(t*1.8+i);}};
}