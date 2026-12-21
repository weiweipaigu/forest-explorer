import * as THREE from 'three';
import {makeCard} from '../vendor/papercraft/lib/paperkit-3d.js';
export function createHero(paper){
 const group=new THREE.Group(),body=new THREE.Group();group.add(body);
 function part(pts,color,x,y,z,detail){const m=makeCard(pts,{paper,thickness:.05,pxPerUnit:48,back:'mirror',paint:P=>{P.fill(color);if(detail)detail(P.g);}});m.position.set(x,y,z);return m;}
 const rect=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]];
 const torso=part([[-.45,0],[.45,0],[.56,.74],[.3,1],[-.3,1],[-.56,.74]],'#b97b3d',0,.8,0,g=>{g.fillStyle='#e5ba69';g.fillRect(-.15,.13,.3,.52);});body.add(torso);
 const head=part([[-.35,0],[.35,0],[.45,.3],[.32,.65],[-.32,.65],[-.45,.3]],'#e7b98a',0,1.76,.02,g=>{g.fillStyle='#3c372b';for(const x of [-.14,.14]){g.beginPath();g.arc(x,.3,.035,0,7);g.fill();}});body.add(head);
 body.add(part([[-.65,0],[.65,0],[.65,.12],[.38,.16],[.32,.48],[-.32,.48],[-.38,.16],[-.65,.12]],'#d4ae4a',0,2.23,.03));
 const bag=part(rect(.65,.75),'#526e57',0,.92,-.2);body.add(bag);
 const legs=[],arms=[];for(const side of [-1,1]){const leg=new THREE.Group();leg.position.set(side*.23,.86,0);leg.add(part(rect(.32,.7),'#4c615c',0,-.7,0));leg.add(part(rect(.39,.19),'#614b38',0,-.84,.09));body.add(leg);legs.push(leg);const arm=new THREE.Group();arm.position.set(side*.54,1.62,0);arm.add(part(rect(.22,.64),'#ba884a',0,-.64,0));body.add(arm);arms.push(arm);}
 // Crosswise paper profile gives the explorer visible volume from side views.
 const side=part(rect(.33,.85),'#a7753e',0,.85,0);side.rotation.y=Math.PI/2;body.add(side);
 return {group,update(t,moving,dx,dz){if(moving)group.rotation.y=Math.atan2(dx,dz);const swing=moving?Math.sin(t*12)*.52:0;legs[0].rotation.x=swing;legs[1].rotation.x=-swing;arms[0].rotation.x=-swing*.8;arms[1].rotation.x=swing*.8;body.position.y=moving?Math.abs(Math.sin(t*12))*.045:0;}};
}