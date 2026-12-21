import {bounds,stream,trees,logs,rocks} from './scene-data.js?v=032';
export function walkable(x,z){
 if(x<bounds.minX||x>bounds.maxX||z<bounds.minZ||z>bounds.maxZ)return false;
 if(Math.abs(x-stream.x)<stream.width/2+.28&&!stream.bridges.some(b=>Math.abs(z-b)<=stream.bridgeHalf-.28))return false;
 if(trees.some(([a,b,k])=>Math.hypot(x-a,z-b)<.48*k+.3))return false;
 if(rocks.some(([a,b,k])=>Math.hypot(x-a,z-b)<k+.3))return false;
 for(const l of logs){const dx=x-l.x,dz=z-l.z,c=Math.cos(l.angle),s=Math.sin(l.angle);if(Math.abs(dx*c-dz*s)<l.length/2+.35&&Math.abs(dx*s+dz*c)<.7)return false;}
 return true;
}
export function stepPosition(p,dx,dz){let x=p.x,z=p.z;if(walkable(x+dx,z))x+=dx;if(walkable(x,z+dz))z+=dz;return {x,z};}
export function pathTo(start,end){
 const grid=.5, q=v=>Math.round(v/grid), key=(x,z)=>x+','+z;
 const sx=q(start.x),sz=q(start.z),ex=q(end.x),ez=q(end.z);
 if(!walkable(ex*grid,ez*grid))return [];
 const open=[[sx,sz]],came=new Map(),visited=new Set([key(sx,sz)]);let found=false;
 for(let i=0;i<open.length&&i<12000;i++){const [x,z]=open[i];if(x===ex&&z===ez){found=true;break;}for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=z+dz,k=key(a,b);if(visited.has(k)||!walkable(a*grid,b*grid))continue;visited.add(k);came.set(k,[x,z]);open.push([a,b]);}}
 if(!found)return [];const out=[];let x=ex,z=ez;while(x!==sx||z!==sz){out.push({x:x*grid,z:z*grid});[x,z]=came.get(key(x,z));}return out.reverse();
}