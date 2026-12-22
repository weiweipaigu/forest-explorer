import {approachTrails,bounds,entrancePath,landmarks,spawn,stream,trails,trees} from './scene-data.js?v=041';

const NS='http://www.w3.org/2000/svg';

export function createMinimap(){
 const panel=document.getElementById('map-panel'),toggle=document.getElementById('map-toggle'),
  close=document.getElementById('map-close'),map=document.getElementById('map-drawing'),
  location=document.getElementById('map-zone');
 const {minX,minZ,maxX,maxZ}=bounds;
 map.setAttribute('viewBox',`${minX-2} ${minZ-2} ${maxX-minX+4} ${maxZ-minZ+4}`);
 function add(tag,attrs,content){
  const element=document.createElementNS(NS,tag);
  for(const [key,value] of Object.entries(attrs))element.setAttribute(key,value);
  if(content)element.textContent=content;
  map.append(element);return element;
 }
 add('rect',{x:minX,y:minZ,width:maxX-minX,height:maxZ-minZ,rx:3,fill:'#dbe1be',stroke:'#9aa87a','stroke-width':.6});
 for(const [cx,cy,rx,ry] of [[-33,-61,15,17],[35,-64,12,14],[-31,-43,12,11],[-30,-13,12,10],[30,-20,13,10]]){
  for(const scale of [1,.75,.49])add('ellipse',{cx,cy,rx:rx*scale,ry:ry*scale,fill:'none',stroke:'#a6b387','stroke-width':.4});
 }
 for(const [cx,cy,size] of trees)add('circle',{cx,cy,r:size*.64,fill:'#789567',opacity:.6});
 add('line',{x1:stream.x,x2:stream.x,y1:minZ,y2:maxZ,stroke:'#4d8485','stroke-width':stream.width+1});
 for(const basin of [landmarks.pool,landmarks.pond])add('ellipse',{cx:basin.x,cy:basin.z,rx:basin.rx,ry:basin.rz,fill:'#6aa3a1',stroke:'#3e7376','stroke-width':.6});
 for(const {points,width} of [...approachTrails,...trails]){
  const geometry={points:points.map(p=>p.join(',')).join(' '),fill:'none','stroke-linecap':'round','stroke-linejoin':'round'};
  add('polyline',{...geometry,stroke:'#9c865d','stroke-width':width+1.1});
  add('polyline',{...geometry,stroke:'#f5dfac','stroke-width':width+.4});
 }
 const p=entrancePath;
 add('path',{d:`M ${p.start.join(' ')} C ${p.left.join(' ')} L ${p.end.join(' ')} C ${p.right.join(' ')} Z`,fill:'#f5dfac',stroke:'#9c865d','stroke-width':.5});
 for(const z of stream.bridges)add('rect',{x:stream.x-stream.width/2-1,y:z-1.3,width:stream.width+2,height:2.6,rx:.35,fill:'#8a653e',stroke:'#fff4d5','stroke-width':.4});
 for(const [x,y,label,anchor] of [[-3,14,'入口','end'],[11,-72,'瀑布','start'],[30,-5,'荷花池','middle'],[31,-46,'岩穴','middle'],[-29,-48,'巨木林','middle'],[-32,-18,'倒木區','middle']]){
  add('text',{x,y,class:'map-label','text-anchor':anchor},label);
 }
 add('path',{d:'M 43 -79 L 40.7 -74 L 43 -75.3 L 45.3 -74 Z',fill:'#2a4937'});
 add('text',{x:43,y:-69.5,class:'map-label','text-anchor':'middle'},'北');
 add('rect',{id:'map-boundary',x:minX,y:minZ,width:maxX-minX,height:maxZ-minZ,fill:'none',stroke:'#79573c','stroke-width':1.2,'stroke-dasharray':'2.3 1.2','pointer-events':'none'});
 const marker=add('circle',{id:'map-player',cx:spawn.x,cy:spawn.z,r:2.05,fill:'#c66024',stroke:'#fff9ea','stroke-width':1.05});
 let latest=spawn,zone='森林入口',drawnX,drawnZ,drawnZone;
 function render(){
  const {x,z}=latest;
  if(x!==drawnX||z!==drawnZ){marker.setAttribute('cx',x);marker.setAttribute('cy',z);drawnX=x;drawnZ=z;}
  if(zone!==drawnZone){location.textContent='目前位置：'+zone;drawnZone=zone;}
 }
 function setOpen(open,restoreFocus=true){
  panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
  if(open){render();close.focus({preventScroll:true});}
  else if(restoreFocus)toggle.focus({preventScroll:true});
 }
 toggle.addEventListener('click',()=>setOpen(panel.hidden));
 close.addEventListener('click',()=>setOpen(false));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden&&!document.querySelector('dialog[open]')){e.preventDefault();setOpen(false);}});
 return {close(){if(!panel.hidden)setOpen(false,false);},update(pos,title){latest=pos;zone=title;if(!panel.hidden)render();}};
}
