/* A separate practice pass, with no changes to the five quiz results. */
'use strict';
window.PitchRoom=function({root,notes,letters,all,sing,stop,shuffle,text}){
 const find=q=>root.querySelector(q);
 const song=find('.song'),keys=[...root.querySelectorAll('.pitch-board [data-key]')],actions=find('.ear-tools');
 const flats={1:'レ♭',3:'ミ♭',6:'ソ♭',8:'ラ♭',10:'シ♭'};
 const dark=k=>!!flats[k],name=n=>notes[n]+' / '+letters[n];
 const memory=[],seen=new Set();
 let stack=[],target=-1,assisted=false,solved=false,mode='play',miss=-1;
 const progress=find('.ear-progress'),title=find('.ear-line h2'),label=find('.ear-line small');
 find('.ear-play').classList.add('key-trek');label.textContent='しろい ７おん ＋ くろい ５おん';
 song.innerHTML='<strong class="trekMain"></strong><small class="trekNote"></small><div class="perch161" role="group" aria-label="けんばんと おなじ おとの かいだん"></div>';
 const head=find('.trekMain'),note=find('.trekNote'),branch=find('.perch161');
 const flight=all.map(n=>{
   const s=document.createElement('i');
   s.setAttribute('role','button');s.tabIndex=0;s.setAttribute('aria-label',name(n));s.dataset.pitch=String(n);s.dataset.name=letters[n];
   s.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();if(mode==='play')press(n)}};
   s.onclick=e=>{if(mode==='play'&&!e.detail)press(n)};
   s.classList.toggle('dark',dark(n));s.style.setProperty('--rise',n);s.textContent=letters[n];branch.append(s);return s
 });
 // In free play the upper row is a second instrument. Slide across it
 // and compare the endpoints without a fast swipe launching twelve voices.
 let slide=null;
 const abortSlide=()=>finishSlide(true);
 function finishSlide(cancel=false){
   if(!slide)return;
   const {id,first,last,sounded,before}=slide;slide=null;
   removeEventListener('resize',abortSlide);
   removeEventListener('pagehide',abortSlide);
   document.removeEventListener('visibilitychange',abortSlide);
   if(branch.hasPointerCapture?.(id))branch.releasePointerCapture(id);
   branch.classList.remove('sliding163');
   if(cancel){
     if(branch.isConnected&&mode==='play'){
       stop();memory.length=0;memory.push(...before);draw()
     }
     return
   }
   if(mode!=='play'||first===last&&first===sounded)return;
   if(last!==sounded)sing([last],{reveal:true});
   memory.length=0;memory.push(first,last);draw()
 }
 branch.onpointerdown=e=>{
   if(mode!=='play'||shift||e.button!==0||slide||!e.isPrimary)return;
   const key=e.target.closest('[data-pitch]');if(!key)return;
   const n=Number(key.dataset.pitch);
   branch.setPointerCapture(e.pointerId);
   addEventListener('resize',abortSlide);
   addEventListener('pagehide',abortSlide);
   document.addEventListener('visibilitychange',abortSlide);
   slide={id:e.pointerId,before:memory.slice(),first:n,last:n,sounded:n,at:performance.now(),rects:flight.map(b=>b.getBoundingClientRect())};
   branch.classList.add('sliding163');press(n)
 };
 branch.onpointermove=e=>{
   if(!slide||slide.id!==e.pointerId||mode!=='play')return;
   const n=slide.rects.findIndex(r=>e.clientX>=r.left-2&&e.clientX<r.right+2);
   if(n<0||n===slide.last)return;
   slide.last=n;memory.length=0;memory.push(slide.first,n);
   const now=performance.now();
   if(now-slide.at>72){sing([n],{reveal:true});slide.at=now;slide.sounded=n}
   draw()
 };
 branch.onpointerup=e=>{if(e.pointerId===slide?.id)finishSlide()};
 branch.onpointercancel=branch.onlostpointercapture=e=>{if(e.pointerId===slide?.id)finishSlide(true)};
 function make(label,fn,kind=''){
   const b=Playroom.btn(actions,label,fn);
   b.type='button';b.className='trekButton '+kind;return b
 }
 actions.replaceChildren();
 const compare=make('２おんを くらべる',()=>{
   if(memory.length<2||mode!=='play')return;
   playSequence(memory.slice(),compare)
 },'pair');
 const aim=make('★ 12おんを さがす',()=>{
   finishSlide(true);cancelSequence();stop();miss=-1;
   if(mode==='play'||solved&&seen.size===12){
     mode='find';stack=shuffle(all.slice());seen.clear();next();return
   }
   if(solved)next();else{assisted=!assisted;draw()}
 },'aim');
 const replay=make('♪ おてほん',()=>{if(miss>=0&&!solved){sing([miss,target],{reveal:true});return}listen()},'example');
 const free=make('じゆうに ひく',()=>{
   cancelSequence();stop();mode='play';target=miss=-1;memory.length=0;seen.clear();solved=assisted=false;draw()
 },'freekeys');
 const scale=make('▷ ひとつずつ',()=>playSequence(all,scale),'allkeys');
 // Move the same interval to another starting key. The endpoints are drawn
 // on the same twelve steps as free play; there is no quiz or save write.
 let shift=null;
 const mirror=make('↗ まねる',()=>{
   finishSlide(true);cancelSequence();stop();
   if(shift&&!shift.won){
     shift.hint=!shift.hint;draw();return
   }
   const span=memory[1]-memory[0],old=shift?.base??memory[0];
   const lo=Math.max(0,-span),hi=Math.min(11,11-span);
   let base=old>=hi?lo:old+1;
   const length=hi-lo+1;
   if(length>3&&base===memory[0])base=base>=hi?lo:base+1;
   shift={base,span,target:base+span,picked:-1,hint:false,won:false};
   sing([base],{reveal:true});draw()
 },'mirror164');
 const back=make('↶ もとの ２おん',()=>{stop();shift=null;draw()},'back164');
 function drawShift(){
   const {base,span,target,picked,hint,won}=shift;
   const arrow=span>0?'→':'←',steps=Math.abs(span),show=hint||won;
   title.textContent=won?'おなじ はばで ひけたね！':'おなじ はばで うごこう';
   label.textContent='①から くろい キーも かぞえるよ';
   head.textContent=won?name(base)+'　→　'+name(target):name(base)+' から　'+arrow+' '+steps+'つ';
   note.textContent='おてほん　'+notes[memory[0]]+' → '+notes[memory[1]];
   progress.textContent='';branch.classList.add('fixed163');branch.setAttribute('aria-hidden','true');
   for(const b of [compare,aim,scale,replay,free])b.hidden=true;
   mirror.hidden=back.hidden=false;
   mirror.textContent=won?'べつの おとから →':hint?'しるしを かくす':'★ ヒント';
   mirror.setAttribute('aria-pressed',String(hint));
   for(let i=0;i<keys.length;i++){
     const first=i===base,last=i===target&&show,tryHere=i===picked&&!won;
     const middle=show&&(i-base)*(i-target)<0;
     const a=flight[i],key=keys[i];
     a.tabIndex=-1;a.removeAttribute('role');
     for(const k of [key,a]){
       k.classList.toggle('from162',first);k.classList.toggle('try164',tryHere)
     }
     a.classList.toggle('current',last);a.classList.toggle('between162',middle);
     a.textContent=first?'①':last?'②':tryHere?'？':middle?arrow:letters[i];
     key.classList.toggle('found161',last&&won);key.classList.toggle('to162',last);
     key.classList.toggle('ear-next160',last&&!won);
     key.setAttribute('aria-label',name(i)+(first?' はじめの おと':last?' つぎの おと':''))
   }
   text(won?steps+'つ はなれたね':picked>=0?name(picked)+' から　'+(picked<target?'→':'←')+' '+Math.abs(target-picked)+'つ':'①から '+arrow+' '+steps+'つ。したの けんばんを おそう')
 }
 let active=null,timer=0,observer=null;
 // Follow the existing audio engine's actual key highlights. Muted play uses one
 // cancellable clock and does not affect the child's last two notes or quiz.
 function cancelSequence(){
   if(!active)return;
   clearTimeout(timer);timer=0;
   observer?.disconnect();observer=null;
   document.removeEventListener('visibilitychange',interrupt);
   window.removeEventListener('pagehide',interrupt);
   active.textContent=active===compare?'２おんを くらべる':'▷ ひとつずつ';
   active.setAttribute('aria-pressed','false');active=null;
   for(const node of [...keys,...flight])node.classList.remove('voice162');
   root.querySelector('.key-trek')?.classList.remove('preview162')
 }
 function interrupt(){
   cancelSequence();stop();if(branch.isConnected)draw()
 }
 function playSequence(seq,button){
   finishSlide(true);const same=active===button;
   cancelSequence();stop();
   if(same){draw();return}
   active=button;button.textContent='■ とめる';button.setAttribute('aria-pressed','true');
   find('.key-trek').classList.add('preview162');
   for(const k of keys)k.classList.remove('from162','to162','found161');
   flight.forEach((bar,n)=>{
     bar.classList.remove('from162','current','between162');
     if(bar.textContent!==letters[n])bar.textContent=letters[n]
   });
   text('とちゅうで けんばんを おしても いいよ');
   const done=()=>{cancelSequence();if(branch.isConnected)draw()};
   let last=-1;
   function light(n,i){
     if(last>=0){keys[last].classList.remove('voice162');flight[last].classList.remove('voice162')}
     last=n;keys[n].classList.add('voice162');flight[n].classList.add('voice162');
     head.textContent=name(n);
     note.textContent=(i+1)+' / '+seq.length+'　'+(dark(n)?'くろい キー　'+flats[n]:'しろい キー')
   }
   function silent(){
     let i=0;
     function step(){
       if(!active)return;
       if(i===seq.length||!branch.isConnected||cur!=='ear'||document.hidden){done();return}
       light(seq[i],i);i++;timer=setTimeout(step,670)
     }
     step()
   }
   document.addEventListener('visibilitychange',interrupt);
   window.addEventListener('pagehide',interrupt);
   let cursor=0;
   observer=new MutationObserver(mutations=>{
     if(!branch.isConnected||!root.classList.contains('active')){cancelSequence();return}
     for(const {target:k,oldValue} of mutations)if(k.classList.contains('lit')&&!/\blit\b/.test(oldValue)&&Number(k.dataset.key)===seq[cursor]){
       light(seq[cursor],cursor);cursor++
     }
   });
   observer.observe(root,{attributes:true,attributeFilter:['class'],childList:true});
   if(earAudio()){
     observer.observe(find('.pitch-board'),{attributes:true,attributeFilter:['class'],attributeOldValue:true,subtree:true});
     sing(seq,{reveal:true,complete:done,fallback:silent})
   }else silent()
 }
 function showPair(){
   const [a,b]=memory;
   head.textContent=name(a)+'　→　'+name(b);
   const delta=b-a;
   note.textContent=delta===0?'おなじ たかさ':(delta>0?'↗ たかく':'↘ ひくく')+'　'+Math.abs(delta)+'つ うごいたよ';
   text('くろい けんばんも １つ と かぞえるよ')
 }
 function draw(){
   if(shift){drawShift();return}
   label.textContent='しろい ７おん ＋ くろい ５おん';
   back.hidden=true;aim.hidden=false;mirror.removeAttribute('aria-pressed');
   const delta=memory[1]-memory[0];
   mirror.hidden=mode!=='play'||memory.length!==2||!delta||Math.abs(delta)>10;
   if(!mirror.hidden)mirror.textContent=(delta>0?'↗ ':'↘ ')+Math.abs(delta)+'つを まねる';
   const training=mode==='find',complete=seen.size===12,mark=training?target:memory.at(-1);
   replay.textContent=training&&miss>=0&&!solved?'♪ きみ → おてほん':'♪ おてほん';
   const show=training&&(assisted||solved);
   const origin=training?(show&&!solved?miss:-1):memory.length===2?memory[0]:-1;
   const path=origin>=0&&origin!==mark;
   progress.textContent=training?seen.size+' / 12':'';
   title.textContent=training?'けんばんの ほしさがし':'かいだんを なぞってみよう';
   branch.classList.toggle('fixed163',training);
   if(branch.getAttribute('aria-hidden')!==String(training))branch.setAttribute('aria-hidden',String(training));
   compare.hidden=scale.hidden=training;
   compare.disabled=memory.length<2;
   free.hidden=!training;
   replay.hidden=!training||!earAudio()||solved;
   aim.textContent=!training?'★ 12おんを さがす':complete?'もう１しゅう':solved?'つぎの おと →':assisted?'しるしを かくす':'★ ヒント';
   aim.setAttribute('aria-pressed',String(training&&assisted&&!solved));
   keys.forEach((k,n)=>{
     k.classList.remove('try164');
     k.classList.toggle('ear-next160',show&&n===mark&&!solved);
     k.classList.toggle('found161',n===mark&&(solved||!training));
     k.classList.toggle('from162',path&&n===origin);
     k.classList.toggle('to162',path&&!training&&n===mark);
     k.setAttribute('aria-label',name(n)+(show&&n===mark&&!solved?' ほしの しるし':path&&n===origin?' はじめの おと':path&&n===mark?' つぎの おと':''))
   });
   for(let i=0;i<flight.length;i++){
     const a=flight[i];
     const tab=training?-1:0;if(a.tabIndex!==tab)a.tabIndex=tab;
     if(!training&&a.getAttribute('role')!=='button')a.setAttribute('role','button');
     if(training&&a.hasAttribute('role'))a.removeAttribute('role');
     a.classList.remove('try164');a.classList.toggle('visited',seen.has(i));
     a.classList.toggle('current',i===mark&&(!training||show));
     a.classList.toggle('from162',path&&i===origin);
     a.classList.toggle('between162',path&&(i-origin)*(i-mark)<0);
     const toRight=mark>origin;
     const glyph=path&&(i-origin)*(i-mark)<0?(toRight?'→':'←'):path&&i===origin?'①':path&&!training&&i===mark?'②':seen.has(i)?'✓':show&&mark===i?'★':letters[i];
     if(a.textContent!==glyph)a.textContent=glyph
   }
   if(training){
     head.textContent=complete?'12おん みつけたね！':show?name(mark):earAudio()?'どの おとかな？':'さっきの ★ は どこ？';
     note.textContent=show?(dark(mark)?'くろい キー　'+flats[mark]+' と おなじ おと':'しろい キー'):'ヒントで ほしが でるよ';
     text(complete?'ひとまわり できたね。じゆうに ひくのも いいね':solved?'みつけたね！　'+name(mark):assisted?'★ と おなじ けんばんを おそう':earAudio()?'もし きこえない ときは ★ ヒント':'わすれても ★ ヒントで みられるよ');
   }else{
     head.textContent=mark==null?'ゆびで おとの さんぽ':name(mark);
     note.textContent=mark==null?'ひくい　→　たかい':dark(mark)?flats[mark]+' と おなじ おと':'しろい けんばん';
     if(memory.length===2)showPair();else text(memory.length?'もうひとつ おしてみよう':'したの けんばんでも ひけるよ')
   }
 }
 function listen(){
   if(target<0||solved||mode!=='find')return;
   sing([target],{fallback:()=>{assisted=true;draw()}})
 }
 function next(){
   solved=false;miss=-1;target=stack.shift();assisted=!earAudio();draw();if(!assisted)listen()
 }
 function press(n){
   cancelSequence();
   if(shift){
     sing([n],{reveal:true});
     if(!shift.won){shift.picked=n;shift.won=n===shift.target}
     draw();return
   }
   if(mode==='play'){
     if(memory.length===2)memory.shift();memory.push(n);
     sing([n],{reveal:true});draw();return
   }
   if(solved){sing([n],{reveal:true});draw();return}
   if(n===target){
     solved=true;seen.add(n);sing([n],{reveal:true});draw()
   }else{
     miss=n;assisted=true;draw();
     const explain=()=>text(name(n)+'　'+(n<target?'みぎへ → ':'← ひだりへ ')+Math.abs(target-n)+'つ');
     sing([n,target],{reveal:true,complete:explain,fallback:explain});explain()
   }
 }
 draw();return {press}
}
