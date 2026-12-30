/* Free play has four editable positions. Chords occupy a single position. */
window.KeyStage=function(host,select,swap){
 const board=document.createElement('div');
 board.className='constellation161';board.setAttribute('role','group');board.setAttribute('aria-label','ならべた おとを いれかえる');
 const note=['ド','ド♯','レ','レ♯','ミ','ファ','ファ♯','ソ','ソ♯','ラ','ラ♯','シ'];
 const name=k=>note[k%12];
 const alphabet=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
 const title=k=>alphabet[k%12]+(Math.floor(k/12)+3);
 board.innerHTML='<span class="constHero"><svg viewBox="0 0 120 104" aria-hidden="true" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+
 '<path d="M56 9Q60 1 64 9L77 32L103 37Q112 39 106 46L87 66 90 91Q91 100 83 96L60 83 37 96Q29 100 30 91L33 66 14 46Q8 39 17 37L43 32Z" fill="#ffca52" stroke="#fff6ba"/>'+
 '<path d="M31 42L47 40L58 19" fill="none" stroke="#fff18e" stroke-width="6"/>'+
 '<g fill="#342248"><circle cx="44" cy="53" r="5"/><circle cx="76" cy="53" r="5"/><path d="M52 62q8 9 16 0" fill="#dc5c4f" stroke="#342248"/></g>'+
 '<g fill="#ed8871"><ellipse cx="34" cy="62" rx="7" ry="4"/><ellipse cx="86" cy="62" rx="7" ry="4"/></g>'+
 '<path d="M52 81Q29 70 34 83L34 94Q34 101 56 92L65 92Q86 101 86 93V82Q87 69 66 81Z" fill="#f46e72" stroke="#ae375c"/><circle cx="60" cy="86" r="9" fill="#fff5a1" stroke="#b33d5a"/>'+
 '<path d="M102 25V8l11 4M98 25q-8 0-6 5q3 4 10-3" stroke="#8ff0d7" fill="#8ff0d7"/></svg><b>４つの おと</b></span>';
 const cards=Array.from({length:4},(_,i)=>{
   const btn=document.createElement('button');btn.type='button';btn.onclick=e=>{if(!gesture&&(!e.detail||!ignoreClick))select(i)};board.append(btn);return btn
 });
 // Swap whole chords, keeping the four positions fixed on the time axis.
 let gesture=null,ignoreClick=false;
 const floating=document.createElement('b');
 floating.className='carried163';floating.setAttribute('aria-hidden','true');board.append(floating);
 function abort(){
   if(!gesture)return;
   const {src,id}=gesture;gesture=null;
   board.classList.remove('lift163');
   for(const b of cards)b.classList.remove('carry163','dock163');
   if(src.hasPointerCapture?.(id))src.releasePointerCapture(id);
   removeEventListener('resize',abort);
   removeEventListener('pagehide',abort);
   document.removeEventListener('visibilitychange',abort);
   ignoreClick=true
 }
 function target(e){
   const {boxes,src}=gesture;
   const i=boxes.findIndex(r=>e.clientX>=r.left-3&&e.clientX<r.right+3&&e.clientY>r.top-11&&e.clientY<r.bottom+11);
   return i<0||cards[i]===src||cards[i].disabled?-1:i
 }
 board.onpointerdown=e=>{
   if(gesture){abort();return}
   ignoreClick=false;
   const src=e.target.closest('button');
   if(!src||src.disabled||e.button!==0||!e.isPrimary)return;
   gesture={id:e.pointerId,src,x:e.clientX,y:e.clientY,to:-1};
   src.setPointerCapture(e.pointerId);
   addEventListener('resize',abort);addEventListener('pagehide',abort);document.addEventListener('visibilitychange',abort)
 };
 board.onpointermove=e=>{
   const a=gesture;if(!a||a.id!==e.pointerId)return;
   if(!a.boxes){
     if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<10)return;
     a.boxes=cards.map(b=>b.getBoundingClientRect());
     a.origin=board.getBoundingClientRect().left;
     floating.textContent=a.src.querySelector('strong')?.textContent||'♪';
     board.classList.add('lift163');a.src.classList.add('carry163')
   }
   const i=target(e);
   const r=a.boxes[i];
   const x=r?r.left+r.width/2:Math.max(a.boxes[0].left,Math.min(a.boxes[3].right,e.clientX));
   floating.style.transform='translateX('+Math.round(x-a.origin)+'px) translateX(-50%)';
   if(i===a.to)return;
   cards[a.to]?.classList.remove('dock163');cards[i]?.classList.add('dock163');a.to=i
 };
 board.onpointerup=e=>{
   const a=gesture;if(!a||a.id!==e.pointerId)return;
   const moved=a.boxes||Math.hypot(e.clientX-a.x,e.clientY-a.y)>=10;
   const i=a.boxes?target(e):-1;abort();ignoreClick=!!moved;
   if(i>=0)swap(cards.indexOf(a.src),i)
 };
 board.onpointercancel=board.onlostpointercapture=e=>{if(e.pointerId===gesture?.id)abort()};
 const caption=board.querySelector('.constHero b');
 // A pitch contour, not staff notation. Chords share a column and each key keeps its own dot.
 board.insertAdjacentHTML('beforeend','<svg aria-hidden="true" class="contour162" viewBox="0 0 400 40" preserveAspectRatio="none"><path/><path/><path/></svg>');
 const [line,dots,active]=board.querySelectorAll('.contour162 path');
 const keyboard=new Map(Array.from(document.querySelectorAll('#pn-keys [data-pnote]'),b=>[Number(b.dataset.pnote),b]));
 let marked=[],prev='';
 function mark(keys){
   for(const k of marked)keyboard.get(k)?.classList.remove('source162');
   marked=keys.slice();
   for(const k of marked)keyboard.get(k)?.classList.add('source162')
 }
 function drawContour(taps,edit){
   const points=[],stems=[],notes=[],focus=[];
   for(let i=0;i<taps.length;i++){
     const x=i*100+50,levels=taps[i].keys.map(k=>34-k*28/24);
     const min=Math.min(...levels),max=Math.max(...levels);
     points.push(x+' '+(min+max)*.5);
     if(levels.length>1)stems.push('M'+x+' '+min+'V'+max);
     for(const y of levels)(i===edit?focus:notes).push('M'+x+' '+y+'h.01')
   }
   line.setAttribute('d',(points.length>1?'M'+points.join('L'):'')+stems.join(''));
   dots.setAttribute('d',notes.join(''));active.setAttribute('d',focus.join(''));
   mark(taps[edit]?.keys||[])
 }
 host.append(board);
 function show(taps,edit){
   board.hidden=false;
   const current=edit+':'+taps.map(t=>t.keys.join(',')).join('/');
   if(current===prev)return;
   abort();prev=current;
   caption.textContent=edit>=0?'ひきなおそう':taps.length>1?'ゆびで いれかえ':taps.length?'おして かえる':'４つの おと';
   drawContour(taps,edit);
   cards.forEach((b,i)=>{
     const keys=taps[i]?.keys||[];
     const stamp=keys.join(',')||'-';
     b.setAttribute('aria-pressed',i===edit);
     b.classList.toggle('pending162',edit<0&&i===taps.length);
     const prior=taps[i-1]?.keys;
     const mid=xs=>Math.max(...xs)+Math.min(...xs);
     const delta=keys.length&&prior?mid(keys)-mid(prior):null;
     const dir=delta==null?'':delta>0?'↗':delta<0?'↘':'→';
     if(b.dataset.way!==dir)b.dataset.way=dir;
     if(b.dataset.keys===stamp)return;
     b.dataset.keys=stamp;b.disabled=!keys.length;
     const label=keys.map(k=>name(k)+' '+title(k)).join(' と ');
     b.setAttribute('aria-label',(i+1)+'つめ　'+(label?label+'　タッチで かえる':'あき'));
     if(!keys.length){b.innerHTML='<i>'+(i+1)+'</i><em aria-hidden="true">⌄</em>';return}
     const a=keys.slice().sort((x,y)=>x-y),low=a[0],high=a.at(-1);
     b.innerHTML='<strong>'+(a.length<3?a.map(name).join(' + '):a.length+'おん')+'</strong><small>'+(a.length<=3?a.map(title).join(' '):title(low)+' … '+title(high))+'</small>';
   })
 }
 return {show,hide(){abort();if(!board.hidden){board.hidden=true;prev='';mark([])}}}
};
