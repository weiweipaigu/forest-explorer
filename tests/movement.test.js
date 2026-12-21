import test from 'node:test';
import assert from 'node:assert/strict';
import {walkable,stepPosition,pathTo} from '../preview/src/movement.js';
import {spawn,stream,trees} from '../preview/src/scene-data.js';
test('spawn is walkable',()=>assert.ok(walkable(spawn.x,spawn.z)));
test('stream and tree block movement',()=>{assert.equal(walkable(stream.x,-4),false);assert.equal(walkable(trees[0][0],trees[0][1]),false);assert.ok(walkable(stream.x,stream.bridgeZ));});
test('route crosses via bridge',()=>{const path=pathTo(spawn,{x:9,z:7});assert.ok(path.length);assert.ok(path.every(p=>walkable(p.x,p.z)));assert.ok(path.some(p=>Math.abs(p.x-stream.x)<stream.width/2&&Math.abs(p.z-stream.bridgeZ)<stream.bridgeHalf));});
test('invalid destination rejected',()=>assert.deepEqual(pathTo(spawn,{x:stream.x,z:-5}),[]));
test('collision rejects boundary',()=>assert.equal(stepPosition({x:12,z:0},.2,0).x,12));
