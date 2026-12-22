// Original procedural sound synthesis; no external recordings, network or paid API.
import {stream,landmarks} from './scene-data.js?v=041';
export function mixAt(pos){const d=Math.abs(pos.x-stream.x),f=Math.hypot(pos.x-landmarks.waterfall.x,pos.z-landmarks.waterfall.z),p=Math.hypot(pos.x-landmarks.pond.x,pos.z-landmarks.pond.z);return {forest:.045,stream:.13*Math.exp(-d/7),falls:.19*Math.exp(-f/10),pond:.055*Math.exp(-p/5),wood:d<stream.width/2+.4&&stream.bridges.some(z=>Math.abs(pos.z-z)<stream.bridgeHalf)};}
export function createAudio(button,volume){
 let ctx=null,master=null,layers={},noise=null,enabled=true,available=true,stepDistance=0;
 function buffer(seconds){const b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*seconds),ctx.sampleRate),a=b.getChannelData(0);let state=1234567;for(let i=0;i<a.length;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;a[i]=state/2147483648-1;}return b;}
 function layer(name,type,hz,q){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;s.loop=true;f.type=type;f.frequency.value=hz;f.Q.value=q;g.gain.value=0;s.connect(f).connect(g).connect(master);s.start();layers[name]=g;}
 function init(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('此裝置不支援音效');ctx=new AC();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);noise=buffer(4);layer('forest','lowpass',620,.4);layer('stream','bandpass',1550,.5);layer('falls','lowpass',1250,.4);layer('pond','bandpass',530,.8);}
 const compact=matchMedia('(max-width:600px), (hover:none) and (pointer:coarse)');
 const outputLevel=()=>compact.matches?.55:Number(volume.value)/100;
 function applyGain(){if(master)master.gain.setTargetAtTime(enabled&&!document.hidden?outputLevel():0,ctx.currentTime,.08);}
 function refresh(){
  button.textContent=available?(enabled?'音效：開':'音效：關'):'不支援音效';
  button.setAttribute('aria-pressed',String(available&&enabled));
  button.disabled=!available;
 }
 async function start(){
  if(!enabled||!available||document.hidden)return;
  if(ctx?.state==='running'){applyGain();return;}
  try{
   if(!ctx)init();
   if(!master)return;
   // Call resume synchronously from a trusted gesture; mobile browsers can block autoplay.
   await ctx.resume();
   applyGain();
  }catch{
   // A blocked or interrupted context can retry on the next gesture.
   if(!(window.AudioContext||window.webkitAudioContext)){available=false;refresh();}
  }
 }
 function onGesture(e){
  if(!e.isTrusted||button.contains(e.target))return;
  if(e.type==='keydown'&&!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D','Enter',' '].includes(e.key))return;
  if(!ctx||ctx.state!=='running')void start();
 }
 for(const event of ['pointerup','click','keydown'])document.addEventListener(event,onGesture,true);
 button.addEventListener('click',()=>{enabled=!enabled;refresh();applyGain();if(enabled)void start();});
 volume.addEventListener('input',applyGain);
 if(compact.addEventListener)compact.addEventListener('change',applyGain);
 else compact.addListener(applyGain);
 document.addEventListener('visibilitychange',applyGain);
 refresh();
 function step(wood){const now=ctx.currentTime,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;f.type=wood?'lowpass':'bandpass';f.frequency.value=wood?380:1700;f.Q.value=wood?.8:.55;g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(wood?.18:.11,now+.014);g.gain.exponentialRampToValueAtTime(.0001,now+.19);s.connect(f).connect(g).connect(master);s.start(now,Math.random()*3,.20);if(wood){const o=ctx.createOscillator(),v=ctx.createGain();o.frequency.setValueAtTime(120,now);o.frequency.exponentialRampToValueAtTime(65,now+.1);v.gain.setValueAtTime(.065,now);v.gain.exponentialRampToValueAtTime(.0001,now+.13);o.connect(v).connect(master);o.start();o.stop(now+.15);}}
 return {update(pos,moving,distance){if(!enabled||ctx?.state!=='running'||document.hidden)return;const m=mixAt(pos);for(const k of Object.keys(layers))layers[k].gain.setTargetAtTime(m[k],ctx.currentTime,.18);if(!moving){stepDistance=0;return;}stepDistance+=distance;if(stepDistance>.72){stepDistance=0;step(m.wood);}}};
}
