import {modelIds} from './model-ids.js?v=039';
import {species} from './species-data.js?v=040';
export const palette={ground:'#a5ac83',path:'#d8bd90',water:'#609e99',trunk:'#79583e',leaf:['#40664b','#6c8956','#8c9e63']};
export const spawn={x:0,z:8};
export const bounds={minX:-50,maxX:50,minZ:-84,maxZ:16};
export const stream={x:5.8,width:2.4,bridgeZ:1,bridgeHalf:1.25,bridges:[1,-24,-60,-80]};
export const trees=[[-9,-9,1.5],[-5,-10,1.3],[-1,-10,1.4],[3,-9,1.1],[9,-10,1.5],[10,-5,1.2],[-10,-3,1.3],[-5,-4,1.1],[-9,4,1.4],[-10,7,1.1],[11,6,1.3],[11,11,1.1],[-11,10,1.2],[2,-5,1.1],[-2,-7,.85],[-16,-8,1.6],[-18,3,1.4],[-17,-17,1.7],[-12,-21,1.5],[-20,-27,1.8],[-15,-33,1.6],[-7,-35,1.7],[-1,-36,1.5],[3,-33,1.1],[12,-34,1.6],[19,-30,1.7],[18,-19,1.5],[14,-13,1.3],[19,-3,1.5],[20,10,1.3],[-4,-18,1.4],[-10,-14,1.3],[11,-22,1.2]];
export const ferns=[[-3,7],[-10,5],[-9,-1],[-3,-4],[2,-7],[3,4],[8,5],[9,-3],[-9,-6],[-6,-8],[1,-10],[10,0],[-16,-14],[-11,-24],[-18,-31],[-5,-26],[-3,-32],[2,-20],[9,-30],[14,-26],[18,-10],[17,4]];
export const logs=[{x:-6,z:-1,angle:.35,length:4},{x:9,z:-1,angle:1.2,length:2.8}];
export const rocks=[[-4,1,.9],[3,-3,.75],[8,3,.7],[4,6,.8],[8,-7,1],[-8,-7,.8],[-3,-10,.65],[3,-18,.9],[3,-29,1.1],[9,-28,.85],[-12,-17,1.2],[-17,-25,1.0],[15,-20,1.2],[19,-32,1.3]];
export const observations=[{id:'wood',x:-6,z:1.5,target:{x:-6,y:1,z:-.55},title:'倒木上的木耳',text:'木耳類真菌常在腐朽木材上生長，協助分解有機物。觀察耳狀子實體與木材的關係。此處為類群示意，不能作為食用鑑定。'},{id:'inkcap',x:8.1,z:1.2,target:{x:8.1,y:.5,z:.1},title:'倒木旁的鬼傘',text:'鬼傘類真菌的菌傘常見放射狀細紋，部分種類成熟後會自溶，形成墨汁般的液體。這裡是類群示意，不作食用鑑定。'},{id:'stream',x:3.2,z:-5,target:{x:4.35,y:.25,z:-5},title:'溪流的微棲地',text:'石縫、緩流與急流形成不同的微棲地。水生昆蟲和其他小動物可利用這些環境躲藏或覓食。'}];
export const wildlife=[
 {id:'stick',kind:'stick',x:-2.2,z:5.1,target:{x:-2.9,y:.9,z:5.3},...species.stick},
 {id:'frog',kind:'frog',x:3.5,z:-1.5,target:{x:4.15,y:.20,z:-1.9},...species.frog},
 {id:'beetle',kind:'beetle',x:-7.4,z:2.5,target:{x:-7.4,y:.12,z:2.1},...species.beetle},
 {id:'butterfly',kind:'butterfly',x:1.5,z:9.5,target:{x:2.3,y:1.15,z:9.2},...species.butterfly},
 {id:'bird',kind:'bird',x:3,z:-27,target:{x:4.1,y:.55,z:-28},...species.bird},
 {id:'marten',kind:'marten',x:-15,z:-26,target:{x:-16,y:.1,z:-27},...species.marten}
];

export const zones=[{id:'entrance',title:'森林入口',x:0,z:8},{id:'understory',title:'林下步道',x:-6,z:-8},{id:'upstream',title:'溪流上游',x:3,z:-27},{id:'deep',title:'深林坡地',x:-15,z:-26},{id:'east',title:'溪東林地',x:14,z:-24}];
function oldHeight(x,z){if(z>=-12)return 0;const f=Math.min(1,(-z-12)/10);const bank=Math.min(1,Math.max(0,(Math.abs(x-stream.x)-2)/6));return f*bank*(.75+.40*Math.sin(x*.23)*Math.cos(z*.18));}

export const landmarks={waterfall:{x:5.8,z:-74},pool:{x:5.8,z:-70,rx:5,rz:3.6},cave:{x:34,z:-52,r:4.4},glade:{x:30,z:-19,r:8},pond:{x:33,z:-14,rx:4.8,rz:3.4},ridge:{x:-35,z:-60},ancient:{x:-30,z:-43},deadwood:{x:-32,z:-14}};
const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
const hill=(x,z,cx,cz,rx,rz,h)=>h*Math.exp(-(((x-cx)/rx)**2+((z-cz)/rz)**2));
export function waterHeight(z){return 3.2*smooth((-z-74)/2.5);}
export function groundHeight(x,z){
 const outside=smooth(Math.max((Math.abs(x)-22)/9,(-z-38)/10));
 const base=oldHeight(x,z);
 const relief=hill(x,z,-35,-60,19,20,8)+hill(x,z,33,-65,17,18,5.7)+hill(x,z,-29,-14,12,12,2.3)-hill(x,z,30,-19,10,9,1.5);
 const bank=smooth((Math.abs(x-stream.x)-2)/7);
 const raw=base+outside*bank*Math.max(0,relief)+waterHeight(z);const p=landmarks.pond,r=Math.hypot((x-p.x)/p.rx,(z-p.z)/p.rz);const blend=1-smooth((r-1)/.55);return raw*(1-blend)+.35*blend;
}
export function inPool(x,z){const p=landmarks.pool;const q=landmarks.pond;return ((x-p.x)/(p.rx+.3))**2+((z-p.z)/(p.rz+.3))**2<1||((x-q.x)/(q.rx+.3))**2+((z-q.z)/(q.rz+.3))**2<1;}
export function isRockFace(x,z){const c=landmarks.cave;return Math.hypot(x-c.x,z-c.z)<c.r || (Math.abs(x-stream.x)<6&&z<-73.3&&z>-76.6);}
export function surfaceHeight(x,z){return groundHeight(x,z)+(Math.abs(x-stream.x)<stream.width/2+.4&&stream.bridges.some(b=>Math.abs(z-b)<stream.bridgeHalf)?.13:0);}
zones.push({id:'upperbridge',title:'瀑布上方木橋',x:5.8,z:-80},{id:'lotuspond',title:'林間荷花池',x:33,z:-9.5},{id:'falls',title:'瀑布水潭',x:-1,z:-70},{id:'ridge',title:'山坡稜線',x:-35,z:-60},{id:'ancient',title:'巨木森林',x:-30,z:-43},{id:'glade',title:'林間開闊地',x:30,z:-19},{id:'cave',title:'陰濕岩穴',x:34,z:-46},{id:'deadwood',title:'倒木腐植層',x:-32,z:-14});
// Shared by the terrain and the north-up map. Coordinates are world X/Z.
export const approachTrails=[
 {width:2.2,points:[[0,-12],[-2,-17],[-1,-22],[2,-27],[1,-34]]},
 {width:1.7,points:[[-1,-22],[-7,-23],[-12,-26],[-15,-26],[-19,-30]]},
 {width:1.8,points:[[2,-24],[5.8,-24],[10,-24],[14,-24],[17,-27]]}
];
export const entrancePath={
 start:[-1.6,-14],left:[-3,-6,1,1,-1.5,14],
 end:[1.5,14],right:[4,1,0,-6,1.7,-14]
};
export const trails=[
 {width:2,points:[[-1,-70],[-5,-75],[-3,-80],[5.8,-80],[14,-80],[17,-72],[22,-69]]},
 {width:1.5,points:[[30,-19],[27,-16],[27,-10],[33,-9.5],[39,-10],[39,-16],[37,-20]]},
 {width:2.3,points:[[1,-34],[-2,-43],[-3,-52],[-1,-60],[-1,-70]]},
 {width:2.0,points:[[-19,-30],[-25,-37],[-30,-43],[-25,-49],[-33,-53],[-35,-60],[-29,-67],[-20,-70],[-10,-67],[-1,-60]]},
 {width:2.1,points:[[-15,-26],[-26,-22],[-32,-14],[-37,-3],[-40,7]]},
 {width:2.2,points:[[17,-27],[25,-24],[30,-19],[37,-29],[35,-38],[34,-46],[26,-52],[17,-58],[5.8,-60],[-1,-60]]},
 {width:1.8,points:[[17,-58],[22,-69],[32,-76],[41,-69]]}
];
const nearTrail=(x,z)=>trails.some(t=>t.points.some((p,i)=>{if(!i)return false;const a=t.points[i-1],dx=p[0]-a[0],dz=p[1]-a[1],f=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-f*dx,z-a[1]-f*dz)<t.width/2+1.2;}));
const reserved=(x,z)=>nearTrail(x,z)||Math.abs(x-stream.x)<7||zones.some(o=>Math.hypot(x-o.x,z-o.z)<4)||Math.hypot(x-30,z+19)<10||Math.hypot(x-34,z+52)<7;
for(let i=0;i<150;i++){const x=-48+(i*37.713%96),z=-82+(i*19.371%96);if((Math.abs(x)<=22&&z>=-38)||reserved(x,z)||trees.some(t=>Math.hypot(x-t[0],z-t[1])<3.8))continue;trees.push([x,z,1.15+(i%5)*.22]);}
for(let i=0;i<90;i++){const x=-47+(i*23.317%94),z=-81+(i*29.713%95);if((Math.abs(x)<=22&&z>=-38)||reserved(x,z))continue;ferns.push([x,z]);}
trees.push([-34,-40,2.5],[-28,-46,2.2],[-38,-45,2.3]);
rocks.push([-38,-58,1.8],[-32,-65,2.1],[29,-54,1.5],[39,-55,1.6],[-7,-73,1.4],[12,-73,1.7],[-35,-16,1.2]);
logs.push({x:-35,z:-11,angle:.35,length:6},{x:-29,z:-11,angle:1.1,length:4.2});
// Future species anchors; no placeholder animals or fictitious discoveries.
export const futureSpots=[[-35,-14],[-31,-18],[-24,-38],[-35,-44],[-38,-63],[-28,-66],[-10,-69],[-2,-72],[13,-69],[18,-57],[31,-45],[38,-44],[26,-20],[34,-17],[36,-24],[41,-9],[-40,7]].map(([x,z],i)=>({id:'future-'+(i+1),x,z}));

observations.push({id:'pond',x:33,z:-9.5,target:{x:33,y:.85,z:-11},title:'林間荷花池',text:'池塘與流水溪流是不同的水域環境。荷葉與岸邊植物可提供小動物遮蔽；請留在岸邊仔細觀察。'});

 // Preserve walkable observation approaches independently from the animated subjects.
 const addedStations=[
 ['bluebottle',1,12,2,12,1.1],['grasshopper',-3,10,-3.7,10,.5],
 ['spider',-6,-8,-6,-9,1.5],['moth',-30,-43,-31,-43,1.4],
 ['rhinoceros',-32,-14,-33,-14,.6],['millipede',-37,-3,-37.6,-3,0],
 ['stag',-26,-22,-27,-22,.4],['damselfly',3,-21,4,-21,.8],
 ['watersnake',-3,-56,2.4,-55.6,0],['bitterling',-1,-67,4.8,-68.8,.19],
 ['ratsnake',-25,-49,-26,-49,.4],['treefrog',-12,-19,-12,-21,2.2],
 ['barbet',-25,-37,-26,-37,2],['pheasant',-35,-60,-36,-60,0],
 ['squirrel',17,-27,18.1,-28.0,0],['muntjac',-29,-67,-30,-67,0],
 ['bat',34,-46,34,-48,2]
 ];
 const safeStation=(x,z,ignoreId)=>{
  const clear=(a,b)=>a>=bounds.minX&&a<=bounds.maxX&&b>=bounds.minZ&&b<=bounds.maxZ&&
   !(Math.abs(a-stream.x)<stream.width/2+.28&&!stream.bridges.some(v=>Math.abs(b-v)<=stream.bridgeHalf-.28))&&
   !inPool(a,b)&&!isRockFace(a,b)&&!trees.some(([u,v,k])=>Math.hypot(a-u,b-v)<.48*k+.3)&&!rocks.some(([u,v,k])=>Math.hypot(a-u,b-v)<k+.3)&&
   !logs.some(l=>{const dx=a-l.x,dz=b-l.z,c=Math.cos(l.angle),s=Math.sin(l.angle);return Math.abs(dx*c-dz*s)<l.length/2+.35&&Math.abs(dx*s+dz*c)<.7;});
  for(let r=0;r<=6;r+=.5)for(let i=0;i<16;i++){const a=Math.round((x+r*Math.cos(i*Math.PI/8))*2)/2,b=Math.round((z+r*Math.sin(i*Math.PI/8))*2)/2;if(clear(a,b)&&[...observations,...wildlife].every(o=>o.id===ignoreId||Math.hypot(a-o.x,b-o.z)>=2.9))return {x:a,z:b};}
  throw new Error('找不到可行走觀察點');
 };
 for(const [id,x,z,tx,tz,y] of addedStations){
  const p=safeStation(x,z);
  const trailMarker=id==='watersnake'||id==='bitterling';
  if(modelIds.includes(id))wildlife.push({id,kind:id,...p,target:{x:tx,y,z:tz},trailMarker,...species[id]});
  else observations.push({id,...p,target:{x:tx,y:groundHeight(tx,tz)+y,z:tz},...species[id],station:true});
 }
 // Relocate these actors after preserving the coordinates of all other stations.
 // Positive Z is down (south) on the minimap. Marker and mesh can be separated on water.
 const relocations=[
  ['bluebottle',28,-15,27.7,-14.4,1.1],
  ['grasshopper',39,-14.5,39.2,-13.9,0],
  ['stick',36.5,13,34.8,11.7,.9],
  ['beetle',30,-45,30,-46,0],
  ['watersnake',35,-18.5,34.0,-15.0,.045]
 ];
 for(const [id,x,z,tx,tz,y] of relocations){
  const actor=wildlife.find(o=>o.id===id);
  Object.assign(actor,safeStation(x,z,id),{target:{x:tx,y,z:tz}});
 }
 for(const id of ['wood','inkcap']){const o=observations.find(o=>o.id===id);Object.assign(o,species[id]);}
