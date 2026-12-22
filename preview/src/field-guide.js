// Field guide overlay. Its source is the caller's ordered, discovered-only collection.
export function createFieldGuide({button,getEntries,total}){
 const create=(tag,className,text,id)=>{
  const element=document.createElement(tag);
  if(className)element.className=className;
  if(text)element.textContent=text;
  if(id)element.id=id;
  return element;
 };
 const dialog=create('dialog','field-guide',null,'field-guide');
 dialog.setAttribute('aria-labelledby','guide-title');
 const header=create('div','field-guide__header');
 const heading=create('h2',null,'探索圖鑑','guide-title');
 const badge=create('span','field-guide__count',null,'guide-count');
 const close=create('button','field-guide__close','關閉','guide-close');
 close.type='button';
 close.setAttribute('aria-label','關閉探索圖鑑');
 close.autofocus=true;
 header.append(heading,badge,close);

 const reading=create('div','field-guide__reading');
 const empty=create('p','field-guide__empty','先到森林裡觀察生物。你發現的生物會收錄在這裡。','guide-empty');
 const book=create('article','field-guide__book');
 book.setAttribute('aria-labelledby','guide-species');
 const leaf=create('figure','field-guide__photo-page');
 const photo=create('img','field-guide__photo',null,'guide-photo');
 photo.decoding='async';
 const unavailable=create('p','field-guide__unavailable','照片暫時無法顯示');
 const caption=create('figcaption','field-guide__caption');
 const credit=create('span','field-guide__credit');
 const licence=create('a','field-guide__link','照片授權');
 licence.target='_blank';
 licence.rel='noopener';
 caption.append(credit,licence);
 leaf.append(photo,unavailable,caption);
 const copy=create('div','field-guide__text-page');
 const name=create('h3',null,null,'guide-species');
 const scientific=create('p','field-guide__scientific');
 const summary=create('p','field-guide__copy');
 copy.append(name,scientific,summary);
 book.append(leaf,copy);
 reading.append(empty,book);

 const controls=create('div','field-guide__controls');
 const previous=create('button','field-guide__turn','上一頁','guide-prev');
 const next=create('button','field-guide__turn','下一頁','guide-next');
 previous.type=next.type='button';
 const page=create('span','field-guide__page',null,'guide-page');
 page.setAttribute('aria-live','polite');
 page.setAttribute('aria-atomic','true');
 controls.append(previous,page,next);
 dialog.append(header,reading,controls);
 document.body.append(dialog);

 let index=0,entries=[];
 function draw(turn=0){
  const entry=entries[index];
  const count=entries.length;
  badge.textContent=count+' / '+total+' 種已發現';
  book.hidden=!entry;
  empty.hidden=!!entry;
  const focused=document.activeElement;
  previous.disabled=index===0;
  next.disabled=index>=count-1;
  if(focused===previous&&previous.disabled&&!next.disabled)next.focus({preventScroll:true});
  if(focused===next&&next.disabled&&!previous.disabled)previous.focus({preventScroll:true});
  page.textContent=entry?'第 '+(index+1)+' / '+count+' 頁':'尚無紀錄';
  if(!entry){
   photo.removeAttribute('src');
   licence.removeAttribute('href');
   return;
  }
  name.textContent=entry.title;
  scientific.textContent=entry.scientific||'';
  scientific.hidden=!entry.scientific;
  summary.textContent=entry.text||'';
  photo.alt=entry.title+'的照片';
  photo.hidden=!entry.photo;
  unavailable.hidden=!!entry.photo;
  if(entry.photo){
   if(photo.getAttribute('src')!==entry.photo)photo.src=entry.photo;
   else if(photo.complete&&!photo.naturalWidth){photo.hidden=true;unavailable.hidden=false;}
  }else photo.removeAttribute('src');
  credit.textContent=entry.photoCredit||'';
  licence.hidden=!entry.photoLicense;
  if(entry.photoLicense)licence.href='./photo-credits.html#'+encodeURIComponent(entry.id);
  else licence.removeAttribute('href');
  caption.hidden=!entry.photoCredit&&!entry.photoLicense;
  if(turn){
   reading.scrollTop=0;
   if(typeof book.animate==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    for(const sheet of [leaf,copy])sheet.getAnimations?.().forEach(animation=>animation.cancel());
    const sheet=turn>0?copy:leaf;
    const fold=turn>0?-1:1;
    sheet.animate([
     {transform:'perspective(560px) rotateY('+(fold*25)+'deg)'},
     {transform:'perspective(560px) rotateY('+(fold*4)+'deg)',offset:.74},
     {transform:'perspective(560px) rotateY(0deg)'}
    ],{duration:245,easing:'cubic-bezier(.2,.7,.25,1)'});
   }
  }
 }
 photo.addEventListener('error',()=>{photo.hidden=true;unavailable.hidden=false;});
 photo.addEventListener('load',()=>{photo.hidden=false;unavailable.hidden=true;});
 function refresh(){
  const selected=entries[index]?.id;
  entries=Array.from(getEntries());
  const retained=entries.findIndex(entry=>entry.id===selected);
  index=retained>=0?retained:Math.min(index,Math.max(0,entries.length-1));
  if(dialog.open)draw();
 }
 function turn(delta){
  const target=index+delta;
  if(target<0||target>=entries.length)return;
  index=target;
  draw(delta);
 }
 button.setAttribute('aria-controls',dialog.id);
 button.setAttribute('aria-haspopup','dialog');
 button.setAttribute('aria-expanded','false');
 button.addEventListener('click',()=>{
  if(dialog.open)return;
  // Refresh before opening so only already discovered records can be requested or rendered.
  refresh();
  draw();
  dialog.showModal();
  button.setAttribute('aria-expanded','true');
  close.focus({preventScroll:true});
 });
 function dismiss(){
  if(!dialog.open)return;
  dialog.close();
  button.setAttribute('aria-expanded','false');
  button.focus({preventScroll:true});
 }
 close.addEventListener('click',dismiss);
 dialog.addEventListener('cancel',event=>{event.preventDefault();dismiss();});
 previous.addEventListener('click',()=>turn(-1));
 next.addEventListener('click',()=>turn(1));
 dialog.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  if(event.key==='Escape'){
   event.preventDefault();event.stopPropagation();dismiss();return;
  }
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
   event.preventDefault();event.stopPropagation();
   turn(event.key==='ArrowLeft'?-1:1);
  }
 });
 // Backdrop clicks dismiss; clicking internal padding does not.
 dialog.addEventListener('click',event=>{
  if(event.target!==dialog||event.detail===0)return;
  const rect=dialog.getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dismiss();
 });
 return {isOpen:()=>dialog.open,refresh};
}
