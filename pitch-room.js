/* A separate practice pass, with no changes to the five quiz results. */
'use strict';
window.PitchRoom=function({root,notes,letters,all,sing,stop,shuffle,text}){
 const find=q=>root.querySelector(q);
 const sky=find('.sky'),song=find('.song'),keys=[...root.querySelectorAll('.pitch-board [data-key]')],actions=find('.ear-tools');
 const flats={1:'レ♭',3:'ミ♭',6:'ソ♭',8:'ラ♭',10:'シ♭'};
 const dark=k=>!!flats[k],name=n=>notes[n]+' / '+letters[n];
 const memory=[],seen=new Set();
 let stack=[],target=-1,assisted=false,solved=false,mode='play';
 const progress=find('.ear-progress'),title=find('.ear-line h2'),label=find('.ear-line small');
 find('.ear-play').classList.add('key-trek');label.textContent='しろい ７おん ＋ くろい ５おん';
 song.innerHTML='<strong class="trekMain"></strong><small class="trekNote"></small><div class="perch161" aria-hidden="true"></div>';
 const head=find('.trekMain'),note=find('.trekNote'),branch=find('.perch161');
 const flight=all.map(n=>{
   const s=document.createElement('i');
   s.classList.toggle('dark',dark(n));s.style.setProperty('--rise',n);s.textContent=letters[n];branch.append(s);return s
 });
 function make(label,fn,kind=''){
   const b=Playroom.btn(actions,label,fn);
   b.type='button';b.className='trekButton '+kind;return b
 }
 actions.replaceChildren();
 const compare=make('２おんを くらべる',()=>{
   if(memory.length<2||mode!=='play')return;
   sing(memory,{reveal:true});showPair();
 },'pair');
 const aim=make('★ 12おんを さがす',()=>{
   stop();
   if(mode==='play'||solved&&seen.size===12){
     mode='find';stack=shuffle(all.slice());seen.clear();next();return
   }
   if(solved)next();else{assisted=!assisted;draw()}
 },'aim');
 const replay=make('♪ おてほん',listen,'example');
 const free=make('じゆうに ひく',()=>{
   stop();mode='play';target=-1;memory.length=0;seen.clear();solved=assisted=false;draw()
 },'freekeys');
 const scale=make('▷ ひとつずつ',()=>{
   if(root.classList.contains('singing')){stop();scale.textContent='▷ ひとつずつ';return}
   sing(all,{reveal:true,complete:()=>scale.textContent='▷ ひとつずつ'});
   if(earAudio())scale.textContent='■ とめる';
   else{head.textContent='ひくい　→　たかい';note.textContent='おしながら なまえを みてね';text('ドから シまで　けんばんを おそう')}
 },'allkeys');
 function showPair(){
   const [a,b]=memory;
   head.textContent=name(a)+'　→　'+name(b);
   const delta=b-a;
   note.textContent=delta===0?'おなじ たかさ':(delta>0?'↗ たかく':'↘ ひくく')+'　'+Math.abs(delta)+'つ となり';
   text('くろい けんばんも １つ と かぞえるよ')
 }
 function draw(){
   const training=mode==='find',complete=seen.size===12,mark=training?target:memory.at(-1);
   const show=training&&(assisted||solved);
   progress.textContent=training?seen.size+' / 12':'';
   title.textContent=training?'けんばんの ほしさがし':'すきな けんばんを おそう';
   compare.hidden=scale.hidden=training;
   compare.disabled=memory.length<2;
   free.hidden=!training;
   replay.hidden=!training||!earAudio()||solved;
   aim.textContent=!training?'★ 12おんを さがす':complete?'もう１しゅう':solved?'つぎの おと →':assisted?'しるしを かくす':'★ ヒント';
   aim.setAttribute('aria-pressed',String(training&&assisted&&!solved));
   keys.forEach((k,n)=>{
     k.classList.toggle('ear-next160',show&&n===mark&&!solved);
     k.classList.toggle('found161',n===mark&&(solved||!training));
     k.setAttribute('aria-label',name(n)+(show&&n===mark&&!solved?' ほしの しるし':''))
   });
   for(let i=0;i<flight.length;i++){
     const a=flight[i];a.classList.toggle('visited',seen.has(i));
     a.classList.toggle('current',i===mark&&(!training||show));
     a.textContent=seen.has(i)?'✓':show&&mark===i?'★':letters[i]
   }
   if(training){
     head.textContent=complete?'12おん みつけたね！':show?name(mark):earAudio()?'どの おとかな？':'さっきの ★ は どこ？';
     note.textContent=show?(dark(mark)?'くろい キー　'+flats[mark]+' と おなじ おと':'しろい キー'):'ヒントで ほしが でるよ';
     text(complete?'ひとまわり できたね。じゆうに ひくのも いいね':solved?'みつけたね！　'+name(mark):assisted?'★ と おなじ けんばんを おそう':earAudio()?'もし きこえない ときは ★ ヒント':'わすれても ★ ヒントで みられるよ');
   }else{
     head.textContent=mark==null?'ふたつ おしてみよう':name(mark);
     note.textContent=mark==null?'ひくい　→　たかい':dark(mark)?flats[mark]+' と おなじ おと':'しろい けんばん';
     if(memory.length===2)showPair();else text(memory.length?'もうひとつ おしてみよう':'ドレミ と ABC の なまえを みよう')
   }
 }
 function listen(){
   if(target<0||solved||mode!=='find')return;
   sing([target],{fallback:()=>{assisted=true;draw()}})
 }
 function next(){
   solved=false;target=stack.shift();assisted=!earAudio();draw();if(!assisted)listen()
 }
 function press(n){
   scale.textContent='▷ ひとつずつ';
   if(mode==='play'){
     if(memory.length===2)memory.shift();memory.push(n);
     sing([n],{reveal:true});draw();return
   }
   if(solved){sing([n],{reveal:true});draw();return}
   if(n===target){
     solved=true;seen.add(n);sing([n],{reveal:true});draw()
   }else{
     assisted=true;draw();
     const explain=()=>text(name(n)+' は '+(n<target?'ひくいよ　みぎへ →':'たかいよ　← ひだりへ'));
     sing([n,target],{reveal:true,complete:explain,fallback:explain});explain()
   }
 }
 draw();return {press}
}