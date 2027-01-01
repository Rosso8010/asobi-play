/* Optional demonstrations. No lesson data or rewards are written by these helpers. */
const Garden=(()=>{
 'use strict';
 const still=()=>PREF.calm||matchMedia('(prefers-reduced-motion: reduce)').matches;
 function toy(index){
   const el=document.createElement('i');el.className='garden-toy';el.setAttribute('aria-hidden','true');
   el.style.backgroundPosition=index%4*100/3+'% '+Math.floor(index/4)*100/3+'%';
   return el;
 }
 function land(body,id,title,kind){
   body.style.setProperty('--vista-x',(id%4)*100/3+'%');
   body.style.setProperty('--vista-y',Math.floor(id/4)*25+'%');
   const stamp=document.createElement('div');stamp.className='garden-land';
   stamp.setAttribute('aria-label',title);stamp.title=title;if(kind!=='mix')stamp.textContent=title;
   body.querySelector('.trail-mission').append(stamp);
   if(kind!=='mix')body.classList.add('garden-scene');
 }
 function word(el,text,d){
   const words='あめ いす うみ えき おに かさ きつね くま けむり こま さかな しか すいか せみ そら たこ ちず つき てがみ とら なす にじ ぬの ねこ のり はな ひつじ ふね へび ほし まめ みかん むし めがね もも やま ゆき よる らくだ りんご るす れもん ろうそく わに'.split(' ');
   const icons='🍬 🪑 🌊 🚉 👹 ☂️ 🦊 🐻 💨 🪀 🐟 🦌 🍉 🌳 ☁️ 🐙 🗺️ 🌙 ✉️ 🐯 🍆 🌈 🧣 🐈 🍙 🌸 🐑 ⛵ 🐍 ⭐ 🫛 🍊 🐞 👓 🍑 ⛰️ ☃️ 🌌 🐪 🍎 🏠 🍋 🕯️ 🐊'.split(' ');
   const n=words.indexOf(text);
   if(n<0||[9,13,24,40].includes(n))return;
   const icon=document.createElement('span');icon.className='garden-word';icon.setAttribute('aria-hidden','true');
   const picture=[0,1,2,3,4,5,6,7,25,27,26,39].indexOf(n);
   if(picture>=0)icon.append(toy(picture));else icon.textContent=icons[n];
   if(d===2){
     const hint=Playroom.btn(el,'えを みる',()=>hint.replaceWith(icon));hint.className='garden-help';
   }else el.prepend(icon);
 }
 function reward(screen,id,count){
   const box=document.createElement('div');box.className='land-prize';box.setAttribute('aria-hidden','true');
   if(id===2&&Number.isInteger(count)){
     box.classList.add('stone-bridge');
     for(let j=0;j<Math.floor(count/10)+count%10;j++){
       const p=document.createElement('i');p.textContent=j<Math.floor(count/10)?'10':'1';box.append(p);
     }
     if(!count)box.textContent='０';
     if(!still())box.querySelectorAll('i').forEach((p,j)=>p.animate([{transform:'translateY(-50px)',opacity:0},{transform:'none',opacity:1}],{duration:350,delay:j*23,fill:'backwards'}));
   }else if(id===0){
     box.innerHTML='<svg viewBox="-60 -60 120 120">'+Array.from({length:8},(_,i)=>'<g transform="rotate('+45*i+')"><ellipse cx="0" cy="-24" rx="14" ry="27" fill="'+(i%2?'#ff7586':'#ff4868')+'" stroke="#ffe8b7" stroke-width="2"/></g>').join('')+'<circle r="16" fill="#ffcd46"/></svg>';
   }else{
     // Use the same illustrated object as the chapter, without awarding a medal.
     const art=document.createElement('div');
     art.innerHTML=TravelWorld.medal(id);
     const object=art.querySelector('svg svg');
     object.removeAttribute('x');object.removeAttribute('y');
     object.setAttribute('width','118');object.setAttribute('height','118');
     box.append(object);box.classList.add('reward-object');
     if(id===3||id===12)box.classList.add('crystal-light');
   }
   screen.append(box);setTimeout(()=>box.remove(),1300);
 }
 function math(a,b,op){
   const d=Playroom.dialog(a+[' ＋ ',' − ',' × '][op]+b+' は？'),row=d.querySelector('.play-row'),note=d.querySelector('p');
   row.classList.add('picture-sum');
   let total=0;
   const add=(value,sign,title)=>{
     const group=document.createElement('div');row.append(group);
     for(let j=0;j<Math.floor(value/10)+value%10;j++){
       const k=j<Math.floor(value/10)?10:1;
       const block=Playroom.btn(group,k===10?'10':'●',()=>{
         total+=sign*k;block.disabled=true;note.textContent='いま '+total+'こ';sfx('pop');
         if(op===1&&group===row.firstChild&&!group.querySelector('button:enabled'))
           row.lastChild.querySelectorAll('button').forEach(t=>t.disabled=false);
       });
       block.setAttribute('aria-label',k+title);
       if(sign===-1){block.disabled=true;block.className='take-away'}
     }
   };
   if(op===2)for(let i=0;i<a;i++)add(b,1,'こ たす');
   else {add(a,1,'こ たす');add(b,op?-1:1,op?'こ ひく':'こ たす')}
   note.textContent=op===1?'あおを かぞえてから あかを ひこう':'ひとつずつ おして かぞえよう';
 }
 function five(){
   const d=Playroom.dialog('５を ふたつに わけよう'),row=d.querySelector('.play-row'),msg=d.querySelector('p');
   const strip=document.createElement('div');strip.className='five-strip';row.before(strip);
   let cut=2,together=false;
   const overlay=Playroom.btn(row,'５を かさねる',()=>{
     strip.classList.toggle('five-match');
     overlay.textContent=strip.classList.contains('five-match')?'５を かくす':'５を かさねる';
   });
   const join=Playroom.btn(row,'くっつける',()=>{together=!together;draw();sfx(together?'star':'pop')});
   function draw(){
     overlay.hidden=!together;strip.classList.remove('five-match');overlay.textContent='５を かさねる';
     strip.classList.toggle('apart',!together);strip.replaceChildren();
     for(let i=0;i<5;i++){
       const tile=Playroom.btn(strip,'●',()=>{cut=i===4?4:i+1;together=false;draw();sfx('pop')});
       tile.className=i<cut?'sea':'peach';
       tile.setAttribute('aria-label',(i+1)+'こめ');
     }
     msg.textContent=cut+' ＋ '+(5-cut)+(together?' ＝ ５　ぴったり！':'　ふたつに わけたよ');
     join.textContent=together?'わける':'くっつける';
   }
   for(const n of [1,2,3,4])Playroom.btn(row,n+' ＋ '+(5-n),()=>{cut=n;together=false;draw();sfx('pop')});
   Playroom.btn(d,'♪ きいてみる',()=>speak('かたちは ちがうね。ぜんぶで いくつかな？'));
   draw();
 }
 function stroke(paths,index,back){
   const d=Playroom.dialog((index+1)+'かくめ　ゆっくり みよう');
   const layer=d.querySelector('.play-row');
   layer.innerHTML='<svg viewBox="0 0 109 109" width="280" height="280" stroke-width="7" stroke-linecap="round" fill="none">'+paths.map(p=>'<path stroke="#deded4" d="'+p+'"/>').join('')+'<path stroke="#00897b" d="'+paths[index]+'"/></svg>';
   const path=layer.querySelector('path:last-child'),len=path.getTotalLength();
   const svg=path.ownerSVGElement;
   svg.style.touchAction='none';let id=null,ink=null;
   function trace166(e){
     if(id!==e.pointerId)return;
     const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
     ink.setAttribute('d',(ink.getAttribute('d')||('M'+p.x+' '+p.y))+'L'+p.x+' '+p.y)
   }
   svg.onpointerdown=e=>{
     if(id!==null)return;
     ink?.remove();ink=document.createElementNS(svg.namespaceURI,'path');
     ink.setAttribute('stroke','#f76936');ink.setAttribute('stroke-width','5');svg.append(ink);
     id=e.pointerId;svg.setPointerCapture(id);trace166(e)
   };
   svg.onpointermove=trace166;svg.onlostpointercapture=e=>{if(id===e.pointerId)id=null};
   Playroom.btn(d,'↶ かきなおす',()=>ink?.remove());
   const faint=Playroom.btn(d,'うすく する',()=>{
     const on=faint.getAttribute('aria-pressed')!=='true';faint.setAttribute('aria-pressed',on);
     path.style.opacity=on?'.12':'1';faint.textContent=on?'おてほんを みる':'うすく する'
   });
   d.addEventListener('close',()=>back?.(paths,index,ink?.parentNode?ink.getAttribute('d'):null),{once:true});
   d.querySelector('p').textContent='みどりの せんを なぞって みよう';

   function replay(){path.style.strokeDasharray=len;path.animate([{strokeDashoffset:len},{strokeDashoffset:0}],{duration:2300,easing:'ease-in-out'})}
   if(!still()){Playroom.btn(d,'もういちど ▶',replay);replay()}
 }
 function meaning(card,m,ch){
   const actor=document.createElement('div');actor.className='story-move';
   card.querySelector('.story-move')?.remove();
   const n='一二三四五六七八九十'.indexOf(ch)+1;
   const copies='七八十'.includes(ch)?1:n||1;
   for(let i=0;i<copies;i++){
     let item=document.createElement('span');item.textContent=m.symbol;actor.append(item);
     if(!still())item.animate([{transform:'translate(-55px,30px) scale(.5)',opacity:0},{transform:'translate(0,-14px) scale(1.12)',opacity:1,offset:.62},{transform:'none'}],{duration:620,delay:i*100,fill:'backwards'});
   }
   card.append(actor);setTimeout(()=>actor.remove(),1900+copies*100);
 }
 function wave(button,buffer){
   const cv=document.createElement('canvas');cv.width=256;cv.height=56;cv.className='sample-wave';cv.setAttribute('aria-hidden','true');
   const data=buffer.getChannelData(0),c=cv.getContext('2d');
   c.fillStyle='#fff';for(let j=0;j<32;j++){
     let peak=0;
     for(let k=Math.floor(j*data.length/32);k<(j+1)*data.length/32;k+=4)peak=Math.max(peak,Math.abs(data[k]));
     const h=2+Math.min(26,peak*65);c.fillRect(8*j,28-h,5,h*2);
   }
   button.append(cv);
 }
 return {wave,toy,land,reward,word,five,math,stroke,meaning};
})();