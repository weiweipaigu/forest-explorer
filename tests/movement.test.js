import test from 'node:test';
import assert from 'node:assert/strict';
import {walkable,stepPosition,pathTo} from '../preview/src/movement.js';
import {spawn,stream,trees,bounds,groundHeight,zones,landmarks,inPool,futureSpots,surfaceHeight} from '../preview/src/scene-data.js';
test('spawn is walkable',()=>assert.ok(walkable(spawn.x,spawn.z)));
test('stream and tree block movement',()=>{assert.equal(walkable(stream.x,-4),false);assert.equal(walkable(trees[0][0],trees[0][1]),false);assert.ok(walkable(stream.x,stream.bridgeZ));});
test('route crosses via bridge',()=>{const path=pathTo(spawn,{x:9,z:7});assert.ok(path.length);assert.ok(path.every(p=>walkable(p.x,p.z)));assert.ok(path.some(p=>Math.abs(p.x-stream.x)<stream.width/2&&Math.abs(p.z-stream.bridgeZ)<stream.bridgeHalf));});
test('invalid destination rejected',()=>assert.deepEqual(pathTo(spawn,{x:stream.x,z:-5}),[]));
test('collision rejects boundary',()=>assert.equal(stepPosition({x:bounds.maxX,z:0},.2,0).x,bounds.maxX));

import {observations,wildlife} from '../preview/src/scene-data.js';
import {wildlifePose} from '../preview/src/wildlife-behavior.js';
test('all observation approaches reachable',()=>{for(const o of [...observations,...wildlife]){assert.ok(walkable(o.x,o.z),o.id);assert.ok(pathTo(spawn,o).length,o.id);}});
test('animal behavior finite and bounded',()=>{for(const o of wildlife)for(let i=0;i<100;i++){const p=wildlifePose(o.kind,i/10,1);assert.ok(Object.values(p).every(Number.isFinite));assert.ok(Math.abs(p.x)<1&&Math.abs(p.z)<1&&Math.abs(p.y)<1);}});

test('expanded areas and both bridges are reachable',()=>{for(const zone of zones){if(zone.id!=='entrance')assert.ok(pathTo(spawn,zone).length,zone.id);}for(const z of stream.bridges){assert.ok(walkable(stream.x,z));assert.ok(pathTo(spawn,{x:stream.x,z}).length);}});
test('original area remains level and upper forest rises',()=>{assert.equal(groundHeight(0,8),0);assert.ok(groundHeight(-15,-26)>.1);assert.equal(groundHeight(stream.x,-26),0);});

test('100 by 100 map, waterfall and ridge',()=>{assert.equal(bounds.maxX-bounds.minX,100);assert.equal(bounds.maxZ-bounds.minZ,100);assert.ok(groundHeight(-35,-60)>5);assert.ok(inPool(landmarks.pool.x,landmarks.pool.z));assert.equal(walkable(landmarks.cave.x,landmarks.cave.z),false);assert.ok(surfaceHeight(stream.x,-60)>groundHeight(stream.x,-60));});

test('fourth bridge and lotus pond accessible from shore',()=>{assert.equal(stream.bridges.length,4);assert.ok(pathTo(spawn,{x:stream.x,z:-80}).length);assert.equal(walkable(33,-14),false);assert.ok(pathTo(spawn,{x:33,z:-9.5}).length);});

import {modelIds} from '../preview/src/model-ids.js';
test('new models have unique observation IDs and all 25 species remain',()=>{const all=[...observations,...wildlife].filter(o=>o.scientific);assert.equal(all.length,25);assert.equal(new Set(all.map(o=>o.id)).size,25);for(const id of modelIds){assert.ok(wildlife.some(o=>o.id===id&&o.kind===id),id);assert.ok(!observations.some(o=>o.id===id),id);}});

import {readFileSync} from 'node:fs';
import {species} from '../preview/src/species-data.js';
test('all 25 photographs are local valid WebP files and assigned to their observations',()=>{
 const all=[...observations,...wildlife];
 const entries=Object.entries(species);
 assert.equal(entries.length,25);
 for(const [id,s] of entries){
  assert.equal(s.photo,`./assets/species/${id}.webp`);
  const bytes=readFileSync(new URL('../preview/'+s.photo.slice(2),import.meta.url));
  assert.equal(bytes.subarray(0,4).toString(),'RIFF',id);
  assert.equal(bytes.subarray(8,12).toString(),'WEBP',id);
  assert.equal(all.find(o=>o.id===id).photo,s.photo,id);
 }
});
test('all eight added photos carry authors, source links, reusable CC licenses and modification notes',()=>{
 const expected=['beetle','bitterling','bluebottle','grasshopper','squirrel','stag','watersnake','wood'];
 const cc=Object.entries(species).filter(([,o])=>o.photoLicense);
 assert.deepEqual(cc.map(([id])=>id).sort(),expected);
 for(const [id,{photoLicense:c,photoCredit}] of cc){
  assert.match(c.source,/^https:\/\//,id);
  assert.match(c.license,/^(CC0|CC BY(?:-SA)?) [0-9.]+$/,id);
  assert.match(c.licenseUrl,/^https:\/\/creativecommons\.org\/(licenses|publicdomain)\//,id);
  assert.ok(c.author&&c.title&&c.changes&&c.taxon&&photoCredit.includes(c.author),id);
 }
});
test('new observation approaches do not coincide with other observations',()=>{const all=[...observations,...wildlife];for(const id of modelIds){const a=all.find(o=>o.id===id);for(const b of all)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=2.9,id+' / '+b.id);}});

import {trails} from '../preview/src/scene-data.js';
function trailDistance(x,z){let min=Infinity;for(const t of trails)for(let i=1;i<t.points.length;i++){const [ax,az]=t.points[i-1],[bx,bz]=t.points[i],dx=bx-ax,dz=bz-az,u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));min=Math.min(min,Math.hypot(x-ax-u*dx,z-az-u*dz));}return min;}
test('water snake swims inside the lotus pond while its dry observation point stays reachable',()=>{
 const snake=wildlife.find(o=>o.id==='watersnake');
 const fish=wildlife.find(o=>o.id==='bitterling');
 for(const o of [snake,fish]){
  assert.ok(o.trailMarker&&pathTo(spawn,o).length,o.id);
  assert.ok(!inPool(o.x,o.z),o.id);
  assert.ok(Math.hypot(o.x-o.target.x,o.z-o.target.z)>2,o.id);
 }
 const p=landmarks.pond;
 assert.ok(Math.hypot((snake.x-p.x)/p.rx,(snake.z-p.z)/p.rz)<1.65,'snake marker near lotus bank');
 for(let t=0;t<30;t+=.15){
  const q=wildlifePose('watersnake',t,3);
  assert.ok(Math.hypot((snake.target.x+q.x-p.x)/p.rx,(snake.target.z+q.z-p.z)/p.rz)<.8);
 }
 assert.ok(trailDistance(fish.x,fish.z)<1.15,'fish marker stays on existing trail');
 assert.ok(inPool(fish.target.x,fish.target.z),'fish stays in the waterfall pool');
});
test('the requested four land species move out of the entrance to their new habitats',()=>{
 const found=id=>wildlife.find(o=>o.id===id);
 const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 for(const id of ['bluebottle','grasshopper','stick','beetle']){
  const o=found(id);assert.ok(d(o,spawn)>20,id);assert.ok(pathTo(spawn,o).length,id);
 }
 for(const id of ['bluebottle','grasshopper']){
  const o=found(id);assert.ok(d(o,landmarks.pond)<7,id);assert.ok(!inPool(o.x,o.z),id);
 }
 const stick=found('stick');assert.ok(stick.z>landmarks.pond.z+8);
 assert.ok(trees.some(([x,z])=>Math.hypot(x-stick.target.x,z-stick.target.z)<1.4),'stick insect beside a forest tree');
 const beetle=found('beetle');assert.ok(d(beetle.target,landmarks.cave)>landmarks.cave.r&&d(beetle.target,landmarks.cave)<10);
 assert.ok(walkable(beetle.target.x,beetle.target.z),'beetle model on walkable ground, not the cave rock');
});
test('all wildlife has a rendered kind and both fungi have their own habitat model',()=>{
 assert.equal(wildlife.length,23);
 assert.deepEqual(observations.filter(o=>o.scientific).map(o=>o.id).sort(),['inkcap','wood']);
 const habitat=readFileSync(new URL('../preview/src/habitat.js',import.meta.url),'utf8');
 for(const id of ['inkcap','wood'])assert.ok(habitat.includes('species:'+id));
});
test('tree frog is perched on an existing tree away from the lotus pond',()=>{const o=wildlife.find(o=>o.id==='treefrog');assert.ok(o.target.y>=2);assert.ok(trees.some(([x,z])=>x===o.target.x&&z===o.target.z));assert.ok(Math.hypot(o.x-landmarks.pond.x,o.z-landmarks.pond.z)>15);});
test('new species have distinct observable animation rather than static generic sway',()=>{for(const id of modelIds){const poses=Array.from({length:80},(_,i)=>wildlifePose(id,i/10,2));const span=k=>Math.max(...poses.map(p=>p[k]))-Math.min(...poses.map(p=>p[k]));assert.ok(Math.max(span('x'),span('y'),span('z'),span('turn'),span('wing'),span('sway'))>.12,id);}});
test('moth card has corrected taxon and no long tail claim',()=>{assert.equal(species.moth.scientific,'Rinaca thibeta okurai');assert.equal(species.moth.photo,'./assets/species/moth.webp');});

import {COLLECTION_KEY,createCollection} from '../preview/src/collection.js';
import {WALK_SPEED} from '../preview/src/movement.js';
test('collection remembers unique species in discovery order after reload',()=>{
 const map=new Map();
 const local={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const source=['stick','bird','beetle'];
 const first=createCollection(source,local);
 assert.deepEqual(first.ids(),[]);
 assert.equal(first.add('bird'),true);
 assert.equal(first.add('habitat-bridge'),false);
 assert.equal(first.add('stick'),true);
 assert.equal(first.add('bird'),false);
 assert.deepEqual(createCollection(source,local).ids(),['bird','stick']);
 assert.equal(map.get(COLLECTION_KEY),'["bird","stick"]');
});
test('collection ignores stale IDs and works when storage is blocked',()=>{
 const blocked={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};
 const first=createCollection(['stick'],blocked);assert.equal(first.add('stick'),true);
 assert.deepEqual(first.ids(),['stick']);
 const stale={getItem:()=>JSON.stringify(['stick','unrecognized','stick',8])};
 assert.deepEqual(createCollection(['stick'],stale).ids(),['stick']);
});
test('walk speed is increased ten percent and descriptions preserve reviewed text',()=>{
 assert.equal(WALK_SPEED,3.905);
 assert.ok(Math.abs(WALK_SPEED/3.55-1.10)<1e-12);
 assert.equal(species.grasshopper.text,'台灣最大的原生種蝗蟲，踢你一腳，能在手上打好幾個洞，專治手賤。');
 assert.equal(species.pheasant.text,'藍大雞，不是$1000背面的那隻，那是帝雉。');
 assert.match(species.bitterling.text,/真是好蚌。$/);
 assert.equal(species.damselfly.text,'幼蟲生活在水中，成蟲常在溪畔植物上停棲。');
});

test('confirmed exploration reset removes only this game’s collection and allows a new player',()=>{
 const map=new Map([['unrelated','keep'],[COLLECTION_KEY,'["stick","bird"]']]);
 const storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const guide=createCollection(['stick','bird'],storage);
 assert.equal(guide.ids().length,2);
 guide.clear();
 assert.deepEqual(guide.ids(),[]);
 assert.equal(map.has(COLLECTION_KEY),false);
 assert.equal(map.get('unrelated'),'keep');
 assert.deepEqual(createCollection(['stick','bird'],storage).ids(),[]);
 const blocked=createCollection(['stick'],{getItem:()=> '["stick"]',removeItem(){throw Error('blocked');}});
 blocked.clear();assert.deepEqual(blocked.ids(),[]);assert.equal(blocked.add('stick'),true);
 assert.equal(guide.add('bird'),true);
});

import {boundaryPoints,outsideBounds,treeType} from '../preview/src/map-boundary.js';
test('all four perimeter rails follow the exact collision rectangle',()=>{
 const p=boundaryPoints();
 assert.equal(p.length,100);
 assert.equal(new Set(p.map(pair=>pair.join(','))).size,p.length);
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[nx,nz]=p[(i+1)%p.length];
  assert.ok(x===bounds.minX||x===bounds.maxX||z===bounds.minZ||z===bounds.maxZ);
  assert.ok(Math.hypot(nx-x,nz-z)<=4.001);
  assert.ok(!outsideBounds(x,z));
 }
 assert.ok(outsideBounds(bounds.minX-.1,0)&&outsideBounds(bounds.maxX+.1,0)&&outsideBounds(0,bounds.minZ-.1)&&outsideBounds(0,bounds.maxZ+.1));
});
test('tree variation is deterministic and keeps the ancient and frog trees',()=>{
 const types=trees.map(([x,z,k],i)=>treeType(x,z,k,i));
 for(const t of ['broadleaf','conifer','slender'])assert.ok(types.filter(v=>v===t).length>=8,t);
 assert.equal(treeType(-34,-40,2.5,1),'broadleaf');
 assert.equal(treeType(-12,-21,1.5,11),'broadleaf');
});
