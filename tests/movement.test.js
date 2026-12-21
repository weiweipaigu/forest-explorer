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
test('all seventeen photographs are local valid WebP files and assigned to the correct observation',()=>{const all=[...observations,...wildlife];const expected=['barbet','spider','muntjac','bat','ratsnake','millipede','inkcap','treefrog','frog','butterfly','rhinoceros','pheasant','stick','bird','marten','moth','damselfly'];assert.equal(Object.values(species).filter(s=>s.photo).length,17);for(const id of expected){const s=species[id];assert.equal(s.photo,'./assets/species/'+id+'.webp');const bytes=readFileSync(new URL('../preview/'+s.photo.slice(2),import.meta.url));assert.equal(bytes.subarray(0,4).toString(),'RIFF',id);assert.equal(bytes.subarray(8,12).toString(),'WEBP',id);assert.equal(all.find(o=>o.id===id).photo,s.photo,id);}});
test('new observation approaches do not coincide with other observations',()=>{const all=[...observations,...wildlife];for(const id of modelIds){const a=all.find(o=>o.id===id);for(const b of all)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=2.9,id+' / '+b.id);}});
