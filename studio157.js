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
 const moon='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M34 35A19 19 0 0 1 18 6a19 19 0 1 0 24 28q-4 1-8 1" fill="#b8a9f4" stroke="#452b74" stroke-width="3"/><path d="M33 4l3 8 7 2-7 3-3 8-3-8-7-3 7-2Z" fill="#664493"/></svg>';
 const hit='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 17V34Q24 47 44 34V17" fill="#fd6e64" stroke="#792e4f" stroke-width="3"/><path d="M7 22L17 36L25 24L33 36L41 22" fill="none" stroke="#fff5c4" stroke-width="4"/><ellipse cx="24" cy="16" rx="20" ry="8" fill="#ffe8b8" stroke="#812b4f" stroke-width="3"/></svg>';
 let mode='listen',writing=false,period=540,timer=0,playing=null,song='',pos=-1,round=0;
 const examples=[[1,1,0,1],[1,0,1,0],[1,0,0,1],[0,1,1,1],[1,0,1,1,0,1,0,1],[1,1,0,1,1,0,0,1]];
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
 let backup=null;
 const undo=add(edit,'↶ もどす',()=>{stop();if(backup){value().push(...backup);backup=null}else value().pop();draw()});
 const next=add(edit,'つぎへ →',()=>{stop();round=round===3?0:round===5?4:round+1;changeExample()},'next161');
 const again=add(edit,'はじめから',()=>{stop();backup=value().splice(0);draw()});
 const unfinished=new Map();
 function changeExample(){
   if(!next.hidden||!answers.length)unfinished.delete(pattern);else unfinished.set(pattern,answers);
   backup=null;pattern=examples[round];answers=unfinished.get(pattern)||[];draw()
 }
 function setType(custom){stop();backup=null;writing=custom;draw()}
 function track(name){
   song=name;plate.classList.toggle('onAir',!!song);
   hear.hidden=!song||mode==='listen';
   title.textContent=mode==='listen'?(song||'ほしのこの おんがくかい'):writing?'リズムを つくろう':'リズムを まねっこ';
   caption.textContent=mode==='listen'?(song?'♪ さいせいちゅう':musicEnabled()?'きょくを えらぼう':'おとなしで リズムを つくれるよ'):'たいこを タッチ！';
 }
 function draw(){
   const v=value(),full=v.length===limit(),wrong=writing?-1:v.findIndex((x,i)=>x!==pattern[i]);
   beatText.textContent=mode==='beat'?'ポン！':'たいこで あそぶ';
   beat.setAttribute('aria-label',mode==='beat'?'たいこを たたく':'たいこで あそぶ');
   if(mode!=='beat')return;
   title.textContent=writing?'リズムを つくろう':'リズムを まねっこ';
   copy.setAttribute('aria-pressed',!writing);make.setAttribute('aria-pressed',writing);line.hidden=writing;
   function fill(row,a,editable){
     const cells=row.lastElementChild;cells.replaceChildren();
     for(let i=0;i<limit();i++){
       const val=a[i],used=val!=null;
       const b=document.createElement(editable&&used?'button':'span');b.className='cue161';
       b.innerHTML=used?(val?hit:moon):'<i>'+(i+1)+'</i>';
       b.setAttribute('aria-label',(i+1)+'はくめ　'+(used?(val?'ポン':'おやすみ'):'これから')+(editable&&used?'　タッチで いれかえる':''));
       if(editable&&used)b.onclick=()=>{stop();a[i]=1-a[i];sound(a[i]);draw();cells.children[i].focus({preventScroll:true})};
       if(editable&&i===v.length)b.classList.add('pending');
       if(full&&i===wrong)b.classList.add('change');
       cells.append(b)
     }
   }
   if(!writing)fill(line,pattern,false);fill(mine,v,true);
   alternate.textContent=limit()===4?'８はくへ':'４はくへ';
   play.disabled=again.disabled=!v.length;undo.disabled=!v.length&&!backup;
   undo.textContent=backup?'↶ もとどおり':'↶ もどす';
   next.hidden=writing||!full||wrong>=0;
   copy.disabled=make.disabled=false;
   msg.textContent=writing?(v.length?'ならべた えを おすと かえられるよ':'ポン と おやすみ を すきな じゅんに'):(full?(wrong<0?'おなじ ならびに なったね！':(wrong+1)+'ばんめを くらべよう。えを おすと かわるよ'):'たいこで ポン。おつきさまは おやすみ');
   plate.classList.toggle('cheer',full&&wrong<0);
   caption.textContent=full?'えを タッチで いれかえ':v.length?v.length+' / '+limit()+' はく':'たいこを タッチ！';
 }
 function sound(on){
   plate.classList.toggle('knock',!!on);plate.classList.toggle('nap',!on);
   if(on&&musicEnabled())try{tone(385,110,.073,'triangle',.12)}catch{}
   if(!Feel.still()&&!PREF.calm){
     for(const [s,dy] of [['.stick-1>g',22],['.stick1>g',18],['.band-drum',5]]){
       const part=plate.querySelector(s);part.getAnimations?.().forEach(a=>a.cancel());
       if(on)part.animate?.([{transform:'translateY(0)'},{transform:'translateY('+dy+'px)',offset:.32},{transform:'translateY(0)'}],{duration:162,easing:'ease-out'})
     }
   }
 }
 function push(n){
   stop();const a=value();
   if(a.length>=limit()){
     sound(n);caption.textContent=n?'ポン！':'おやすみ';return
   }
   backup=null;a.push(n);sound(n);draw()
 }
 function stop(){
   clearTimeout(timer);timer=0;playing=null;pos=-1;
   for(const el of score.querySelectorAll('.sounding'))el.classList.remove('sounding');
   for(const b of [model,play,pulse]){
     b.textContent=b===pulse?'▶ ４はく × ４':'▷ きく';b.setAttribute('aria-pressed','false')
   }
   plate.classList.remove('knock','nap');
 }
 function run(which,bits){
   const same=playing===which;stop();if(same||!bits.length)return;
   end.click();playing=which;
   const b=which==='pulse'?pulse:which==='model'?model:play;
   b.textContent='■ とめる';b.setAttribute('aria-pressed','true');
   const cells=(which==='model'?line:mine).lastElementChild.children;
   const start=performance.now();
   function tick(){
     if(document.hidden||cur!=='uta'||mode!=='beat'){stop();return}
     if(pos!==-1)cells[pos]?.classList.remove('sounding');
     if(++pos===bits.length){stop();caption.textContent='おしまい。もういちど きけるよ';return}
     if(which!=='pulse')cells[pos]?.classList.add('sounding');
     caption.textContent=(which==='pulse'?pos%4+1:pos+1)+'　'+(bits[pos]?'ポン！':'おやすみ');
     sound(bits[pos]);timer=setTimeout(tick,Math.max(period*.65,start+(pos+1)*period-performance.now()))
   }
   tick()
 }
 function choose(next){
   if(mode==='sing'&&next!=='sing'&&($('#rec-btn').disabled||$('#rec-btn').classList.contains('recording'))){
     $('#rec-state').textContent='あかい ボタンで とめてから うつろう';return
   }
   if(mode==='sing'&&next!=='sing'&&$('#check-mic')?.dataset.busy)$('#check-mic').click();
   const arm=$('#song-arm');if(arm&&(arm.getAttribute('aria-pressed')==='true')!==(next==='sing'))arm.click();
   if(mode!==next&&next==='beat')end.click();
   stop();mode=next;stage.dataset.uta=mode;
   rec.hidden=mode!=='sing';plate.hidden=!rec.hidden;score.hidden=mode!=='beat';library.hidden=mode==='beat';
   for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.view157===mode);
   rest.hidden=pulse.hidden=tempo.hidden=mode!=='beat';track(song);
   plate.classList.remove('cheer');draw();stage.scrollTop=0;
   if(cur==='uta')try{localStorage.setItem('asobi-uta-view',mode)}catch{}
 }
 for(const [key,label] of [['listen','きく'],['beat','リズム'],['sing','うたう']]){
   const b=add(tabs,label,()=>choose(key));b.dataset.view157=key;
   b.innerHTML='<span aria-hidden="true">'+({listen:'♫',beat:'◉',sing:'♬'})[key]+'</span> '+label
 }
 beat.onclick=()=>{if(mode!=='beat'){choose('beat');return}push(1)};
 end.addEventListener('click',stop);$('#songs').addEventListener('click',stop,true);
 window.addEventListener('pagehide',stop);
 try{const saved=localStorage.getItem('asobi-uta-view');if(['listen','beat','sing'].includes(saved))mode=saved}catch{}
 return {enter:()=>choose(mode),stop,track,notice(t){if(mode==='listen')caption.textContent=t}}
})();