import * as THREE from 'three';
import {makeCard} from '../vendor/papercraft/lib/paperkit-3d.js';
export function createHero(paper){
 const group=new THREE.Group(),body=new THREE.Group();group.add(body);
 function part(pts,color,x,y,z,detail){const m=makeCard(pts,{paper,thickness:.05,pxPerUnit:48,back:'mirror',paint:P=>{P.fill(color);if(detail)detail(P.g);}});m.position.set(x,y,z);return m;}
 const rect=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]];
 const torso=part([[-.39,0],[.39,0],[.47,.53],[.29,.74],[-.29,.74],[-.47,.53]],'#d39746',0,.65,0,g=>{g.fillStyle='#f0d18a';g.fillRect(-.06,.08,.12,.56);g.fillStyle='#8b663a';g.fillRect(-.29,.18,.17,.18);g.fillRect(.12,.18,.17,.18);});body.add(torso);
 const head=part([[-.43,0],[.43,0],[.61,.28],[.59,.65],[.39,.91],[-.39,.91],[-.59,.65],[-.61,.28]],'#efc39b',0,1.32,.04,g=>{g.fillStyle='#694b32';g.fillRect(-.5,.71,1,.22);for(const x of [-.23,.23]){g.fillStyle='#302f2a';g.beginPath();g.ellipse(x,.45,.061,.085,0,0,Math.PI*2);g.fill();g.fillStyle='#fff3d7';g.beginPath();g.arc(x-.018,.48,.019,0,Math.PI*2);g.fill();g.fillStyle='#d89b85';g.beginPath();g.ellipse(x*1.55,.27,.087,.045,0,0,Math.PI*2);g.fill();}g.strokeStyle='#81543d';g.lineWidth=.028;g.beginPath();g.moveTo(-.095,.25);g.quadraticCurveTo(0,.16,.095,.25);g.stroke();});body.add(head);
 body.add(part([[-.8,0],[.8,0],[.73,.12],[.51,.16],[.43,.44],[-.43,.44],[-.51,.16],[-.73,.12]],'#d7b355',0,2.08,.07,g=>{g.fillStyle='#8f7145';g.fillRect(-.52,.13,1.04,.085);}));
 const bag=part(rect(.69,.65),'#526e57',0,.75,-.2);body.add(bag);
 const legs=[],arms=[];for(const side of [-1,1]){const leg=new THREE.Group();leg.position.set(side*.21,.68,0);leg.add(part(rect(.34,.52),'#4c615c',0,-.52,0));leg.add(part(rect(.40,.18),'#614b38',0,-.68,.09));body.add(leg);legs.push(leg);const arm=new THREE.Group();arm.position.set(side*.45,1.32,0);arm.add(part(rect(.23,.48),'#d39746',0,-.48,0));body.add(arm);arms.push(arm);}
 // Crosswise paper profile gives the explorer visible volume from side views.
 const side=part(rect(.36,.67),'#b98242',0,.66,0);side.rotation.y=Math.PI/2;body.add(side);
 return {group,update(t,moving,dx,dz){if(moving)group.rotation.y=Math.atan2(dx,dz);const swing=moving?Math.sin(t*12)*.52:0;legs[0].rotation.x=swing;legs[1].rotation.x=-swing;arms[0].rotation.x=-swing*.8;arms[1].rotation.x=swing*.8;body.position.y=moving?Math.abs(Math.sin(t*12))*.045:0;}};
}