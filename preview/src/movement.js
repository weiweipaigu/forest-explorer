import {stream,trees,logs,rocks,inPool,isRockFace} from './scene-data.js?v=041';
import {outsideBounds} from './map-boundary.js?v=044';
export const WALK_SPEED=3.905;

export function walkable(x,z){
 if(outsideBounds(x,z))return false;
 if(Math.abs(x-stream.x)<stream.width/2+.28&&!stream.bridges.some(b=>Math.abs(z-b)<=stream.bridgeHalf-.28))return false;
 if(inPool(x,z)||isRockFace(x,z))return false;
 if(trees.some(([a,b,k])=>Math.hypot(x-a,z-b)<.48*k+.3))return false;
 if(rocks.some(([a,b,k])=>Math.hypot(x-a,z-b)<k+.3))return false;
 for(const l of logs){const dx=x-l.x,dz=z-l.z,c=Math.cos(l.angle),s=Math.sin(l.angle);if(Math.abs(dx*c-dz*s)<l.length/2+.35&&Math.abs(dx*s+dz*c)<.7)return false;}
 return true;
}
export function stepPosition(p,dx,dz){let x=p.x,z=p.z;if(walkable(x+dx,z))x+=dx;if(walkable(x,z+dz))z+=dz;return {x,z};}
const grid=.5, q=v=>Math.round(v/grid), key=(x,z)=>x+','+z, cache=new Map();
function can(x,z){const k=key(x,z);if(!cache.has(k))cache.set(k,walkable(x*grid,z*grid));return cache.get(k);}
export function pathTo(start,end){
 const sx=q(start.x),sz=q(start.z),ex=q(end.x),ez=q(end.z);if(!can(ex,ez))return [];
 const heap=[],scores=new Map(),came=new Map(),h=(x,z)=>Math.abs(x-ex)+Math.abs(z-ez);
 function push(v){let i=heap.length;heap.push(v);while(i){const p=(i-1)>>1;if(heap[p].f<=v.f)break;heap[i]=heap[p];i=p;}heap[i]=v;}
 function pop(){const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;if(heap[j].f>=last.f)break;heap[i]=heap[j];i=j;}heap[i]=last;}return first;}
 const sk=key(sx,sz);scores.set(sk,0);push({x:sx,z:sz,g:0,f:h(sx,sz)});
 while(heap.length){const {x,z,g}=pop(),k=key(x,z);if(g!==scores.get(k))continue;if(x===ex&&z===ez){const out=[];let a=x,b=z;while(a!==sx||b!==sz){out.push({x:a*grid,z:b*grid});[a,b]=came.get(key(a,b));}return out.reverse();}
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=z+dz,nk=key(a,b);if(!can(a,b)||!walkable((x+a)*grid/2,(z+b)*grid/2))continue;const ng=g+1;if(ng>=(scores.get(nk)??Infinity))continue;scores.set(nk,ng);came.set(nk,[x,z]);push({x:a,z:b,g:ng,f:ng+h(a,b)});}}
 return [];
}
