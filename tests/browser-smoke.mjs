// Browser smoke test using Chrome's built-in DevTools protocol; no npm packages.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
import {renderModelAtlas} from './model-review.mjs';
const root=resolve('preview'), out=resolve('qa-output');
await mkdir(out,{recursive:true});
const types={'.js':'text/javascript','.html':'text/html; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.md':'text/plain','.css':'text/css'};
const server=createServer(async(req,res)=>{try{if(req.url==='/__qa_models'){const html=await readFile(resolve(root,'index.html'),'utf8'),importmap=html.match(/<script type="importmap">[\s\S]*?<\/script>/)?.[0];res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end('<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8">'+importmap+'</head><body></body></html>');return;}let path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(path===root)path=resolve(root,'index.html');if(!path.startsWith(root+sep)){res.writeHead(403).end();return;}const b=await readFile(path);res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream'}).end(b);}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const profile=await mkdtemp(resolve(tmpdir(),'forest-chrome-'));
const chrome=spawn(process.env.CHROME_BIN||'google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws;
let chromeLog='';chrome.stderr.on('data',b=>{chromeLog=(chromeLog+b).slice(-5000);});
chrome.on('error',e=>{chromeLog+=e.message;});
try{
 let debugPort;for(let i=0;i<250&&chrome.exitCode===null;i++){try{debugPort=Number((await readFile(resolve(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);if(debugPort)break;}catch{}await sleep(100);}assert.ok(debugPort,'Chrome debugger startup: '+chromeLog);
 const pages=await (await fetch('http://127.0.0.1:'+debugPort+'/json/list')).json();
 ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true});});
 let seq=0;const waiting=new Map(),errors=[];ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const q=waiting.get(m.id);if(q){waiting.delete(m.id);m.error?q.reject(Error(JSON.stringify(m.error))):q.resolve(m.result);}}else if(m.method==='Runtime.exceptionThrown'){errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''));}});
 const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;waiting.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 await call('Runtime.enable');await call('Page.enable');
 await call('Page.addScriptToEvaluateOnNewDocument',{source:`{
  if(location.search==='?qa=desktop'||location.search==='?qa=mobile')localStorage.removeItem('forest-explorer:discovered:v1');
  const AC=window.AudioContext;
  window.qaAudio=[];
  if(AC)window.AudioContext=new Proxy(AC,{construct(target,args){
   const context=new target(...args), realGain=context.createGain.bind(context);
   const observation={context,master:null};window.qaAudio.push(observation);
   context.createGain=()=>{const node=realGain();if(!observation.master)observation.master=node;return node;};
   return context;
  }});
 }`});
 const evalJS=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 const capture=async name=>{const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(resolve(out,name+'.png'),Buffer.from(r.data,'base64'));};
 const base='http://127.0.0.1:'+server.address().port+'/';
 for(const [label,width,height,mobile] of [['desktop',1280,800,false],['mobile',390,844,true]]){
  await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});
  await call('Emulation.setTouchEmulationEnabled',{enabled:mobile});
  await call('Page.navigate',{url:base+'?qa='+label});
  let status;for(let i=0;i<100;i++){await sleep(300);status=await evalJS("({stage:window.forestStage,status:document.getElementById('status')?.textContent,canvas:!!document.querySelector('#stage canvas'),hidden:document.getElementById('fallback')?.hidden})").catch(()=>null);if(status?.stage==='渲染完成'&&status.hidden)break;if(status?.status?.includes('Forest 0.4.4｜'))break;}
  console.log(label,JSON.stringify(status));await capture(label+'-initial');assert.equal(status?.stage,'渲染完成',JSON.stringify(status));assert.ok(status.canvas&&status.hidden);
  const home=await evalJS("(async()=>{const a=document.querySelector('#home-link'),image=a.querySelector('img');await image.decode();const r=a.getBoundingClientRect(),h=document.querySelector('header').getBoundingClientRect();return {url:a.href,target:a.target,fit:r.top>=0&&r.right<=innerWidth&&r.left>=h.right&&r.height>=44&&r.width>=44,photo:image.naturalWidth};})()");
  assert.deepEqual(home,{url:'https://www.weiweipaigu.com/',target:'',fit:true,photo:385},'home logo has a clear target and fits without HUD overlap');
  const ui=await evalJS("(()=>{const css=id=>getComputedStyle(document.getElementById(id)).display;return {credits:css('header-credits'),volume:css('desktop-audio'),sound:document.querySelector('#audio-toggle').getAttribute('aria-pressed'),contexts:window.qaAudio.length};})()");
  assert.equal(ui.credits==='none',mobile,'hide copyright row on mobile only');
  assert.equal(ui.volume==='none',mobile,'hide software volume on mobile only');
  assert.equal(ui.sound,'true','sound defaults to on');
  assert.equal(ui.contexts,0,'no playback before a trusted user gesture');
  async function press(id){
   const {x,y}=await evalJS(`(()=>{const r=document.getElementById('${id}').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
   if(mobile){
    await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }else{
    await call('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});
    await call('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});
   }
  }
  // Even if a hidden desktop slider was changed earlier, mobile gain uses the fixed mix.
  await evalJS("document.querySelector('#audio-volume').value='23'");
  await press('turn');
  let sound;for(let i=0;i<40;i++){await sleep(100);sound=await evalJS("({running:window.qaAudio[0]?.context.state,count:window.qaAudio.length,gain:window.qaAudio[0]?.master?.gain.value})");if(sound.running==='running'&&Math.abs(sound.gain-(mobile?.55:.23))<.025)break;}
  assert.equal(sound.running,'running','audio unlocks on first tap/click');
  assert.equal(sound.count,1,'only one audio context');
  assert.ok(Math.abs(sound.gain-(mobile?.55:.23))<.025,'mobile uses fixed game mix, desktop uses slider');
  await press('audio-toggle');
  assert.equal(await evalJS("document.querySelector('#audio-toggle').getAttribute('aria-pressed')"),'false','explicit mute');
  await press('turn');
  await sleep(350);
  assert.ok(await evalJS("window.qaAudio[0].master.gain.value < .02"),'gameplay taps do not override mute');
  await press('audio-toggle');
  assert.equal(await evalJS("document.querySelector('#audio-toggle').getAttribute('aria-pressed')"),'true','manual unmute');
  await evalJS("document.querySelector('#reset').click()");
  if(mobile){
   await call('Emulation.setDeviceMetricsOverride',{width:320,height:640,deviceScaleFactor:1,mobile:true});
   await sleep(250);
   const fit=await evalJS("(()=>{const a=document.querySelector('aside').getBoundingClientRect(),buttons=[...document.querySelectorAll('#controls button')].map(b=>b.getBoundingClientRect());return a.right<=innerWidth&&buttons.every(r=>r.width>=44&&r.height>=44&&r.top===buttons[0].top);})()");
   assert.ok(fit,'320px phone: four single-row touch controls and no overflow');
   assert.ok(await evalJS("(()=>{const h=document.querySelector('header').getBoundingClientRect(),a=document.querySelector('#home-link').getBoundingClientRect();return a.left>=h.right+4&&a.right<=innerWidth&&a.height>=44;})()"),'320px home link does not crowd the guide or status');
   await capture('mobile-320-compact');
   await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
   await sleep(250);
  }
  await press('help-toggle');
  const help=await evalJS("(()=>{const d=document.querySelector('#help-panel'),r=d.getBoundingClientRect(),t=d.textContent;return {open:d.open,fit:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,copy:['WASD','小地圖','重置探索紀錄','製作者：瑋瑋老師','享受這個小遊戲'].every(x=>t.includes(x)),total:document.querySelector('#help-total').textContent};})()");
  assert.deepEqual(help,{open:true,fit:true,copy:true,total:'25'},'help fits and describes controls, collection, reset and maker');
  await capture(label+'-help');
  await press('help-close');
  assert.ok(await evalJS("!document.querySelector('#help-panel').open&&document.activeElement.id==='help-toggle'"),'help closes and restores focus');
  const photos=await evalJS("(async()=>{const {species}=await import('./src/species-data.js?v=040');const entries=Object.values(species).filter(s=>s.photo);const result=await Promise.all(entries.map(s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth>0);i.onerror=()=>r(false);i.src=s.photo;})));return {count:entries.length,ok:result.filter(Boolean).length};})()");
  assert.deepEqual(photos,{count:25,ok:25});
  assert.match(await evalJS("document.getElementById('species-count').textContent"),/0 \/ 25/);
  await press('guide-toggle');
  assert.ok(await evalJS("document.querySelector('#field-guide').open && !document.querySelector('#guide-empty').hidden && document.querySelector('#guide-next').disabled && document.querySelector('#guide-explore-link').hidden && !document.querySelector('#guide-photo').hasAttribute('src')"),'empty guide contains no undiscovered photos');
  await press('guide-close');
  assert.ok(await evalJS("!document.querySelector('#field-guide').open && document.activeElement.id==='guide-toggle'"),'guide closes and restores focus');

  const sight=await evalJS("(()=>{const b=[...document.querySelectorAll('.sighting')].find(b=>!b.hidden&&b.getAttribute('aria-label')==='烏鴉鳳蝶');if(!b)return false;b.click();return true;})()");
  if(sight){let discovered=false;for(let i=0;i<80;i++){await sleep(150);discovered=await evalJS("!document.getElementById('observation').hidden && document.getElementById('note-title').textContent==='烏鴉鳳蝶' && document.getElementById('note-image').naturalWidth>0");if(discovered)break;}assert.ok(discovered,'observation photo did not appear');const layout=await evalJS("(()=>{const h=document.querySelector('header').getBoundingClientRect(),n=document.getElementById('observation').getBoundingClientRect(),a=document.querySelector('aside').getBoundingClientRect();return {headerBottom:h.bottom,noteTop:n.top,noteBottom:n.bottom,controlsTop:a.top};})()");if(mobile){assert.ok(layout.noteTop>=layout.headerBottom,'mobile header overlap');assert.ok(layout.noteBottom<=layout.controlsTop,'mobile controls overlap');}console.log(label,'observation layout',JSON.stringify(layout));await capture(label+'-observation');}
  else {console.log(label,'butterfly sight button outside initial camera; use keyboard/visual acceptance');}
  if(sight){
   await press('guide-toggle');
   assert.equal(await evalJS("document.querySelector('#guide-species').textContent"),'烏鴉鳳蝶','detected species is automatically added to the guide');
   assert.ok(await evalJS("JSON.parse(localStorage.getItem('forest-explorer:discovered:v1')).includes('butterfly')"),'real discovery is saved locally');
   await capture(label+'-guide-discovery');
   await press('guide-close');
  }
  const hidden=await evalJS("document.querySelector('#map-panel').hidden && document.querySelector('#map-toggle').getAttribute('aria-expanded') === 'false'");
  assert.equal(hidden,true,'map starts closed');
  await evalJS("document.querySelector('#reset').click()");
  const target=await evalJS("(()=>{const r=document.querySelector('#map-toggle').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()");
  if(mobile){
   await call('Emulation.setTouchEmulationEnabled',{enabled:true});
   await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[target]});
   await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else await evalJS("document.querySelector('#map-toggle').click()");
  const map=await evalJS("(()=>{const p=document.querySelector('#map-panel'),r=p.getBoundingClientRect(),m=document.querySelector('#map-player');return {visible:!p.hidden,expanded:document.querySelector('#map-toggle').getAttribute('aria-expanded'),x:+m.getAttribute('cx'),z:+m.getAttribute('cy'),inside:r.left>=0&&r.right<=innerWidth&&r.bottom<=document.querySelector('aside').getBoundingClientRect().top,underHeader:r.top>=document.querySelector('header').getBoundingClientRect().bottom};})()");
  assert.ok(map.visible&&map.inside&&map.expanded==='true','map opened and fits');
  if(mobile)assert.ok(map.underHeader,'mobile map below header');
  assert.deepEqual([map.x,map.z],[0,8],'reset marker uses real spawn');
  assert.ok(await evalJS("document.querySelector('#map-boundary').getAttribute('stroke-dasharray') && document.querySelector('.map-legend').textContent.includes('棕色虛線：邊界')"),'true perimeter visibly marked on minimap');
  await capture(label+'-map');
  if(!mobile){
   await call('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowDown',code:'ArrowDown',windowsVirtualKeyCode:40});
   let edge;for(let i=0;i<300;i++){await sleep(150);edge=await evalJS("({z:+document.querySelector('#map-player').getAttribute('cy'),status:document.querySelector('#status').textContent})");if(edge.status.includes('地圖邊界'))break;}
   await call('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowDown',code:'ArrowDown',windowsVirtualKeyCode:40});
   assert.ok(edge.z>15.6&&edge.z<=16&&edge.status.includes('地圖邊界'),'player stops at marked boundary and receives notice '+JSON.stringify(edge));
   await evalJS("document.querySelector('#map-close').click()");
   await capture('desktop-boundary');
   await evalJS("document.querySelector('#reset').click();document.querySelector('#map-toggle').click();");
  }
  await call('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowUp',code:'ArrowUp',windowsVirtualKeyCode:38});
  let newZ=8;for(let i=0;i<30;i++){await sleep(100);newZ=await evalJS("+document.querySelector('#map-player').getAttribute('cy')");if(newZ<7.75)break;}
  await call('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowUp',code:'ArrowUp',windowsVirtualKeyCode:38});
  assert.ok(newZ<7.75,'live position follows player');
  await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  assert.equal(await evalJS("document.querySelector('#map-panel').hidden && document.activeElement.id === 'map-toggle'"),true,'Escape closes and restores focus');
  const turn=await evalJS("document.getElementById('turn').click();document.getElementById('reset').click();document.getElementById('status').textContent");console.log(label,'controls',turn);
 }
 // Simulate a returning player who had collected exactly two specimens.
 await evalJS("localStorage.setItem('forest-explorer:discovered:v1',JSON.stringify(['beetle','bitterling']))");
 await call('Emulation.setDeviceMetricsOverride',{width:320,height:640,deviceScaleFactor:1,mobile:true});
 await call('Page.navigate',{url:base+'?qa=guide-return'});
 let guideReady;for(let i=0;i<100;i++){await sleep(300);guideReady=await evalJS("window.forestStage==='渲染完成' && document.querySelector('#species-count')?.textContent.includes('2 / 25')").catch(()=>false);if(guideReady)break;}
 assert.ok(guideReady,'collected species restore across a fresh page load');
 await evalJS("document.querySelector('#guide-toggle').click()");
 assert.ok(await evalJS("document.querySelector('#field-guide').open && document.querySelector('#guide-prev').disabled && !document.querySelector('#guide-next').disabled"));
 assert.match(await evalJS("document.querySelector('.field-guide__copy').textContent"),/切勿手賤：）/);
 assert.ok(await evalJS("document.querySelector('#guide-explore-link').hidden"),'incomplete guide does not promote Explore');
 await call('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
 assert.equal(await evalJS("document.querySelector('#guide-species').textContent"),'台灣石鮒');
 assert.match(await evalJS("document.querySelector('.field-guide__copy').textContent"),/真是好蚌/);
 assert.ok(await evalJS("document.querySelector('#guide-next').disabled && document.querySelector('#guide-page').textContent.includes('2 / 2')"),'guide stops at the last discovered species');
 let imageReady;for(let i=0;i<30;i++){await sleep(100);imageReady=await evalJS("document.querySelector('#guide-photo').naturalWidth>0 && document.querySelector('.field-guide__link').getAttribute('href').endsWith('#bitterling')");if(imageReady)break;}
 assert.ok(imageReady,'saved species image and license restored');
 const book=await evalJS("(()=>{const d=document.querySelector('#field-guide').getBoundingClientRect(),p=document.querySelector('#guide-photo').getBoundingClientRect(),n=document.querySelector('#guide-species').getBoundingClientRect();return {fits:d.left>=0&&d.top>=0&&d.right<=innerWidth&&d.bottom<=innerHeight,left:p.width>0&&p.right<=n.left};})()");
 assert.ok(book.fits&&book.left,'320px book keeps photo left and copy right');
 await capture('mobile-320-field-guide');
 await evalJS("document.querySelector('#guide-prev').click()");
 assert.equal(await evalJS("document.querySelector('#guide-species').textContent"),'黃尾放屁蟲');
 await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 assert.ok(await evalJS("!document.querySelector('#field-guide').open && document.activeElement.id==='guide-toggle'"),'Escape closes guide and restores focus');
 await evalJS("document.querySelector('#map-toggle').click()");
 await call('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowUp',code:'ArrowUp',windowsVirtualKeyCode:38});
 let movedZ=8;for(let i=0;i<30;i++){await sleep(100);movedZ=await evalJS("+document.querySelector('#map-player').getAttribute('cy')");if(movedZ<7.7)break;}
 await call('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowUp',code:'ArrowUp',windowsVirtualKeyCode:38});
 assert.ok(movedZ<7.7,'move the returning player away from spawn before testing reset');
 await evalJS("document.querySelector('#map-close').click();document.querySelector('#guide-toggle').click();");
 await evalJS("document.querySelector('#guide-reset').click()");
 assert.ok(await evalJS("!document.querySelector('#guide-reset-panel').hidden && document.activeElement.id==='guide-reset-cancel'"));
 assert.ok(await evalJS("document.querySelector('#species-count').textContent.includes('2 / 25')"),'opening reset prompt does not clear');
 await capture('mobile-320-reset-confirmation');
 await evalJS("document.querySelector('#guide-reset-cancel').click()");
 assert.ok(await evalJS("document.querySelector('#guide-reset-panel').hidden && JSON.parse(localStorage.getItem('forest-explorer:discovered:v1')).length===2"),'cancelling keeps the old player’s collection');
 await evalJS("localStorage.setItem('qa-other-setting','keep');document.querySelector('#guide-reset').click();document.querySelector('#guide-reset-confirm').click();");
 assert.ok(await evalJS("!document.querySelector('#field-guide').open && document.activeElement.id==='guide-toggle' && document.querySelector('#species-count').textContent.includes('0 / 25')"),'reset closes guide and shows a fresh count');
 assert.ok(await evalJS("localStorage.getItem('forest-explorer:discovered:v1')===null && localStorage.getItem('qa-other-setting')==='keep'"),'only collection storage is cleared');
 await evalJS("document.querySelector('#map-toggle').click()");
 assert.deepEqual(await evalJS("(()=>{const e=document.querySelector('#map-player');return [+e.getAttribute('cx'),+e.getAttribute('cy')];})()"),[0,8],'next player starts at the entrance');
 await evalJS("document.querySelector('#map-close').click();document.querySelector('#guide-toggle').click();");
 assert.ok(await evalJS("!document.querySelector('#guide-empty').hidden && document.querySelector('#guide-reset').disabled"),'fresh guide is empty');
 // Load all species as a returning player for the completion UI. Production has no debug unlock.
 await evalJS("(async()=>{const {species}=await import('./src/species-data.js?v=040');localStorage.setItem('forest-explorer:discovered:v1',JSON.stringify(Object.keys(species)));})()");
 await call('Page.navigate',{url:base+'?qa=guide-complete'});
 let completeReady;for(let i=0;i<100;i++){await sleep(300);completeReady=await evalJS("window.forestStage==='渲染完成' && document.querySelector('#species-count')?.textContent.includes('25 / 25')").catch(()=>false);if(completeReady)break;}
 assert.ok(completeReady,'full collection loads');
 await evalJS("document.querySelector('#guide-toggle').click()");
 const explore=await evalJS("(()=>{const a=document.querySelector('#guide-explore-link'),r=a.getBoundingClientRect(),d=document.querySelector('#field-guide').getBoundingClientRect();return {url:a.href,target:a.target,label:a.textContent.trim(),fits:!a.hidden&&r.left>=d.left&&r.right<=d.right&&r.bottom<=d.bottom&&r.height>=44};})()");
 assert.deepEqual(explore,{url:'https://explore.weiweipaigu.com/',target:'',label:'走出遊戲，去現場找牠們',fits:true},'complete collection shows a same-tab Explore link on a 320px screen');
 await capture('mobile-320-guide-complete');
 await evalJS("document.querySelector('#guide-reset').click()");
 assert.ok(await evalJS("document.querySelector('#guide-explore-link').hidden"),'Explore CTA does not appear during reset confirmation');
 await call('Emulation.setDeviceMetricsOverride',{width:1600,height:1050,deviceScaleFactor:1,mobile:false});await call('Page.navigate',{url:base+'__qa_models'});await sleep(400);const atlas=await evalJS('('+renderModelAtlas.toString()+')()');assert.equal(atlas.length,25);console.log('Model atlas',JSON.stringify(atlas));const metrics=await call('Page.getLayoutMetrics');const size=metrics.cssContentSize;const sheet=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:size.width,height:size.height,scale:1}});await writeFile(resolve(out,'model-atlas.png'),Buffer.from(sheet.data,'base64'));
 await call('Page.navigate',{url:base+'photo-credits.html#beetle'});
 let photoCredits;for(let i=0;i<30;i++){await sleep(100);photoCredits=await evalJS("({count:document.querySelectorAll('#credits li').length,beetle:document.querySelector('#beetle')?.textContent,license:!!document.querySelector('#beetle a[href^=\"https://creativecommons.org/\"]')})").catch(()=>null);if(photoCredits?.count===8)break;}
 assert.equal(photoCredits?.count,8);assert.match(photoCredits.beetle,/館藏標本/);assert.ok(photoCredits.license);
 assert.deepEqual(errors,[],'uncaught browser errors');
 console.log('Browser smoke passed: desktop/mobile WebGL, 25 model renders and photos, minimap, compact controls, field guide reset, home/Explore links, help page and first-gesture audio.');
}finally{ws?.close();chrome.kill();server.close();await sleep(300);await rm(profile,{recursive:true,force:true}).catch(()=>{});}
