'use strict';
// A short turn at a time. The rhythm board never requests a microphone.
window.StudioBeat=(()=>{
 const $=q=>document.querySelector(q);
 const view=$('#scr-uta'),stage=view.querySelector('.uta-body'),rec=stage.querySelector('.uta-rec-sec');
 const library=rec.nextElementSibling,beat=$('#uta-beat'),end=$('#uta-end');
 const tabs=document.createElement('div');tabs.className='music-tabs';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','あそびかた');stage.before(tabs);
 const plate=document.createElement('section');plate.className='band161';
 const score=document.createElement('section');score.className='bar161';
 rec.after(plate,score);library.classList.add('records161');
 const add=(node,t,fn,cls)=>{const b=document.createElement('button');b.type='button';b.className=cls||'';b.textContent=t;b.onclick=fn;node.append(b);return b};
 const g=(side)=>'<g class="stick'+side+'" transform="translate('+(side===1?287:113)+' 167)"><g><path d="M0 0l'+(-side*29)+' -45" fill="none" stroke="#743b3b" stroke-width="12"/><path d="M0 0l'+(-side*29)+' -45" fill="none" stroke="#ffda9d" stroke-width="7"/><circle cx="'+(-side*29)+'" cy="-45" r="14" fill="#fe7064" stroke="#8c3152" stroke-width="3"/><circle cx="'+(-side*29-4)+'" cy="-49" r="5" fill="#ffd1ad"/><ellipse rx="18" ry="15" fill="#ffe175" stroke="#a74937" stroke-width="3"/></g></g>';
 const tinyStars=[[49,57,1],[335,88,.75],[306,32,.6],[87,118,.5],[102,31,.45],[36,151,.6],[367,142,.36]];
 const art='<svg class="band-art" viewBox="0 0 400 267" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+
 '<defs><linearGradient id="sun161" x2="0" y2="1"><stop stop-color="#fff68f"/><stop offset=".55" stop-color="#ffcf47"/><stop offset="1" stop-color="#ffa73b"/></linearGradient><linearGradient id="dr161" x2="0" y2="1"><stop stop-color="#ff8779"/><stop offset="1" stop-color="#ca425f"/></linearGradient></defs>'+
 '<path d="M72 0L0 208H175L132 0ZM268 0L225 208H400L328 0Z" fill="#fff9bd" opacity=".08"/><ellipse cx="200" cy="246" rx="115" ry="15" fill="#211947" opacity=".45"/>'+
 tinyStars.map(([x,y,r])=>'<path transform="translate('+x+' '+y+') scale('+r+')" d="M0-12Q1-2 10 0Q1 2 0 12Q-1 2-10 0Q-1-2 0-12" fill="#ffedb0"/>').join('')+
 '<g fill="none" stroke="#96efe6" stroke-width="5"><path d="M67 97V74L84 70V90M337 56V34L352 41"/><ellipse cx="60" cy="97" rx="7" ry="4" fill="#96efe6"/><ellipse cx="77" cy="91" rx="7" ry="4" fill="#96efe6"/><ellipse cx="330" cy="57" rx="7" ry="4" fill="#96efe6"/></g>'+
 '<g class="maestro"><path d="M116 118C111 -15 289 -15 284 118" fill="none" stroke="#242553" stroke-width="20"/><path d="M116 118C111 -15 289 -15 284 118" fill="none" stroke="#6adbd6" stroke-width="10"/>'+
 '<path d="M189 32Q200 13 211 32L237 75L287 83Q306 87 293 102L257 139L264 188Q266 209 247 199L200 177L153 199Q134 209 136 188L143 139L107 102Q94 87 113 83L163 75Z" fill="url(#sun161)" stroke="#67365b" stroke-width="5"/>'+
 '<path d="M166 86Q172 86 176 77L195 44" stroke="#fffbbb" stroke-width="8" fill="none"/>'+
 '<g fill="#fb9080"><ellipse cx="155" cy="134" rx="12" ry="7"/><ellipse cx="245" cy="134" rx="12" ry="7"/></g>'+
 '<g class="openEyes"><g fill="#39234d"><ellipse cx="170" cy="115" rx="9" ry="12"/><ellipse cx="230" cy="115" rx="9" ry="12"/></g><g fill="white"><circle cx="168" cy="111" r="3"/><circle cx="228" cy="111" r="3"/></g></g>'+
 '<path class="closedEyes" d="M160 118Q170 104 180 118M220 118Q230 104 240 118" stroke="#39234d" stroke-width="6" fill="none"/>'+
 '<path d="M188 132Q200 148 212 132" fill="#e87255" stroke="#39234d" stroke-width="5"/>'+
 '<g fill="#43cbc9" stroke="#273167" stroke-width="5"><rect x="99" y="94" width="29" height="49" rx="13"/><rect x="272" y="94" width="29" height="49" rx="13"/></g><path stroke="#b1fff8" stroke-width="4" d="M108 108V128M281 108V128"/></g>'+
 '<g class="band-drum"><path d="M107 190V226C107 261 293 261 293 226V190Z" fill="url(#dr161)" stroke="#5e2e55" stroke-width="5"/><path d="M113 201L141 240L167 213L199 246L231 213L259 240L287 201" fill="none" stroke="#ffe5a6" stroke-width="7"/><ellipse cx="200" cy="192" rx="96" ry="24" fill="#ffb147" stroke="#773857" stroke-width="4"/><ellipse cx="200" cy="186" rx="95" ry="22" fill="#fff3cc" stroke="#e99241" stroke-width="5"/><ellipse cx="200" cy="185" rx="58" ry="10" fill="#ffda99"/></g>'+
 g(-1)+g(1)+'<path class="impact" d="M74 178L50 163M71 199H40M326 178L350 163M329 199H360" fill="none" stroke="#ffe36d" stroke-width="7"/></svg>';
 plate.innerHTML='<div class="band-title"></div><div class="band-stage"></div><div class="band-caption" role="status"></div><div class="band-tools"></div>';
 const title=plate.querySelector('.band-title'),caption=plate.querySelector('.band-caption'),tools=plate.querySelector('.band-tools');
 beat.innerHTML=art+'<span>たいこで あそぶ</span>';plate.querySelector('.band-stage').append(beat);
 const beatText=beat.querySelector('span');
 const guide167=document.createElement('b');guide167.className='beatGuide167';guide167.hidden=true;beat.append(guide167);
 const moon='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M34 35A19 19 0 0 1 18 6a19 19 0 1 0 24 28q-4 1-8 1" fill="#b8a9f4" stroke="#452b74" stroke-width="3"/><path d="M33 4l3 8 7 2-7 3-3 8-3-8-7-3 7-2Z" fill="#664493"/></svg>';
 const hit='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 17V34Q24 47 44 34V17" fill="#fd6e64" stroke="#792e4f" stroke-width="3"/><path d="M7 22L17 36L25 24L33 36L41 22" fill="none" stroke="#fff5c4" stroke-width="4"/><ellipse cx="24" cy="16" rx="20" ry="8" fill="#ffe8b8" stroke="#812b4f" stroke-width="3"/></svg>';
 let mode='listen',writing=false,period=540,timer=0,playing=null,song='',pos=-1,round=0;
 const examples=[[1,1,0,1],[1,0,1,0],[1,0,0,1],[0,1,1,1],[1,0,1,1,0,1,0,1],[1,1,0,1,1,0,0,1],
   // Compare halves. An exact repeat, a shifted accent, then its reflection.
   [1,0,0,1,1,0,0,1],[1,1,0,0,0,1,1,0],[1,0,1,1,1,1,0,1]];
 let pattern=examples[0],answers=[],own=[];
 const value=()=>writing?own:answers;
 const limit=()=>writing?8:pattern.length;
 const rest=add(tools,'',()=>push(0),'rest161');rest.innerHTML=moon+'おやすみ';
 const tempo=add(tools,'ゆっくり',()=>{stop();period=period===540?840:540;tempo.textContent=period===540?'ゆっくり':'いつもの はやさ';tempo.setAttribute('aria-pressed',period===840)});
 const pulse=add(tools,'▶ ４はく × ４',()=>run('pulse',Array(16).fill(1)),'pulse158');
 const hear=add(tools,'■ きょくを とめる',()=>end.click(),'stopBand');
 score.innerHTML='<div class="switch161"></div><div class="example161"><div class="boardLabel">おてほん</div><div class="bars161"></div></div><div class="mine161"><div class="boardLabel">じぶん</div><div class="bars161"></div></div><p role="status"></p><div class="edit161"></div>';
 const sw=score.querySelector('.switch161'),line=score.querySelector('.example161'),mine=score.querySelector('.mine161'),msg=score.querySelector('p'),edit=score.querySelector('.edit161');
 const copy=add(sw,'まねっこ',()=>setType(false)),make=add(sw,'じぶんで つくる',()=>setType(true));
 const alternate=add(line.firstChild,'８はくへ',()=>{stop();round=pattern.length===4?4:0;changeExample()});
 const model=add(line.firstChild,'▷ きく',()=>run('model',pattern));
 const play=add(mine.firstChild,'▷ きく',()=>run('mine',value()));
 // Each example and the free composition have independent, bounded histories.
 const histories=new WeakMap();
 function history(){
   const a=value();
   if(!histories.has(a))histories.set(a,[]);
   return histories.get(a)
 }
 function remember(){
   const h=history();h.push(value().slice());if(h.length>20)h.shift()
 }
 const undo=add(edit,'↶ もどす',()=>{
   stop();const a=value(),prev=history().pop();
   if(prev)a.splice(0,a.length,...prev);else a.pop();draw()
 });
 const next=add(edit,'つぎへ →',()=>{stop();round=round===3?0:round===examples.length-1?4:round+1;changeExample()},'next161');
 const again=add(edit,'はじめから',()=>{stop();remember();value().length=0;draw()});
 // In the child's score, touch any empty beat or paint across the bar.
 // An unplayed space is a rest. A stroke is always one reversible edit.
 const chorus=add(mine.firstChild,'１〜４を くりかえす',()=>{
   stop();if(!writing||!own.length)return;
   remember();const first=Array.from({length:4},(_,i)=>own[i]||0);
   own.splice(0,own.length,...first,...first);draw();Feel.playTouch('place');
   caption.textContent='おなじ リズムが ２かい！'
 },'loop164');
 chorus.remove();
 const bars=mine.lastElementChild;
 let brushing=false;
 const cancelPaint=Feel.carry(bars,'button',b=>{
   if(!writing||mode!=='beat')return null;
   const cells=[...bars.children],bounds=cells.map(x=>x.getBoundingClientRect());
   const start=cells.indexOf(b),saved=own.slice(),bit=saved[start]?0:1;
   let previous=start,last=-1;
   stop();brushing=true;bars.classList.add('painting164');
   function mark(i){
     if(i<0||last===i)return;
     for(let k=Math.min(i,previous);k<=Math.max(i,previous);k++){
       while(own.length<=k)own.push(0);
       own[k]=bit
     }
     bars.children[last]?.classList.remove('brush164');
     cells[i].classList.add('brush164');
     last=previous=i;draw();sound(bit)
   }
   mark(start);
   return {
     move(e){mark(bounds.findIndex(r=>e.clientX>=r.left-3&&e.clientX<r.right+3&&e.clientY>=r.top-8&&e.clientY<=r.bottom+8))},
     stop(e){
       brushing=false;bars.classList.remove('painting164');cells[last]?.classList.remove('brush164');
       if(!e||mode!=='beat'||!writing)own.splice(0,own.length,...saved);
       else{
         const h=history();h.push(saved);if(h.length>20)h.shift()
       }
       draw()
     }
   }
 });
 const unfinished=new Map();
 function changeExample(){
   if(!next.hidden||!answers.length)unfinished.delete(pattern);else unfinished.set(pattern,answers);
   pattern=examples[round];answers=unfinished.get(pattern)||[];draw()
 }
 function setType(custom){stop();writing=custom;draw()}
 function track(name){
   song=name;plate.classList.toggle('onAir',!!song);
   hear.hidden=!song||mode==='listen';
   title.textContent=mode==='listen'?(song||'ほしのこの おんがくかい'):writing?'リズムを つくろう':'リズムを まねっこ';
   caption.textContent=mode==='listen'?(song?'♪ さいせいちゅう':musicEnabled()?'きょくを えらぼう':'おとなしで リズムを つくれるよ'):'たいこを タッチ！';
 }
 function draw(){
   score.classList.toggle('composer164',writing);
   if(writing&&!chorus.parentElement)play.before(chorus);else if(!writing&&chorus.parentElement)chorus.remove();
   chorus.disabled=!own.length;
   const v=value(),full=v.length===limit(),wrong=writing?-1:v.findIndex((x,i)=>x!==pattern[i]);
   beatText.textContent=mode==='beat'?'ポン！':'たいこで あそぶ';
   beat.setAttribute('aria-label',mode==='beat'?'たいこを たたく':'たいこで あそぶ');
   if(mode!=='beat')return;
   title.textContent=writing?'リズムを つくろう':'リズムを まねっこ';
   copy.setAttribute('aria-pressed',!writing);make.setAttribute('aria-pressed',writing);line.hidden=writing;
   const fixing=full&&wrong>=0;
   const slot=fixing?wrong:v.length;
   score.classList.toggle('fix163',fixing);
   score.classList.toggle('done163',!writing&&full&&wrong<0);
   score.classList.toggle('long163',limit()===8);
   function fill(row,a,editable){
     const cells=row.lastElementChild;
     while(cells.children.length>limit())cells.lastElementChild.remove();
     for(let i=0;i<limit();i++){
       const val=a[i],used=val!=null;
       const tag=editable&&(writing||used)?'button':'span';
       let b=cells.children[i];
       if(b?.localName!==tag){
         const node=document.createElement(tag);node.className='cue161';
         if(b)b.replaceWith(node);else cells.append(node);
         b=node;
         if(tag==='button'){
           b.type='button';
           b.onclick=()=>{
             stop();remember();const seq=value();
             while(seq.length<=i)seq.push(0);
             seq[i]=1-seq[i];sound(seq[i]);draw()
           }
         }else b.setAttribute('role','img')
       }
       const kind=used?(val?'hit':'rest'):'empty';
       if(kind!==b.dataset.kind){
         b.dataset.kind=kind;
         b.innerHTML=used?(val?hit:moon):'<i>'+(i+1)+'</i>';
         b.setAttribute('aria-label',(i+1)+'はくめ　'+(used?(val?'ポン':'おやすみ'):'これから')+(editable&&used?'　タッチで いれかえる':''))
       }
       b.classList.toggle('pending',editable&&i===v.length);
       b.classList.toggle('guide162',!editable&&i===slot);
       b.classList.toggle('hint163',editable&&!writing&&!used&&i===slot);
       if(b.dataset.kind==='empty'){
         const sign=!writing&&i===slot?pattern[slot]?'drum':'moon':'none';
         if(b.dataset.hint!==sign){
           b.dataset.hint=sign;b.innerHTML=sign==='none'?'<i>'+(i+1)+'</i>':sign==='drum'?hit:moon;
           b.setAttribute('aria-label',(i+1)+'はくめ　'+(writing?'タッチで ポン':sign==='none'?'これから':sign==='drum'?'たいこを タッチ':'おつきさまを タッチ'))
         }
       }
       b.classList.toggle('agrees162',editable&&!writing&&used&&val===pattern[i]);
       b.classList.toggle('change',full&&i===wrong)
     }
   }
   if(!writing)fill(line,pattern,false);fill(mine,v,true);
   alternate.textContent=limit()===4?'８はくへ':'４はくへ';
   play.disabled=again.disabled=!v.length;undo.disabled=!v.length&&!history().length;
   undo.textContent=!v.length&&history().length?'↶ もとどおり':'↶ もどす';
   next.hidden=writing||!full||wrong>=0;
   copy.disabled=make.disabled=false;
   const cue=writing?null:(pattern[slot]??null);
   beat.classList.toggle('prompt162',cue===1);rest.classList.toggle('prompt162',cue===0);
   msg.textContent=writing?(v.length?'ポンを なぞると おやすみ。もういちどで ポン！':'すきな ところを タッチ。なぞって つなげよう'):(full?(wrong<0?'おなじ ならびに なったね！':(wrong+1)+'ばんめを くらべよう。えを おすと かわるよ'):'たいこで ポン。おつきさまは おやすみ');
   plate.classList.toggle('cheer',full&&wrong<0);
   caption.textContent=fixing?(wrong+1)+'はくめに '+(cue?'ポン！':'おやすみ'):full?'えを タッチで いれかえ':writing?v.length+' / 8 はく':(v.length+1)+' はくめ　'+(cue?'たいこを タッチ！':'おつきさまを タッチ！');
 }
 // Same 73 ms drum as before, on the instrument bus. UI-sound preferences are independent.
 const beats=new Set();
 function drum(c,t){
   const o=c.createOscillator(),g=c.createGain();o.type='triangle';
   o.frequency.setValueAtTime(385,t);o.frequency.exponentialRampToValueAtTime(110,t+.073);
   g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+.073);
   o.connect(g);g.connect(Feel.output(c));o.onended=()=>{beats.delete(o);g.disconnect()};
   o.start(t);o.stop(t+.123);beats.add(o)
 }
 function sound(on,scheduled=false){
   plate.classList.toggle('knock',!!on);plate.classList.toggle('nap',!on);
   if(on&&!scheduled&&musicEnabled())try{const c=ac();drum(c,c.currentTime)}catch{}
   if(!Feel.still()&&!PREF.calm&&!Feel.light()){
     for(const [s,dy] of [['.stick-1>g',22],['.stick1>g',18],['.band-drum',5]]){
       const part=plate.querySelector(s);part.getAnimations?.().forEach(a=>a.cancel());
       if(on)part.animate?.([{transform:'translateY(0)'},{transform:'translateY('+dy+'px)',offset:.32},{transform:'translateY(0)'}],{duration:162,easing:'ease-out'})
     }
   }
 }
 function push(n){
   stop();const a=value();
   if(a.length>=limit()){
     const i=writing?-1:a.findIndex((val,k)=>val!==pattern[k]);
     if(i>=0){
       if(a[i]!==n){remember();a[i]=n}
       sound(n);draw();return
     }
     sound(n);caption.textContent=n?'ポン！':'おやすみ';return
   }
   remember();a.push(n);sound(n);draw()
 }
 function stop(){
   if(brushing)cancelPaint();
   const running=playing!==null;
   clearTimeout(timer);timer=0;playing=null;pos=-1;guide167.hidden=true;beat.classList.remove('pulse167');
   for(const o of beats){try{o.stop()}catch{}}
   beats.clear();
   for(const el of score.querySelectorAll('.sounding'))el.classList.remove('sounding');
   plate.classList.remove('knock','nap','running162');
   score.classList.remove('running162');
   if(!running&&model.hasAttribute('aria-pressed'))return;
   for(const b of [model,play,pulse]){
     b.textContent=b===pulse?'▶ ４はく × ４':musicEnabled()?'▷ きく':'▷ みる';b.setAttribute('aria-pressed','false')
   }
   if(running&&mode==='beat')draw()
 }
 function run(which,bits){
   const same=playing===which;stop();if(same||!bits.length)return;
   end.click();playing=which;
   const b=which==='pulse'?pulse:which==='model'?model:play;
   b.textContent='■ とめる';b.setAttribute('aria-pressed','true');
   const cells=(which==='model'?line:mine).lastElementChild.children;
   // Audio runs on its own clock. Visual ticks use absolute deadlines and skip stale
   // positions after a blocked frame instead of replaying a burst of missed taps.
   let scheduled=false,start=performance.now();
   if(musicEnabled())try{
     const c=ac();
     if(c.state==='running'){
       const t=c.currentTime+.024;start=performance.now()+24;
       bits.forEach((on,i)=>{if(on)drum(c,t+i*period/1000)});
       scheduled=true
     }
   }catch{for(const o of beats){try{o.stop()}catch{}}beats.clear()}
   plate.classList.add('running162');score.classList.add('running162');
   function tick(){
     if(document.hidden||cur!=='uta'||mode!=='beat'){stop();return}
     if(pos!==-1)cells[pos]?.classList.remove('sounding');
     pos=Math.max(pos+1,Math.floor((performance.now()-start)/period));
     if(pos>=bits.length){stop();caption.textContent='おしまい。もういちど できるよ';return}
     if(which!=='pulse')cells[pos]?.classList.add('sounding');
     caption.textContent=(which==='pulse'?pos%4+1:pos+1)+'　'+(bits[pos]?'ポン！':'おやすみ');
     guide167.hidden=false;guide167.textContent=pos+1<bits.length?'つぎ '+(bits[pos+1]?'● ポン':'☾ おやすみ'):'ここまで';
     beat.classList.toggle('pulse167',!!bits[pos]);
     if(!PREF.calm&&!Feel.still()&&bits[pos])beat.querySelector('svg')?.animate?.([{transform:'translateY(-4px)'},{transform:'translateY(3px)'},{transform:'none'}],{duration:Math.min(period*.65,230)});
     sound(bits[pos],scheduled);timer=setTimeout(tick,Math.max(0,start+(pos+1)*period-performance.now()))
   }
   if(scheduled)timer=setTimeout(tick,24);else tick()
 }
 // Original record sleeves; a picture stays with its title even if the playlist is reordered.
 // Build the 11 picture descriptions once, and mount them as vectors in the same page.
   const eyes=(x,y)=>'<g transform="translate('+x+' '+y+')" fill="#332843" stroke="none"><circle cx="-7" cy="-1" r="2.1"/><circle cx="7" cy="-1" r="2.1"/><path d="M-3 2Q0 6 3 2" fill="none" stroke="#332843" stroke-width="2"/></g>';
   const covers={
    'きらきらぼし':'<path d="M32 5L40 21L58 24L45 37L48 55L32 47L16 55L19 37L6 24L24 21Z" fill="#ffd154"/><path d="M28 21L32 13" stroke="white" stroke-width="4"/>'+eyes(32,33),
    'よろこびのうた':'<g fill="none" stroke-width="7"><path stroke="#ec5966" d="M8 43A24 25 0 0 1 56 43"/><path stroke="#ffc653" d="M14 43A18 19 0 0 1 50 43"/><path stroke="#32baa8" d="M20 43A12 13 0 0 1 44 43"/></g><path fill="#fff" d="M6 48Q4 42 10 41Q14 32 22 41Q30 42 27 51H8ZM38 51Q35 43 42 42Q46 34 54 41Q62 42 59 51Z"/>',
    'かえるのうた':'<path fill="#91d578" d="M14 26C5 4 29 6 30 18H34C40 4 60 11 50 26Q71 54 32 55Q-7 54 14 26Z"/><ellipse cx="32" cy="43" rx="18" ry="10" fill="#fff5cb" stroke="none"/><path d="M21 39Q32 49 43 39" fill="none"/><g fill="#332843" stroke="white" stroke-width="4"><circle cx="21" cy="20" r="6"/><circle cx="43" cy="20" r="6"/></g>',
    'メリーさんのひつじ':'<path d="M13 31Q0 24 12 17Q9 7 23 10Q33 0 41 10Q54 5 52 18Q64 23 52 31Q64 45 51 46Q51 56 41 54Q34 63 23 54Q11 57 12 46Q2 45 13 31Z" fill="white"/><path fill="#c58758" d="M22 23Q5 23 8 35L19 32Q14 51 32 51Q49 51 45 32L56 35Q57 24 44 23L39 19Q30 26 22 23Z"/>'+eyes(32,35),
    'エリーゼのために':'<rect x="6" y="20" width="52" height="35" rx="5" fill="#fff6e0"/><path d="M8 23L32 42L56 23M7 53L25 37M39 37L57 53" fill="none"/><path d="M33 40C16 27 13 19 21 14Q28 10 33 18Q39 7 47 16Q53 24 33 40Z" fill="#ef7796"/>',
    'トルコこうしんきょく':'<path fill="#ed6460" d="M10 30V50Q30 63 54 50V30Z"/><path d="M11 35L19 51L30 39L43 52L53 35" stroke="#ffde75" stroke-width="4" fill="none"/><ellipse cx="32" cy="28" rx="22" ry="8" fill="#fff2cf"/><path d="M6 7L25 25M58 7L39 25" fill="none" stroke-width="4"/><g fill="#edba78"><circle cx="25" cy="25" r="4"/><circle cx="39" cy="25" r="4"/></g>',
    'パターン1':'<path fill="#77bd75" d="M10 46Q2 14 52 9Q56 55 16 50Z"/><path fill="none" d="M6 57L42 21M24 39L23 28M31 31L41 33"/><path fill="#ffca65" d="M38 46Q48 43 50 55Q40 58 38 46Z"/>',
    'パターン2':'<g transform="rotate(-21 33 34)" fill="#53c2c9"><path d="M7 27Q17 23 24 32L34 30Q37 14 44 19L53 27L43 49Q13 51 8 40Z"/><path fill="white" d="M8 40Q15 45 46 42L43 49Q6 55 8 40Z"/><path d="M18 28L18 19L27 25L36 19L36 29L27 25Z" fill="#e97495"/></g><path d="M42 7L43 13M50 15L56 11" stroke="#ac5e20"/>',
    'パターン3':'<path d="M12 53L21 9M6 54H26" fill="none" stroke-width="4"/><path fill="#fff" d="M21 10Q35 4 43 13Q50 17 59 15L53 40Q43 42 35 36Q27 30 16 35Z"/><path fill="#343653" stroke="none" d="M21 11L33 10L30 22H19ZM30 22L42 26L39 37L28 33ZM45 15L57 17L54 28L42 26Z"/><path d="M12 19H6M9 29H4" stroke="#de7533"/>',
    'パターン4':'<path d="M32 7V42H10Z" fill="#fdf6d5"/><path d="M37 15L55 40H37Z" fill="#72cbe5"/><path d="M5 43H59L48 55H17Z" fill="#ff726a"/><path d="M4 57Q10 50 18 57Q24 63 32 57Q39 51 46 57Q53 63 60 57" stroke="#337bb0" stroke-width="4" fill="none"/>',
    'パターン5':'<circle cx="36" cy="29" r="22" fill="#ff8976"/><path fill="#ffde6b" d="M17 18Q34 32 49 11Q26 36 52 42Q27 36 27 49Q27 32 17 18Z"/><path d="M12 57H49M7 38L12 45M7 51L11 52" fill="none" stroke="#538ab0"/>'
   };
 function cover(name){
   const graphic=Object.prototype.hasOwnProperty.call(covers,name)?covers[name]:'<path d="M24 46V18L48 12V39" fill="none" stroke-width="5"/><ellipse cx="17" cy="47" rx="8" ry="6" fill="#45b9c2"/><ellipse cx="42" cy="40" rx="8" ry="6" fill="#fc8d91"/>';
   const sleeve=document.createElement('template');
   sleeve.innerHTML='<svg class="song-disc" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#302d50" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+graphic+'</svg>';
   return sleeve.content.firstElementChild
 }
 // A family of voice controls. The same drawing is used on welcome and recording screens.
 const controls164=[
   '<circle cx="24" cy="24" r="19" fill="#ffcd65"/><path d="M14 21q3-6 6 0M28 21q3-6 6 0M17 28q7 10 14 0" fill="none"/>',
   '<path d="M18 32C35 35 21 7 35 5C48 4 50 29 34 37Q26 42 18 32Z" fill="#d18557"/><path d="M7 22Q8 15 15 15Q9 3 22 11Q25 4 30 9L29 20Q37 25 29 38Q23 45 12 41L4 34L8 31Q1 27 7 22Z" fill="#efb27c"/><path d="M13 24l1 0M7 36L2 37M28 40L24 44"/>',
   '<path d="M13 33L10 40M28 33L33 40" stroke-width="6"/><path d="M5 29Q0 14 15 14Q22 9 31 16L38 28Q24 36 5 29Z" fill="#76d19d"/><path d="M10 31Q11 26 18 25L17 14M18 25L26 29L32 23"/><circle cx="37" cy="21" r="8" fill="#8ae3ae"/><path d="M39 19h.3"/>',
   '<path d="M3 39L19 9L31 25L36 17L46 39Z" fill="#81bdd9"/><path d="M12 22L19 9L28 21L22 20L18 24L15 21Z" fill="#fff"/><path d="M31 6Q40 7 42 13M33 1Q43 2 47 9" fill="none"/>',
   '<path d="M24 5V13M4 22V30M44 22V30"/><circle cx="24" cy="6" r="4" fill="#fd8688"/><rect x="7" y="12" width="34" height="29" rx="9" fill="#8aace5"/><rect x="12" y="18" width="24" height="13" rx="5" fill="#353257"/><path d="M18 23V26M30 23V26M21 35H27" stroke="white"/>',
   '<rect x="5" y="5" width="38" height="38" rx="13" fill="#485889"/><rect x="16" y="16" width="16" height="16" rx="3" fill="white" stroke="none"/>'
 ];
 $('#fx-row').querySelectorAll('.ico').forEach((slot,i)=>{
    if(controls164[i])slot.innerHTML='<svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="#352d52" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">'+controls164[i]+'</svg>'
 });
 function choose(next){
   if(mode==='sing'&&next!=='sing'&&($('#rec-btn').disabled||$('#rec-btn').classList.contains('recording'))){
     $('#rec-state').textContent='あかい ボタンで とめてから うつろう';return
   }
   if(mode==='sing'&&next!=='sing')UT.stopAll();
   if(mode==='sing'&&next!=='sing'&&$('#check-mic')?.dataset.busy)$('#check-mic').click();
   const arm=$('#song-arm');if(arm&&(arm.getAttribute('aria-pressed')==='true')!==(next==='sing'))arm.click();
   if(mode!==next&&next==='beat')end.click();
   stop();mode=next;stage.dataset.uta=mode;
   UT.prepareTab(mode);
   model.textContent=play.textContent=musicEnabled()?'▷ きく':'▷ みる';
   rec.hidden=mode!=='sing';plate.hidden=!rec.hidden;score.hidden=mode!=='beat';library.hidden=mode==='beat';
   for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.view157===mode);
   rest.hidden=pulse.hidden=tempo.hidden=mode!=='beat';track(song);
   plate.classList.remove('cheer');draw();Feel.rewind(stage);
   if(cur==='uta')try{localStorage.setItem('asobi-uta-view',mode)}catch{}
 }
 for(const [key,label] of [['listen','きく'],['beat','リズム'],['sing','うたう']]){
   const b=add(tabs,label,()=>choose(key));b.dataset.view157=key;
   b.innerHTML='<span aria-hidden="true">'+({listen:'♫',beat:'◉',sing:'♬'})[key]+'</span> '+label
 }
 beat.onclick=()=>{if(mode!=='beat'){choose('beat');return}push(1)};
 end.addEventListener('click',stop);$('#songs').addEventListener('click',stop,true);
 window.addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&(playing||beats.size))stop()});
 try{const saved=localStorage.getItem('asobi-uta-view');if(['listen','beat','sing'].includes(saved))mode=saved}catch{}
 return {enter:()=>choose(mode),stop,track,cover,notice(t){if(mode==='listen')caption.textContent=t}}
})();
