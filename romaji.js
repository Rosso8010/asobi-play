/* 星の子の空の郵便局。入門は五十音、あとは手紙一枚ごとに短い区切り。 */
(function(root){
'use strict';
const syllables=Object.create(null);
for(const [kana,latin] of [
 ['あいうえお','A I U E O'],['かきくけこ','KA KI KU KE KO'],['さしすせそ','SA SHI/SI SU SE SO'],
 ['たちつてと','TA CHI/TI TSU/TU TE TO'],['なにぬねの','NA NI NU NE NO'],['はひふへほ','HA HI FU/HU HE HO'],
 ['まみむめも','MA MI MU ME MO'],['やゆよ','YA YU YO'],['らりるれろ','RA RI RU RE RO'],['わを','WA WO'],
 ['がぎぐげご','GA GI GU GE GO'],['ざじずぜぞ','ZA JI/ZI ZU ZE ZO'],['だぢづでど','DA DI DU DE DO'],
 ['ばびぶべぼ','BA BI BU BE BO'],['ぱぴぷぺぽ','PA PI PU PE PO'],
 ['ゃゅょ','XYA/LYA XYU/LYU XYO/LYO'],['ぁぃぅぇぉ','XA/LA XI/LI XU/LU XE/LE XO/LO']
])latin.split(' ').forEach((v,i)=>syllables[kana[i]]=v.split('/'));
for(const [k,v] of Object.entries({き:'KY',し:'SH/SY',ち:'CH/TY/CY',に:'NY',ひ:'HY',み:'MY',り:'RY',ぎ:'GY',じ:'J/JY/ZY',ぢ:'DY',び:'BY',ぴ:'PY'})){
 [...'ゃゅょ'].forEach((small,i)=>{syllables[k+small]=v.split('/').map(s=>s+'AUO'[i])})
}
// Keep correlated spellings together. e.g. CHI can be preceded by a C, TI by a T.
// A single N before an N vowel-row, vowel or Y would produce the wrong kana.
function compile(word){
 const kana=[],parts=[];
 for(let i=0;i<word.length;i++){
   const a=word[i],pair=word.slice(i,i+2);
   if(a==='っ'){
     kana.push(a);parts.push(null);continue
   }
   if(a==='ん'){
     kana.push(a);parts.push(!word[i+1]||'あいうえおなにぬねのやゆよん'.includes(word[i+1])?['NN','XN']:['N','NN','XN']);continue
   }
   const part=syllables[pair]?pair:a;
   if(!syllables[part])throw Error('Missing practice kana '+a);
   kana.push(part);parts.push(syllables[part]);i+=part.length-1
 }
 let paths=[[]];
 for(let i=0;i<parts.length;i++){
   const aliases=parts[i],variants=[];
   if(aliases)aliases.forEach(t=>variants.push([t]));
   else{
     const after=parts[++i];if(!after)throw Error('Small tsu needs a next sound');
     for(const t of after){
       if(!/^[AEIOUN]/.test(t))variants.push([t[0],t]);
       for(const s of ['XTU','LTU','XTSU','LTSU'])variants.push([s,t])
     }
   }
   paths=paths.flatMap(prior=>variants.map(v=>prior.concat(v)))
 }
 return {word,kana,paths:paths.map(parts=>({parts,keys:parts.join('')}))}
}
function follow(compiled,prefix){
 const matches=compiled.paths.filter(p=>p.keys.startsWith(prefix));
 if(!matches.length)return null;
 const route=matches[0],done=route.keys===prefix;
 let offset=0,index=0;
 while(index<route.parts.length&&offset+route.parts[index].length<=prefix.length)offset+=route.parts[index++].length;
 const next=[...new Set(matches.map(p=>p.keys[prefix.length]).filter(Boolean))];
 return {index,offset,done,next,route}
}
const courses=[
 ['あいうえお','あ・い・う・え・お','あ い う え お'],
 ['ひともじ','か・し・つ・ふ','か き く け こ さ し す せ そ た ち つ て と な に ぬ ね の は ひ ふ へ ほ ま み む め も や ゆ よ わ を ら り る れ ろ'],
 ['てんと まる','が・じ・ば・ぱ','が ぎ ぐ げ ご ざ じ ず ぜ ぞ だ ぢ づ で ど ば び ぶ べ ぼ ぱ ぴ ぷ ぺ ぽ'],
 ['ことば','ねこ・ほし・くも','ねこ ほし くも うみ とり はな かさ いぬ そら ふね つき かぜ しろ にじ ゆき やま あめ もも あお りす'],
 ['ん と っ','ぱん・きって','ぱん きって りんご らっぱ えんぴつ ほん でんしゃ てんいん がっこう きっぷ しんごう かんな にっき ほっぺ けっしょう'],
 ['ちいさい ゃゅょ','しゃしん・ちょう','しゃしん ちょう きゅうり おちゃ じてんしゃ きゃく にゅうどうぐも ぎゅうにゅう きょう びょういん しょうぼうしゃ きゅうきゅうしゃ りょこう じゅうりょく ちゅうい'],
 ['みじかい ぶん','ほしを みつけた','ほしをみつけた くもがながれる ねこがねむる にじをかいた そらをとぶ きってをはる おちゃをのむ ほんをよもう きょうははれ はなをそだてる']
].map(([title,sample,text])=>({title,sample,words:text.split(' ')}));
if(typeof module!=='undefined'&&module.exports){module.exports={compile,follow,courses};return}

const ui=document.getElementById('scr-romaji');
const q=s=>ui.querySelector(s),icon=k=>ButtonArt.svg(k);
const button=(k,inner,attr='')=>'<button type="button" data-post="'+k+'" '+attr+'>'+inner+'</button>';
const action=(k,name,pic,attrs='')=>button(k,(pic?icon(pic):'')+'<span>'+name+'</span>',attrs);
const rows=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'];
const storage='asobi-type-v1',size=5;
let deck,task,typed,active=false,writer,flight,pulse,lastNext=-Infinity;
const fingers=[],handled=new WeakMap();
function dropTouches(){fingers.length=0}
const paint=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
function mailStar(){
 return '<svg aria-hidden="true" viewBox="0 0 200 164" stroke="#23465c" stroke-linecap="round" stroke-linejoin="round" stroke-width="4">'+
  '<g transform="rotate(-6 100 94)"><path d="M17 78L9 46Q8 40 15 39L28 40Q32 40 35 46L47 71" fill="#f05f53"/>'+
  '<path d="M111 126L95 140M139 128L141 140" fill="none"/>'+paint(95,141,10,'#354e63')+paint(142,141,10,'#354e63')+
  '<g class="rm-pilot"><path d="M50 78L56 53 43 38Q38 32 46 31L68 28 79 8Q82 3 87 8L98 28 120 31Q127 32 123 39L108 55 112 79Z" fill="#ffce4d"/>'+
  '<path d="M64 37L73 35 82 18" stroke="#fff5bd" fill="none" stroke-width="5"/>'+
  paint(73,49,3,'#28415d')+paint(99,49,3,'#28415d')+'<g stroke="none">'+paint(63,55,5,'#fa895e')+paint(109,55,5,'#fa895e')+'</g>'+
  '<path d="M81 54Q86 61 92 54" stroke-width="3.5" fill="none"/></g>'+
  '<path d="M110 76Q113 51 123 55Q136 58 137 76" fill="#cbf7ff"/>'+
  '<path d="M16 72Q20 66 41 69H146Q167 79 162 105Q151 132 112 126L22 87Q12 83 16 72Z" fill="#ed5e54"/>'+
  '<path d="M24 75H139" stroke="#ffb89d" stroke-width="5"/><path d="M110 89L45 108Q39 111 46 116L66 123Q71 125 78 122L126 99Q134 88 110 89Z" fill="#ffe6b9"/>'+
  '<path d="M53 112L61 119M67 107L76 117" stroke="#e96a4e" stroke-width="6"/><path d="M146 69Q171 77 165 108L150 111Q157 91 146 69Z" fill="#ffbc38"/>'+
  '<path d="M176 91Q158 58 175 49Q186 52 176 91Q193 124 179 133Q164 130 176 91Z" fill="#69b9c7"/>'+paint(174,91,8,'#fff6e9')+
  '<path fill="#fffeda" stroke-width="2.5" d="M116 91H140V107H116Z M116 91L128 101 140 91"/></g></svg>'
}
function letter(x,y,deg,tone){
 return '<g transform="translate('+x+' '+y+') rotate('+deg+')" stroke="#214863" stroke-linejoin="round" stroke-width="3"><rect x="-24" y="-16" width="48" height="32" rx="4" fill="'+tone+'"/><path d="M-23 -14L0 3 23 -14M-23 15L-7 -2M23 15L7 -2" fill="none"/>'+paint(0,2,5,'#f77566')+'</g>'
}
function mailbox(){
 return '<svg aria-hidden="true" viewBox="0 0 180 184" stroke="#23465c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">'+
 '<path d="M76 100H98V173H76Z" fill="#d4a067"/><ellipse cx="84" cy="172" rx="60" ry="7" fill="#3d8771" stroke="none" opacity=".32"/>'+
 '<path d="M35 40Q35 17 59 17H130Q154 17 154 42V124H35Z" fill="#ce5053"/>'+
 '<rect x="21" y="15" width="112" height="111" rx="25" fill="#ff7161"/>'+
 '<path d="M33 30Q38 23 51 23H107" stroke="#ffc9a7" stroke-width="6" fill="none"/>'+
 '<rect x="35" y="42" width="85" height="14" rx="7" fill="#703b4b"/><path d="M37 58H118" stroke="#ffad8b"/>'+
 letter(77,86,0,'#fffee8')+'<rect x="14" y="115" width="145" height="14" rx="6" fill="#fbb657"/>'+
 '<path d="M11 164Q9 131 39 152Q41 134 58 146L65 173H15Z" fill="#54b998"/><path d="M107 171Q107 139 126 150Q144 123 163 150L170 171Z" fill="#7ed39a"/>'+
 '<g class="rm-sent">'+letter(86,41,-14,'#fff9d7')+'</g></svg>'
}
function landscape(){
 return '<svg class="rm-country" aria-hidden="true" viewBox="0 0 1000 340" preserveAspectRatio="none"><path fill="#bbe8fa" d="M0 0H1000V340H0Z"/>'+
 paint(936,53,31,'#fff9c6')+
 '<path d="M-10 59Q4 43 35 44Q49 4 86 39Q119 31 134 59ZM774 72Q787 58 822 58Q832 22 869 51Q894 49 899 72ZM-18 185Q-9 151 29 160Q58 138 72 185Z" fill="#f6feff"/>'+
 '<path d="M0 287Q82 212 164 203Q234 195 387 267T760 236Q911 167 1008 215V350H0Z" fill="#6ac2c2"/>'+
 '<path d="M0 293Q144 219 270 285Q552 346 749 261Q891 223 1004 296V350H0Z" fill="#87d3ac"/>'+
 '<path d="M0 299Q150 271 328 317T760 299Q886 265 1000 286V346H0Z" fill="#46aa96"/>'+
 [21,48,107,321,792,840,950,981].map((x,i)=>'<g transform="translate('+x+' '+(305+i%2*12)+')">'+paint(0,0,5,'#ffdb79')+paint(7,0,4,'white')+paint(3,-5,4,'#fff4dc')+'</g>').join('')+'</svg>'
}
function shelf(){
 return '<div class="rm-head">'+action('shelf','コース','list','aria-haspopup="dialog"')+'<div class="rm-path" aria-label="てがみ ５つ">'+
 Array.from({length:size},(_,i)=>'<span><svg aria-hidden="true" viewBox="0 0 60 50">'+letter(30,25,0,'#fff')+'</svg><i></i></span>').join('')+'</div>'+
 action('guide','キーの ヒント','hint','aria-pressed="true"')+'</div>'+
 '<div class="rm-air">'+landscape()+'<div class="rm-plane">'+mailStar()+'</div><div class="rm-box">'+mailbox()+'</div>'+
 '<div class="rm-card"><div class="rm-label"></div><div class="rm-kana" lang="ja"></div><div class="rm-type" lang="en"></div>'+
 '<div class="rm-detail" role="status" aria-live="polite"></div></div></div>'+
 '<div class="rm-board" role="group" aria-label="えいごの キー">'+rows.map(keys=>'<div class="rm-row">'+[...keys].map(k=>button('key',k,'lang="en" data-code="'+k+'"')).join('')+'</div>').join('')+'</div>'+
 '<div class="rm-tools">'+action('back','ひとつ けす','undo')+action('repeat','もういちど','retry')+action('listen','きく','sound')+action('skip','べつの もじ','next')+action('next','つぎへ','next','hidden')+'</div>'
}

const pageCount=c=>courses[c].words.length/size;
const range=(value,end,fallback=0)=>Number.isInteger(value)&&value>=0&&value<end?value:fallback;
function read(){
 let v;
 try{v=JSON.parse(localStorage.getItem(storage))}catch{}
 v=v&&v.v===1?v:{};
 const c=range(v.c,courses.length);
 return {v:1,ways:Array.from({length:5},(_,i)=>range(v.ways?.[i],512)),practice:range(v.practice,32),c,page:range(v.page,pageCount(c)),turn:range(v.turn,size+1),bits:range(v.bits,32),
   review:v.review===true&&range(v.turn,size+1)<size,guide:v.guide!==false,variant:range(v.variant,512),length:range(v.length,80)}
}
function save(){
 // Store a lesson number and an offset into a built-in word. Never record typed strings or mistakes.
 if(task&&writer){
   deck.length=typed.length;
   deck.variant=writer.route.original??task.paths.indexOf(writer.route)
 }else{deck.length=deck.variant=0}
 try{localStorage.setItem(storage,JSON.stringify(deck));ui.removeAttribute('data-nosave')}
 catch{ui.dataset.nosave=''}
}
const setHidden=(k,flag)=>q('[data-post='+k+']').hidden=flag;
const view=()=>courses[deck.c];
const sheet=()=>view().words.slice(size*deck.page,size*(deck.page+1));
const loaded=()=>active&&deck.turn<size;
const keyButton=k=>q('[data-code="'+k+'"]');
const motions=()=>!(Feel.still()||PREF.calm||Feel.light());
function row(){
 const end=deck.turn===size;
 q('.rm-head [data-post=shelf] span').textContent=view().title+(pageCount(deck.c)>1?' '+(deck.page+1):'')+' ▾';
 const nav=q('.rm-path');
 nav.setAttribute('aria-label','てがみ '+Math.min(deck.turn+1,size)+' / ５');
 [...nav.children].forEach((e,i)=>{
   const sent=deck.bits>>i&1;
   e.className=sent?'posted':i===deck.turn?'current':i<deck.turn?'later':'';
   e.lastChild.textContent=sent?'✓':i<deck.turn?'・':''
 });
 ui.classList.toggle('rm-end',end)
}
function drawClue(wrong=''){
 const el=q('.rm-detail'),{route,index,done}=writer,next=writer.next[0];
 const keys=route.keys;
 let text;
 if(done)text=deck.review?'もういちど とどけたよ！':deck.turn===size-1?'とどいたよ！　５まいを みよう':'とどいたよ！　つぎは どんな もじ？';
 else if(wrong)text=wrong+' を おしたね。'+(deck.guide?'つぎは '+next+' だよ':'もういちど ためそう');
 else if(!deck.guide)text='ヒントは いつでも みられるよ';
 else{
   const k=task.kana[index],aliases=syllables[k]||[];
   text=k==='っ'?'「っ」は つぎの キーを ２かい':
        k==='ん'?(route.parts[index]==='NN'?'「ん」は N を ２かい':'「ん」は N でも NN でも OK'):
        aliases.length>1?aliases.join(' ・ ')+'　どちらでも OK':
        typed?'つぎは '+next+' を おそう':deck.c===0?'ひかる キーを おそう':'おてほんの じゅんに おそう'
   if(aliases.length>2)text=aliases.join(' ・ ')+'　どれでも OK'
 }
 el.textContent=text;el.classList.toggle('again',!!wrong)
}
function paintWord(wrong=''){
 const {route,index,done}=writer,keys=route.keys;
 const guide=deck.guide;
 ui.classList.toggle('rm-delivered',done);
 q('[data-post=guide]').setAttribute('aria-pressed',String(guide));
 q('.rm-card').style.setProperty('--n',Math.max(task.word.length,keys.length*.54,4));
 const kana=q('.rm-kana');kana.setAttribute('aria-label',task.word);
 kana.innerHTML=task.kana.map((k,i)=>'<span aria-hidden="true" class="'+(i<index?'sent':i===index?'rm-cursor':'')+'">'+k+'</span>').join('');
 const line=q('.rm-type');
 line.setAttribute('aria-label',done?typed:guide?keys.split('').join(' '):typed);
 const cursor=typed.length;
 const fingers=['QAZ','WSX','EDC','RFVTGB','YHNUJM','IK','OL','P'];
 const finger=fingers.findIndex(group=>group.includes(writer.next[0]));
 ui.querySelectorAll('[data-code]').forEach(k=>k.classList.toggle('finger166',guide&&!done&&finger>=0&&fingers[finger].includes(k.dataset.code)));
 line.innerHTML=route.parts.map((syllable,i)=>{
   let pos=route.parts.slice(0,i).join('').length;
   return '<span aria-hidden="true">'+[...syllable].map(k=>{
     let n=pos++;return '<b class="'+(n<cursor?'ink':n===cursor?'next':'')+'">'+(n<cursor||guide?k:'·')+'</b>'
   }).join('')+'</span>'
 }).join('');
 // A marked target is a suggestion. Valid alternate spellings remain playable.
 const tip=q('[data-code].rm-cursor'),next=done||!guide?null:keyButton(writer.next[0]);
 if(tip!==next){
   if(tip){tip.classList.remove('rm-cursor');tip.removeAttribute('aria-current')}
   if(next){next.classList.add('rm-cursor');next.setAttribute('aria-current','step')}
 }
 if(q('[data-post=key]').disabled!==done)for(const b of ui.querySelectorAll('[data-post=key]'))b.disabled=done;
 q('[data-post=back]').disabled=!typed||done;
 setHidden('skip',done);setHidden('next',!done);
 if(done)q('[data-post=next] span').textContent=deck.review?'５まいへ':deck.turn===size-1?'みてみる':'つぎへ';
 q('[data-post=skip] span').textContent=deck.review?'５まいへ':'べつの もじ';
 drawClue(wrong)
}
function stopMotion(){
 flight?.cancel();flight=null;
 clearTimeout(pulse);q('[data-code].rm-last')?.classList.remove('rm-last','rm-soft')
}
function makeTask(restore=false){
 dropTouches();
 stopMotion();row();
 if(deck.turn===size){
   task=null;writer=null;typed='';finish();return
 }
 task=compile(sheet()[deck.turn]);typed='';
 if(restore&&task.paths[deck.variant])typed=task.paths[deck.variant].keys.slice(0,deck.length);
 if(deck.review&&task.paths[deck.ways[deck.turn]]){const prev=task.paths[deck.ways[deck.turn]];task.paths.forEach((x,i)=>x.original=i);task.paths=[prev,...task.paths.filter(x=>x!==prev)]}
 writer=follow(task,typed);
 if(writer.done)deck.bits|=1<<deck.turn;
 q('.rm-label').textContent=(deck.review?'もういちど　':'てがみ　')+(deck.turn+1)+' / '+size;
 q('.rm-board').hidden=false;q('.rm-tools').hidden=false;
 const done=q('.rm-complete');if(done)done.remove();
 q('.rm-card').hidden=false;paintWord();save()
}
function finish(){
 const words=sheet(),posted=words.filter((_,i)=>(deck.bits>>i)&1).length;
 ui.classList.remove('rm-delivered');q('.rm-card').hidden=true;q('.rm-board').hidden=true;q('.rm-tools').hidden=true;
 let block=q('.rm-complete');
 if(!block){block=document.createElement('section');block.className='rm-complete';q('.rm-room').append(block)}
 block.innerHTML='<h2 tabindex="-1">'+(posted===size?'ぜんぶ とどいたよ！':posted?posted+'まい とどいたよ！':'きょうの てがみ')+'</h2>'+
 '<p>↻ は ためした ことば。もういちど うってみよう</p><div class="rm-stack'+(words.some(w=>w.length>=5)?' rm-long':'')+'">'+
 words.map((word,i)=>button('review','<i>'+(deck.practice>>i&1?'↻':deck.bits>>i&1?'✓':i+1)+'</i><b>'+word+'</b><small lang="en">'+(compile(word).paths[deck.ways[i]]||compile(word).paths[0]).parts.join('<wbr>')+'</small>','data-index="'+i+'"')).join('')+'</div>'+
 '<div class="rm-result-actions">'+action('home','おしまい','home')+action('retry','おなじ ５まい','retry')+
 action('forward',deck.page+1<pageCount(deck.c)?'つぎの ５まい':deck.c+1<courses.length?'つぎの コース':'コースを えらぶ','next')+'</div>';
 for(const [i,card] of [...block.querySelectorAll('.rm-stack button')].entries()){
   const r=compile(words[i]).paths,used=r[deck.ways[i]]||r[0],other=r.find(t=>t.parts.join('')!==used.parts.join(''));
   if(!other)continue;
   const tag=document.createElement('small');tag.className='way167';tag.textContent='または '+other.parts.join('');card.append(tag)
 }
 block.firstChild.focus({preventScroll:true});save()
}
function newDeck(c,page=0){
 Object.assign(deck,{c,page,bits:0,ways:[0,0,0,0,0],practice:0,turn:0,review:false});makeTask()
}
function feedback(k,ok){
 const prev=q('[data-code].rm-last');prev?.classList.remove('rm-last','rm-soft');clearTimeout(pulse);
 const btn=keyButton(k);
 btn.classList.add('rm-last');btn.classList.toggle('rm-soft',!ok);
 pulse=setTimeout(()=>btn.classList.remove('rm-last','rm-soft'),ok?120:235);
 Feel.playTouch(ok?'tick':'soft')
}
function enterKey(k){
 if(!loaded()||writer.done)return;
 const update=follow(task,typed+k);
 feedback(k,!!update);
 if(!update){deck.practice|=1<<deck.turn;drawClue(k);return}
 typed+=k;writer=update;
 if(writer.done){
   deck.ways[deck.turn]=writer.route.original??task.paths.indexOf(writer.route);deck.bits|=1<<deck.turn;row();
   if(motions())flight=q('.rm-plane').animate?.([{transform:'translate(0,0) rotate(0)'},{transform:'translate(5%,-14%) rotate(-7deg)',offset:.55},{transform:'translate(0,0)'}],{duration:360,easing:'ease-out'});
   sfx('star')
 }
 paintWord();save()
}
function step(){
 if(!loaded())return;
 deck.turn=deck.review?size:deck.turn+1;deck.review=false;makeTask()
}
function erase(){
 if(!loaded()||writer.done||!typed)return;
 typed=typed.slice(0,-1);writer=follow(task,typed);paintWord();save();Feel.playTouch('lift')
}

// Some touch browsers omit the compatibility click when two fingers overlap.
// Wait for releases but keep the contact order, even when the second lifts first.
function padDown(e){
 const key=e.target.closest('[data-code]');
 if(!key||key.disabled||!loaded()||writer.done||e.button!==0)return;
 if(e.pointerType!=='touch'){handled.delete(key);return}
 handled.set(key,performance.now());
 const r=key.getBoundingClientRect();
 fingers.push({id:e.pointerId,key,r,settled:false,accept:false});
 try{key.setPointerCapture(e.pointerId)}catch(_){}
}
function padRelease(e){
 const item=fingers.find(f=>f.id===e.pointerId&&!f.settled);
 if(!item)return;
 const {key,r}=item;
 handled.set(key,performance.now());
 item.accept=e.type==='pointerup'&&e.clientX>=r.left-3&&e.clientX<=r.right+3&&
   e.clientY>=r.top-3&&e.clientY<=r.bottom+3;
 item.settled=true;
 while(fingers[0]?.settled){
   const f=fingers.shift();
   if(f.accept&&loaded()&&!writer.done)enterKey(f.key.dataset.code)
 }
}
function padEvents(on){
 const op=on?'addEventListener':'removeEventListener';
 q('.rm-board')[op]('pointerdown',padDown);
 for(const t of ['pointerup','pointercancel','lostpointercapture'])window[op](t,padRelease,true);
 for(const t of ['blur','resize','pagehide'])window[op](t,dropTouches);
 document[op]('visibilitychange',dropTouches);
 dropTouches()
}
function freeLetter(){
 const {el,btn,sheet}=Play166,{d,body,h}=sheet('じぶんの てがみ');
 const look=new Map();
 for(const [kana,list] of Object.entries(syllables))for(const s of list)look.set(s,kana);
 look.set('NN','ん');look.set('XN','ん');look.set('XTU','っ');look.set('LTU','っ');
 const out=el('output','letter166'),note=el('p','','ローマ字で てがみを かこう。「ん」は NN だよ');
 const board=el('div','freeKeys166');let text='',pending='';
 function showWord(){out.replaceChildren(document.createTextNode(text),el('small','',pending));send.disabled=!!pending||!text}
 function add(k){
   if(text.length>=60)return;
   if(pending==='N'&&!/[AIUEONY]/.test(k)){text+='ん';pending=''}
   if(pending===k&&/^[KSTCHFRPMBGDZJ]$/.test(k)){text+='っ';pending=''}
   const v=pending+k;
   if(look.has(v)){text+=look.get(v);pending=''}
   else if([...look.keys()].some(x=>x.startsWith(v)))pending=v;
   else{note.textContent='つぎは '+ [...look.keys()].filter(x=>x.startsWith(pending)).slice(0,4).join(' ・ ');return}
   note.textContent='じぶんの てがみ　'+text.length+' / 60';showWord();Feel.playTouch('tick')
 }
 for(const keys of ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM']){
   const line=el('div','');for(const k of keys)line.append(btn(k,()=>add(k)));board.append(line)
 }
 const back=()=>{if(pending)pending=pending.slice(0,-1);else text=text.slice(0,-1);showWord()};
 const send=btn('星の子へ とどける',()=>{
    h.textContent='★ てがみが とどいたよ！';body.replaceChildren(out,el('p','','よんだよ。ありがとう！'),btn('もう１つ かく',()=>{d.close();freeLetter()}));sfx('star')
 },'go166');
 body.append(out,note,board,btn('ひとつ けす',back),btn('くうはく',()=>{if(!pending&&text&&text.length<60){text+='　';showWord()}}),send);
 d.onkeydown=e=>{if(!board.isConnected||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;if(/^[a-z]$/i.test(e.key)){e.preventDefault();add(e.key.toUpperCase())}else if(e.key==='Backspace'){e.preventDefault();back()}};
 showWord()
}
function shelfDialog(){
 dropTouches();
 if(q('dialog[open]'))return;
 const d=document.createElement('dialog');d.className='rm-book fine-dialog';d.setAttribute('aria-labelledby','rm-book-title');
 let index=deck.c;
 d.innerHTML='<header><h2 id="rm-book-title">どれを うつ？</h2>'+action('close','とじる','close')+'</header>'+
  '<div class="rm-lessons">'+courses.map((g,i)=>button('course','<i>'+(i+1)+'</i><span>'+g.title+'</span>','data-index="'+i+'" aria-pressed="'+(i===index)+'"')).join('')+'</div>'+
  '<div class="rm-bags"></div><p>５まいずつ。むずかしい ことばは とばしても いいよ。</p>';
 function list(){
   const group=courses[index];
   d.querySelectorAll('[data-post=course]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
   d.querySelector('.rm-bags').innerHTML=Array.from({length:pageCount(index)},(_,i)=>{
     const example=group.words.slice(i*size,i*size+size);
     const continuing=deck.c===index&&deck.page===i&&deck.turn<size&&!deck.review;
     return button('pack','<i>'+ (i+1)+'</i><span>'+(group.words[i*size].length>2?example.slice(0,2).join(' ・ ')+' …':example.join('　'))+'</span><small>'+(continuing?'つづき':'これにする')+'</small>'+icon('next'),'data-index="'+i+'"')
   }).join('')
 }
 d.addEventListener('click',e=>{
   e.stopPropagation();
   const b=e.target.closest('[data-post]');if(!b)return;
   const i=Number(b.dataset.index);
   if(b.dataset.post==='course'){index=i;list();return}
   d.close();
   if(b.dataset.post==='pack'&&(deck.c!==index||deck.page!==i||deck.turn===size||deck.review))newDeck(index,i)
 });
 d.addEventListener('close',()=>d.remove(),{once:true});
 d.querySelector('header').insertBefore(Play166.btn('✉ じぶんで かく',e=>{e.stopPropagation();d.close();freeLetter()},'nv166'),d.querySelector('header').lastChild);ui.append(d);list();d.showModal()
}
function eventKey(e){
 if(!active||document.hidden||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
 if(cur!=='romaji'||document.querySelector('dialog[open],#settings-ovl:not(.hidden)')||
    e.target?.closest?.('input,textarea,select,[contenteditable=true]'))return;
 const k=/^[a-z]$/i.test(e.key)?e.key.toUpperCase():/^Key[A-Z]$/.test(e.code)?e.code.slice(-1):null;
 if(!k&&e.key!=='Backspace'){
   if((e.key==='Enter'||e.key===' ')&&writer?.done&&
       (e.target===document.body||e.target.closest?.('.rm-board'))){
     e.preventDefault();if(!e.repeat)step()
   }
   return
 }
 if(!loaded())return;
 e.preventDefault();if(e.repeat)return;
 if(k){const board=q('.rm-board');if(document.activeElement!==board)board.focus({preventScroll:true});enterKey(k)}
 else erase()
}
function press(e){
 const b=e.target.closest('button[data-post]');if(!active||!b||b.disabled)return;
 const k=b.dataset.post;
 if(k==='key'){
   const time=handled.get(b);
   // Preserve keyboard, switch-control and synthetic accessible clicks.
   // A WebKit compatibility click may report a mouse even for a tap.
   // Real mouse/pen downs remove the touch mark at the start of a new press.
   if(time!=null&&performance.now()-time<800&&(e.detail||e.clientX||e.clientY||e.pointerType==='touch'))return;
   enterKey(b.dataset.code);return
 }
 if(k==='home'){show('home');return}
 if(k==='shelf'){shelfDialog();return}
 if(k==='guide'&&loaded()){deck.guide=!deck.guide;paintWord();save();return}
 if(k==='listen'){if(loaded()&&PREF.speech&&PREF.volume)speak(task.word,'ja-JP',.8);return}
 if(k==='back'){erase();return}
 if(k==='repeat'){makeTask();return}
 if(k==='skip'||(k==='next'&&writer?.done)){
   if(k==='skip'&&!deck.review&&performance.now()-lastNext<330)return;
   lastNext=performance.now();step();return
 }
 if(k==='review'){deck.review=true;deck.turn=Number(b.dataset.index);makeTask();return}
 if(k==='retry'){newDeck(deck.c,deck.page);return}
 if(k==='forward'){
   if(deck.page+1<pageCount(deck.c))newDeck(deck.c,deck.page+1);
   else if(deck.c+1<courses.length)newDeck(deck.c+1);
   else shelfDialog()
 }
}
function enter(){
 active=true;lastNext=-Infinity;deck=read();
 ui.innerHTML='<div class="topbar">'+action('home','ホーム','home','class="homebtn"')+
 '<strong>ローマ字入力スタジオ</strong><span class="rm-note">そらの ゆうびんきょく</span></div>'+
 '<div class="rm-room">'+shelf()+'</div><p class="rm-warning">いまは きろく できないよ。このまま あそべるよ</p>';
 q('.rm-board').tabIndex=-1;
 q('[data-post=listen]').hidden=!PREF.speech||!PREF.volume;
 padEvents(true);ui.addEventListener('click',press);window.addEventListener('keydown',eventKey);makeTask(true)
}
function leave(){
 active=false;padEvents(false);stopMotion();q('dialog[open]')?.close();
 ui.removeEventListener('click',press);window.removeEventListener('keydown',eventKey);
 ui.replaceChildren();deck=task=writer=null;typed='';
}
root.Romaji={enter,leave}
})(typeof window==='undefined'?globalThis:window);
