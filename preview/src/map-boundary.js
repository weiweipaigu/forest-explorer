import {bounds} from './scene-data.js?v=041';

export const outsideBounds=(x,z)=>x<bounds.minX||x>bounds.maxX||z<bounds.minZ||z>bounds.maxZ;

// Closed, evenly sampled perimeter; the very same bounds limit movement.
export function boundaryPoints(spacing=4){
 const {minX,maxX,minZ,maxZ}=bounds;
 const corners=[[minX,minZ],[maxX,minZ],[maxX,maxZ],[minX,maxZ]];
 const points=[];
 for(let i=0;i<4;i++){
  const [x,z]=corners[i],[a,b]=corners[(i+1)%4],n=Math.ceil(Math.hypot(a-x,b-z)/spacing);
  for(let j=0;j<n;j++)points.push([x+(a-x)*j/n,z+(b-z)*j/n]);
 }
 return points;
}

// Preserve the giant trees and existing collision footprint; only the
// silhouette and print change. Deterministic distribution at existing sites.
export function treeType(x,z,k,index){
 if(k>=2.2||(x===-12&&z===-21))return 'broadleaf';
 const mixed=(Math.abs(index*7+Math.round(x*3)+Math.round(z*5))%10);
 if(mixed<3)return 'conifer';
 if(mixed<5)return 'slender';
 return 'broadleaf';
}
