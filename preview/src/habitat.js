import * as THREE from 'three';
import {paperMaterial,makeCard,crossCard} from '../vendor/papercraft/lib/paperkit-3d.js';
import {palette as C,trees,ferns,logs,rocks,stream,groundHeight,waterHeight,landmarks,trails} from './scene-data.js?v=037';
export function buildHabitat(scene,paper){
 const occluders=[];const grounds=[];const materials=new Map();
 const mat=c=>{if(!materials.has(c))materials.set(c,paperMaterial({color:c,map:paper.map,normalMap:paper.normalMap}));return materials.get(c);};
 function mesh(geo,color,x,y,z){const m=new THREE.Mesh(geo,mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
 function plane(w,h,color,x,z,y=.015){const m=mesh(new THREE.PlaneGeometry(w,h),color,x,y,z);m.rotation.x=-Math.PI/2;return m;}
 function card(pts,paint,cross=false){return (cross?crossCard:makeCard)(pts,{paper,paint,thickness:.055,pxPerUnit:28,back:'mirror'});}
 function put(proto,x,z,k=1,y=0,angle=0){const o=proto.clone(true);o.position.set(x,y+groundHeight(x,z),z);o.scale.setScalar(k);o.rotation.y=angle;scene.add(o);return o;}
 function ellipse(g,x,y,rx,ry,a,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,Math.PI*2);g.fill();}
 const terrainGeo=new THREE.PlaneGeometry(132,132,132,132);terrainGeo.rotateX(-Math.PI/2);terrainGeo.translate(0,0,-34);const attr=terrainGeo.attributes.position;for(let i=0;i<attr.count;i++)attr.setY(i,groundHeight(attr.getX(i),attr.getZ(i)));terrainGeo.computeVertexNormals();const colorArray=[];for(let i=0;i<attr.count;i++){const x=attr.getX(i),z=attr.getZ(i),v=attr.getY(i),c=new THREE.Color(C.ground);if(z<-38||Math.abs(x)>22){c.lerp(new THREE.Color(v>4?'#6d8259':'#819568'),Math.min(1,Math.max(.25,v/8)));if(Math.hypot(x-30,z+19)<9)c.set('#b0b879');}colorArray.push(c.r,c.g,c.b);}terrainGeo.setAttribute('color',new THREE.Float32BufferAttribute(colorArray,3));const terrain=mesh(terrainGeo,C.ground,0,0,0);terrain.material=mat('#ffffff').clone();terrain.material.vertexColors=true;terrain.castShadow=false;grounds.push(terrain);
 // Ribbon trail follows the same elevation function used by movement.
 function ribbon(points,width,color){const verts=[],idx=[];for(let i=0;i<points.length;i++){const [x,z]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;for(const s of [-1,1]){const px=x+s*dz/len*width/2,pz=z-s*dx/len*width/2;verts.push(px,groundHeight(px,pz)+.035,pz);}if(i){const j=i*2;idx.push(j-2,j,j-1,j-1,j,j+1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();const m=mesh(g,color,0,0,0);m.material=mat(color).clone();m.material.side=THREE.DoubleSide;m.castShadow=false;grounds.push(m);}
 function route(nodes,width,color){const pts=[];for(let i=1;i<nodes.length;i++){const a=nodes[i-1],b=nodes[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.6);for(let j=0;j<n;j++)pts.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}pts.push(nodes[nodes.length-1]);ribbon(pts,width,color);}
 route([[0,-12],[-2,-17],[-1,-22],[2,-27],[1,-34]],2.2,C.path);
 route([[-1,-22],[-7,-23],[-12,-26],[-15,-26],[-19,-30]],1.7,C.path);
 route([[2,-24],[5.8,-24],[10,-24],[14,-24],[17,-27]],1.8,C.path);
 for(const t of trails)route(t.points,t.width,C.path);
 const path=new THREE.Shape();path.moveTo(-1.6,-14);path.bezierCurveTo(-3,-6,1,1,-1.5,14);path.lineTo(1.5,14);path.bezierCurveTo(4,1,0,-6,1.7,-14);path.closePath();const trail=mesh(new THREE.ShapeGeometry(path),C.path,0,.025,0);trail.rotation.x=-Math.PI/2;
 plane(stream.width+.5,90,'#748b6c',stream.x,-29,.032);plane(stream.width,90,C.water,stream.x,-29,.04);
 plane(stream.width+.5,12,'#748b6c',stream.x,-81,3.232);plane(stream.width,12,C.water,stream.x,-81,3.24);
 const pool=mesh(new THREE.CircleGeometry(1,36),'#508d8b',landmarks.pool.x,.055,landmarks.pool.z);pool.rotation.x=-Math.PI/2;pool.scale.set(landmarks.pool.rx,landmarks.pool.rz,1);pool.castShadow=false;
 // Continuous waterfall surface descending from elevated upstream to pool.
 const waterfall=mesh(new THREE.PlaneGeometry(stream.width,Math.hypot(3.2,2.5),8,8),'#a7d1cb',stream.x,1.64,-75.25);waterfall.rotation.x=-Math.atan2(2.5,3.2);waterfall.material=mat('#a7d1cb').clone();waterfall.material.side=THREE.DoubleSide;waterfall.castShadow=false;
 const p=landmarks.pond,pondY=.42;
 const pond=mesh(new THREE.CircleGeometry(1,48),'#648f79',p.x,pondY,p.z);pond.rotation.x=-Math.PI/2;pond.scale.set(p.rx,p.rz,1);pond.castShadow=false;
 const lotus=[];for(let i=0;i<15;i++){const a=i*2.39996,r=.22+.68*Math.sqrt((i+.5)/15),x=p.x+Math.cos(a)*p.rx*r,z=p.z+Math.sin(a)*p.rz*r,y=pondY+.08+(i%3)*.13;
 const leaf=mesh(new THREE.CircleGeometry(.55+(i%3)*.12,14),'#658a43',x,y,z);leaf.rotation.x=-Math.PI/2;leaf.castShadow=false;
 mesh(new THREE.CylinderGeometry(.025,.035,y-.31,5),'#69854c',x,(y+.31)/2,z);
 if(i%3===0){const stem=mesh(new THREE.CylinderGeometry(.035,.04,.65,6),'#718b48',x,pondY+.32,z);const bloom=new THREE.Group();bloom.position.set(x,pondY+.68,z);scene.add(bloom);for(let j=0;j<10;j++){const a=j*Math.PI/5,m=new THREE.Mesh(new THREE.SphereGeometry(1,6,4),mat(j%2?'#e69cae':'#f5c0c9'));m.position.set(Math.cos(a)*.19,.12,Math.sin(a)*.19);m.scale.set(.12,.30,.09);m.rotation.z=-Math.cos(a)*.65;m.rotation.x=Math.sin(a)*.65;bloom.add(m);}const center=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),mat('#dfbd55'));center.position.y=.17;bloom.add(center);lotus.push(bloom);}
 }
 const foam=[];for(let i=0;i<12;i++){const m=plane(.4+(i%3)*.3,.10,'#e0e8d4',stream.x+(i%4-1.5)*.46,-73+(i%3)*.4,.075);foam.push(m);}
 for(let s of [-1,1])for(let i=0;i<4;i++){const m=mesh(new THREE.DodecahedronGeometry(1,0),'#777e70',stream.x+s*(2.1+i*.65),1.4+i*.15,-75.2);m.scale.set(1.1,1.9,1.4);}
 // Dark recessed rock opening, with solid collision region behind its entrance.
 const c=landmarks.cave,cy=groundHeight(c.x,c.z);const cavity=mesh(new THREE.SphereGeometry(1,12,8),'#303d35',c.x,cy+1.5,c.z+2.8);cavity.scale.set(2.5,2.1,1.3);
 for(const [dx,dy,dz,sx,sy,sz] of [[-2.7,1.6,1.6,1.8,2.8,2.0],[2.7,1.5,1.6,1.8,2.7,2.1],[0,3.4,1.2,3.3,1.5,2.4],[0,2,-1.1,3.7,2.6,2.6]]){const r=mesh(new THREE.DodecahedronGeometry(1,0),'#73796b',c.x+dx,cy+dy,c.z+dz);r.scale.set(sx,sy,sz);}
 // Small flowering patches in the clearing; instancing limits draw calls.
 const flowerGeo=new THREE.IcosahedronGeometry(.14,0),flowers=new THREE.InstancedMesh(flowerGeo,mat('#e5d29b'),48),stems=new THREE.InstancedMesh(new THREE.CylinderGeometry(.018,.025,.36,4),mat('#71884b'),48),dummy=new THREE.Object3D();
 for(let i=0;i<48;i++){const a=i*2.39996,r=2.8+((i*17)%43)/10,x=30+Math.cos(a)*r,z=-19+Math.sin(a)*r,y=groundHeight(x,z);if(Math.hypot((x-p.x)/p.rx,(z-p.z)/p.rz)<1.15){dummy.position.set(x,-20,z);dummy.updateMatrix();flowers.setMatrixAt(i,dummy.matrix);stems.setMatrixAt(i,dummy.matrix);continue;}dummy.position.set(x,y+.39,z);dummy.updateMatrix();flowers.setMatrixAt(i,dummy.matrix);dummy.position.y=y+.18;dummy.updateMatrix();stems.setMatrixAt(i,dummy.matrix);}scene.add(flowers,stems);

 const ripples=[];for(let i=0;i<62;i++){const m=plane(.55+(i%3)*.24,.035,'#b4d2bd',stream.x+(i%3-1)*.62,-73+i*1.4,.052);ripples.push(m);}
 for(const bridge of stream.bridges)for(let i=0;i<9;i++){mesh(new THREE.BoxGeometry(stream.width+.8,.12,.25),'#b99768',stream.x,.09+waterHeight(bridge),bridge-1.1+i*.275);}
 const outline=[[-.45,0],[.45,0],[.55,2.3],[1.8,2.5],[2.45,3.4],[2.2,4.6],[1.1,5.45],[-.3,5.7],[-1.9,5.1],[-2.5,4],[-2,2.9],[-.45,2.2]];
 const tree=card(outline,P=>{P.fill(C.leaf[0]);const g=P.g;g.fillStyle=C.trunk;g.fillRect(-.36,0,.72,3.3);for(let i=0;i<22;i++){ellipse(g,Math.sin(i*2.4)*1.65,2.65+(i%6)*.46,.67,.39,i*.6,C.leaf[i%3]);}for(let j=0;j<4;j++){g.strokeStyle='#a38a5b';g.lineWidth=.05;g.beginPath();g.moveTo(-.22+j*.12,.2);g.lineTo(-.19+j*.12,2.1);g.stroke();}},true);
 for(const [x,z,k] of trees){const o=put(tree,x,z,k,0,(x+z)*.05);occluders.push(o);}
 const fernPts=[[-1.45,.35],[-1.2,.9],[-.6,1.3],[-.3,1.05],[0,1.9],[.34,1.05],[.8,1.4],[1.45,.45],[.25,0],[-.25,0]];
 const fern=card(fernPts,P=>{P.fill('#416b42');const g=P.g;for(let j=-2;j<=2;j++){const a=j*.48;for(let i=1;i<=5;i++){const y=i*.25,x=Math.sin(a)*y;ellipse(g,x-.14,y,.28,.11,a+.65,'#a4ba67');ellipse(g,x+.14,y,.28,.11,a-.65,'#779a50');}}},true);
 for(const [x,z] of ferns){const o=put(fern,x,z,.7+(Math.abs(x)%3)*.1,0,x*.13);occluders.push(o);}
 const stone=new THREE.DodecahedronGeometry(1,0);for(const [x,z,k] of rocks){const r=mesh(stone,'#797e70',x,k*.32+groundHeight(x,z),z);r.scale.set(k,.48*k,.8*k);const moss=mesh(new THREE.DodecahedronGeometry(.72,0),'#66834b',x,k*.68+groundHeight(x,z),z);moss.scale.set(k,.18*k,.65*k);}
 const ear=card([[-.4,0],[-.65,.23],[-.54,.65],[-.1,.8],[.48,.65],[.6,.3],[.3,.08]],P=>{P.fill('#795247');ellipse(P.g,0,.39,.39,.22,.2,'#ab7862');ellipse(P.g,-.12,.42,.24,.12,.2,'#bc9077');});
 const inkcap=card([[-.08,0],[.08,0],[.09,.65],[.42,.65],[.33,1.04],[.17,1.22],[-.17,1.22],[-.34,1.03],[-.42,.65],[-.09,.65]],P=>{P.fill('#e9e5d9');const g=P.g;g.fillStyle='#c6c8bd';g.fillRect(-.45,.64,.9,.57);for(let j=-3;j<=3;j++){g.strokeStyle='#e9e6d9';g.lineWidth=.025;g.beginPath();g.moveTo(j*.1,.67);g.lineTo(j*.035,1.2);g.stroke();}g.fillStyle='#aaa99c';g.fillRect(-.42,.65,.84,.06);},true);
 for(const l of logs){const log=mesh(new THREE.CylinderGeometry(.45,.53,l.length,9),'#805b40',l.x,.48+groundHeight(l.x,l.z),l.z);log.rotation.z=Math.PI/2;log.rotation.y=l.angle;for(let j=0;j<4;j++){const t=(j-1.5)*.6;put(ear,l.x+Math.cos(l.angle)*t,l.z-Math.sin(l.angle)*t+.43,.68,.66,.35);mesh(new THREE.DodecahedronGeometry(.38,0),'#71884c',l.x+Math.cos(l.angle)*t,.83+groundHeight(l.x+Math.cos(l.angle)*t,l.z-Math.sin(l.angle)*t),l.z-Math.sin(l.angle)*t).scale.y=.3;}const cluster=new THREE.Group();cluster.name='species:inkcap';const cx=l.x-.9,cz=l.z+1.12,cy=groundHeight(cx,cz);cluster.position.set(cx,cy,cz);scene.add(cluster);for(let j=0;j<15;j++){const a=j*2.39996,r=.10+.47*Math.sqrt(j/14),dx=Math.cos(a)*r,dz=Math.sin(a)*r*.72,cap=inkcap.clone(true);cap.position.set(dx,groundHeight(cx+dx,cz+dz)-cy,dz);cap.scale.setScalar(.14+(j%5)*.032);cap.rotation.y=a;cluster.add(cap);}}
 for(let i=0;i<100;i++){const x=Math.sin(i*12.989)*21,z=-11+Math.cos(i*8.17)*26;if(Math.abs(x)<2||Math.abs(x-stream.x)<1.6)continue;const m=plane(.28+(i%3)*.15,.14,'#aa8255',x,z,.045+groundHeight(x,z));m.rotation.z=i;}
 return {occluders,grounds,update(t,pos){if(pos)for(const o of occluders)o.visible=Math.hypot(o.position.x-pos.x,o.position.z-pos.z)<44;for(let i=0;i<lotus.length;i++)lotus[i].rotation.z=.025*Math.sin(t*1.4+i);for(let i=0;i<foam.length;i++){foam[i].scale.x=1+.25*Math.sin(t*4+i);foam[i].position.z=-73+(i%3)*.4+.13*Math.sin(t*3+i);}for(let i=0;i<ripples.length;i++)ripples[i].scale.x=1+.16*Math.sin(t*1.8+i);}};
}