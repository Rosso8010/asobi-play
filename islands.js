(()=>{
const home=document.querySelector('#scr-home'),grid=home.querySelector('.home-grid'),q=s=>home.querySelector(s);
const zones=[
 ['ぼうけんの島','journey spark quest shop collection','島を めぐろう|しかけを ためそう|つぎつぎ あそぼう|まわして みよう|たからを かざろう',17,40,'#bc5345'],
 ['かずと しかけ','kazu koro bakery keisan calc','かたちに はめよう|レールを ひこう|パンを ふくろに|こたえを みつけよう|すうじで あそぼう',50,40,'#167b70'],
 ['アトリエ','mix oekaki','くるくる まぜよう|じゆうに かこう',83,40,'#c04072'],
 ['おとのもり','ear piano uta sampler','おとを まねっこ|けんばんを ひこう|うたと てびょうし|リズムを つくろう',26,88,'#8051ac'],
 ['ことばのおか','abc hiragana katakana kanji romaji','ABCを かこう|あ を なぞろう|ア を なぞろう|かんじに ちょうせん|キーで てがみを おくろう',73,88,'#2a65aa']
].map(([name,ids,hints,x,y,color])=>({name,ids:ids.split(' '),hints:hints.split('|'),x,y,color}));
const card=id=>id==='romaji'?q('#shortcut-romaji'):grid.querySelector('[data-go="'+id+'"]'),name=id=>card(id).querySelector('.card-name').textContent;
const artCache=new Map();
function art(id){
 const prefix='art'+(++serial)+'-';
 if(!artCache.has(id))artCache.set(id,stamp(id));
 return artCache.get(id).replaceAll('ART-PREFIX-',prefix)
}
function stamp(id){
 const icon=card(id).querySelector('.big'),prefix='ART-PREFIX-';
 // Icons are internal SVG. Namespace references without re-walking every DOM descendant.
 let svg=icon.innerHTML;
 for(const el of icon.querySelectorAll('[id]')){
   svg=svg.replaceAll('id="'+el.id+'"','id="'+prefix+el.id+'"').replaceAll('url(#'+el.id+')','url(#'+prefix+el.id+')')
 }
 return '<span class="emblem" aria-hidden="true">'+svg+'</span>'

}
function get(k){try{return localStorage.getItem(k)}catch{}}
let serial=0,view=get('asobi-view155')||'map',zone=1,point=0,last;
if(!['list','map','cards'].includes(view))view='map';
const bar=document.createElement('nav'),stage=document.createElement('section'),port=document.createElement('dialog');
bar.className='ferry';stage.className='atlas';port.className='port';port.setAttribute('aria-labelledby','port-name');
home.insertBefore(stage,grid);home.append(bar,port);port.addEventListener('close',()=>{if(!port.open)port.replaceChildren()});
const pilot='<button class="pilot" aria-label="ほしのこに きく"><svg viewBox="0 0 120 120"><defs><linearGradient id="sun155" x2="0" y2="1"><stop stop-color="#fff888"/><stop offset=".55" stop-color="#ffd33e"/><stop offset="1" stop-color="#ff9434"/></linearGradient></defs><path stroke="white" stroke-width="5" fill="url(#sun155)" d="M50 14Q60 -2 70 14L83 36 109 42Q123 45 111 59L93 78 95 101Q96 118 80 110L60 99 39 110Q22 118 25 100L27 78 9 59Q-3 44 13 41L37 36Z"/><path fill="#ff9177" d="M30 71a8 5 0 1 0 16 0a8 5 0 1 0 -16 0M74 71a8 5 0 1 0 16 0a8 5 0 1 0 -16 0"/><g class="gaze163" fill="#372642"><circle cx="42" cy="59" r="5.8"/><circle cx="78" cy="59" r="5.8"/><g fill="white"><circle cx="40" cy="57" r="1.8"/><circle cx="76" cy="57" r="1.8"/></g></g><path class="smile163" d="M52 68Q60 81 68 68" stroke="#372642" stroke-width="5" stroke-linecap="round" fill="none"/></svg></button>';
const mark=(k)=>'<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><path d="'+['M2 6L9 3 17 6 24 3V20L17 23 9 20 2 23ZM9 3V20M17 6V23','M6 5H23V20H6ZM2 8V24H19M10 15L14 10 17 13 19 11 21 15','M3 3H10V10H3ZM16 3H23V10H16ZM3 16H10V23H3ZM16 16H23V23H16Z'][k]+'"/></svg>';
const theme=z=>'--ink:'+z.color+';--x:'+z.x+'%;--y:'+z.y+'%;--pos:'+((z.x-16)*1.47)+'% '+(z.y<50?'4%':'94%');
function picks(z,ids=z.ids){return ids.map(id=>'<button data-start="'+id+'">'+art(id)+'<b>'+name(id)+'</b><small>'+z.hints[z.ids.indexOf(id)]+'</small></button>').join('')}
const games=zones.flatMap(z=>z.ids);
function chooseIsland(z){
 const lower=z.y>50;
 port.style.setProperty('--pos',(z.x===50?50:z.x<50?lower?8:0:lower?92:100)+'% '+(lower?72:13)+'%');
 const buttons=z.ids.map((id,i)=>'<button data-start="'+id+'">'+art(id)+'<span><b>'+name(id)+'</b><small>'+z.hints[i]+'</small></span><i aria-hidden="true">›</i></button>').join('');
 port.innerHTML='<section class="pier162" data-seats="'+z.ids.length+'"><header><b id="port-name">'+z.name+'</b><button class="port-close" aria-label="とじる">✕</button></header><div class="picks">'+buttons+'</div></section>';port.showModal()
}
function markLast(){
 // Preserve all three hand-picked games even if the last one played is different.
 const id=last==='rush'?'quest':last,prior=stage.querySelector('.return162');
 if(prior&&prior.dataset.start===id&&!pinned.includes(id))return;
 prior?.remove();
 const z=zones.find(z=>z.ids.includes(id));if(!z||pinned.includes(id))return;
 const back=document.createElement('button');back.className='return162';
 back.dataset.start=id;back.style.cssText=theme(z);
 back.innerHTML=art(id)+'<span>▶ '+name(id)+'</span>';
 back.setAttribute('aria-label','もういちど '+name(id));q('.sea').append(back)
}
// Put the activity on the sign. The guide offers direct starts without hiding the island list.
const signs=['なぞとき・ずかん','パンや・レール・けいさん','いろまぜ・おえかき','ピアノ・うた・リズム','あいうえお・ABC'];
const trips=[
 ['てを つかおう',['bakery','パンを ふくろに'],['koro','みちを つくる'],['piano','ピアノを ひく']],
 ['ためして みよう',['spark','しかけを とく'],['mix','いろを まぜる'],['hiragana','ひらがなを かく']],
 ['かたちを さがそう',['collection','ちずで さがす'],['kazu','ぴたっと はめる'],['shop','かたちを あてる']],
 ['おとで あそぼう',['ear','おとを まねる'],['uta','たいこで あそぶ'],['sampler','リズムを つくる']],
 ['かいて みよう',['oekaki','えを かく'],['abc','ABCを かく'],['kanji','じを くみたてる']],
 ['くらべて みよう',['calc','かずを くらべる'],['katakana','むきを みる'],['keisan','かずを たす']],
 ['たびに でよう',['journey','しまを めぐる'],['quest','なにが でるかな']]
];
function offer(dir=0){
 point=(point+dir+trips.length)%trips.length;
 const [heading,...list]=trips[point];
 port.style.cssText='--ink:#106865;--pos:50% 66%';
 port.innerHTML='<section class="guide160"><header><b id="port-name" aria-live="polite">'+heading+'</b><button class="port-close" aria-label="とじる">✕</button></header><div class="picks">'+
 list.map(([id,action],i)=>'<button data-start="'+id+'"><span class="island-art161">'+art(id)+'</span><b>'+action+'</b><small>'+name(id)+'　▶</small></button>').join('')+
 '</div><div class="travel161"><button class="prev161" aria-label="まえの あそび">‹ まえ</button><span aria-label="'+(point+1)+' / '+trips.length+'">'+trips.map((a,k)=>'<i class="'+(k===point?'here':'')+'"></i>').join('')+'</span><button class="more160">ほかの あそび ›</button></div></section>';
 const who=(get('asobi-star-name-v1')||'ほしのこ').trim().slice(0,12);
 const banner=port.querySelector('#port-name'),tag=document.createElement('small');tag.textContent=who+' と';banner.prepend(tag);
 if(!port.open)port.showModal();else port.querySelector(dir<0?'.prev161':'.more160').focus({preventScroll:true});
}
const historyKey='asobi-often-1';
function recent(){
 try{const list=JSON.parse(get(historyKey)||'[]');return Array.isArray(list)?list.filter(id=>games.includes(id)).slice(0,12):[]}catch{return []}
}
function note(id){
 if(id==='rush')id='quest';if(!games.includes(id))return;
 const history=recent();history.unshift(id);
 try{localStorage.setItem(historyKey,JSON.stringify(history.slice(0,12)))}catch{}
}
function returnLabel166(id){
  try{
    if(id==='koro'){
      const stage=JSON.parse(get('asobi-koro-build-v2')).mode;
      if(Number.isInteger(stage))return stage===-1?'じゆう':(stage+1)+'めん'
    }
    if(id==='sampler'){const beat=JSON.parse(get('asobi-rhythm-v1'));if([4,8,16].includes(beat?.length))return beat.length+'はく'}
    if(id==='romaji'&&JSON.parse(get('asobi-type-v1'))?.bits)return 'てがみの つづき'
    if(id==='oekaki'&&document.querySelector('#corner166'))return 'えの つづき'
  }catch{}
  return 'もういちど'
}
function shortcut(id,title){
 if(title==='もういちど')title=returnLabel166(id);
 return '<button class="quickgame" data-start="'+id+'">'+art(id)+'<span><small>'+title+'</small>'+name(id)+'</span></button>'
}
let pinned=[];
function shortcuts(history){
 const count={};for(const id of history)count[id]=(count[id]||0)+1;
 const often=[...new Set(history)].filter(id=>id!==last&&count[id]>1).sort((a,b)=>count[b]-count[a]);
 const fixed=currentPins();
 const fallback=[...new Set([last,...often,'kazu','koro','mix','ear','oekaki','journey','sampler'])].filter(id=>id&&!fixed.includes(id));
 const chosen=fixed.map(id=>id||fallback.shift());
 pinned=chosen;
 return chosen.map(id=>[id,fixed.includes(id)?'⚑ おきにいり':id===last?'もういちど':often.includes(id)?'よく あそぶ':'すぐ あそぶ'])
}
function currentPins(){
 const ids=[get('asobi-pin-v1'),'',''];
 try{
  const extra=JSON.parse(get('asobi-dock-v2')||'[]');
  if(Array.isArray(extra)){ids[1]=extra[0];ids[2]=extra[1]}
 }catch{}
 return ids.map((id,i)=>games.includes(id)&&ids.indexOf(id)===i?id:'')
}
function storePins(ids){
 const original=get('asobi-dock-v2');
 try{
   localStorage.setItem('asobi-dock-v2',JSON.stringify(ids.slice(1)));
   if(get('asobi-pin-v1')!==ids[0])localStorage.setItem('asobi-pin-v1',ids[0]);
 }catch{
   try{if(original==null)localStorage.removeItem('asobi-dock-v2');else localStorage.setItem('asobi-dock-v2',original)}catch{}
   return false
 }
 document.querySelector('#pin-game').value=ids[0];previous='';render();return true
}
function arrange(){
 let position=0,pins=currentPins();
 function pick(id){
   const prev=pins.indexOf(id);
   if(id&&prev>=0&&prev!==position)pins[prev]=pins[position];
   pins[position]=id;
   refresh()
 }
 port.style.cssText='--ink:#146259;--pos:50% 66%';
 port.innerHTML='<section class="arrange161"><header><b id="port-name">ちかみちを ならべよう</b><button class="port-close" aria-label="とじる">✕</button></header><div class="seats161" role="group" aria-label="どこに おく？"></div><div class="library161" role="group" aria-label="あそびを えらぶ">'+games.map(id=>'<button data-pin161="'+id+'">'+art(id)+'<span>'+name(id)+'</span></button>').join('')+'</div><footer><button class="unset161">↺ おまかせ</button><span role="status"></span><button class="save161">✓ きめる</button></footer></section>';
 const seats=port.querySelector('.seats161'),msg=port.querySelector('[role=status]');
 const all=[...port.querySelectorAll('[data-pin161]')];
 for(const item of all)item.onclick=()=>pick(item.dataset.pin161);
 pins.forEach((id,i)=>{
   const b=document.createElement('button');
   b.onclick=()=>{position=i;refresh()};
   seats.append(b)
 });
 function refresh(){
   [...seats.children].forEach((b,i)=>{
     const id=pins[i];b.innerHTML='<b>'+(i+1)+'</b>'+(id?art(id)+'<span>'+name(id)+'</span>':'<span>おまかせ</span>');
     b.setAttribute('aria-pressed',position===i)
   });
   for(const b of all){
     const pos=pins.indexOf(b.dataset.pin161);
     b.dataset.at=pos<0?'':String(pos+1);
     b.setAttribute('aria-pressed',pos===position)
   }
   msg.textContent=(position+1)+'ばんめ に おく あそび'
 }
 port.querySelector('.unset161').onclick=()=>pick('');
 port.querySelector('.save161').onclick=()=>{
   if(storePins(pins)){port.close();q('.pinGame158')?.focus({preventScroll:true})}
   else msg.textContent='ほぞんできなかったよ'
 };
 refresh();port.showModal()
}
function pins(){
 if(!matchMedia('(orientation:portrait)').matches)return '';
 return '<div class="shore"><b>✦　ほかの あそび</b><div class="picks">'+['journey','mix','ear','oekaki','abc','spark','piano','bakery'].filter(id=>!pinned.includes(id)&&id!==last).slice(0,5).map(id=>picks(zones.find(z=>z.ids.includes(id)),[id])).join('')+'</div></div>'
}
let previous='',lastScene='',ferryKey='',fromHome=false;
matchMedia('(orientation:portrait)').addEventListener?.('change',()=>{previous='';if(home.classList.contains('active'))render()});
function resumeArt167(id){
 const host=bar.querySelector('.lastplay[data-start="'+id+'"]');if(!host)return;
 const old=host.querySelector('.mini167');if(old)old.remove();
 if(id!=='koro'&&id!=='oekaki')return;
 const pic=document.createElement('canvas');pic.width=104;pic.height=72;pic.className='mini167';pic.setAttribute('aria-hidden','true');
 const c=pic.getContext('2d');
 if(id==='oekaki'){
    const sheet=document.querySelector('#corner166 canvas');if(!sheet)return;
    c.drawImage(sheet,0,0,104,72)
 }else{
   try{
     const data=JSON.parse(get('asobi-koro-build-v2')),pieces=data.drafts[data.mode].filter(x=>x.t==='rail');if(!pieces.length)return;
     c.fillStyle='#e6f8fc';c.fillRect(0,0,104,72);c.lineWidth=5;c.lineCap='round';c.strokeStyle='#168978';
     for(const {pts} of pieces){c.beginPath();for(let j=0;j<pts.length;j+=2)c.lineTo(pts[j]/10,pts[j+1]/8);c.stroke()}
     c.fillStyle='#fb5843';c.beginPath();c.arc(8,8,7,0,Math.PI*2);c.fill()
   }catch{return}
 }
 host.prepend(pic)
}
function render(){
 last=get('asobi-last-mode-v1');if(!zones.some(z=>z.ids.includes(last)))last=null;
 const orientation=matchMedia('(orientation:portrait)').matches?'p':'l';
 const history=recent(),signature=view+'-'+zone+'-'+last+orientation+history.join(',');if(previous===signature){q('output')?.replaceChildren();q('.call')?.classList.remove('call');return}previous=signature;
 home.dataset.world=view;stage.hidden=view==='list';
 const slots=view==='map'?shortcuts(history):[],key=view+'|'+last+'|'+slots.join('|');
 if(key!==ferryKey){
 ferryKey=key;
 bar.innerHTML=['ちず','カード','ぜんぶ'].map((v,i)=>{let k=['map','cards','list'][i];return '<button data-view="'+k+'" aria-pressed="'+(view===k)+'">'+mark(i)+v+'</button>'}).join('')+(view==='map'?'<div class="dock">'+slots.map(pair=>shortcut(...pair)).join('')+'<button class="pinGame158" aria-label="ちかみちを えらぶ">⚑<small>ちかみち</small></button></div>':last?'<button class="lastplay" data-start="'+last+'">'+art(last)+'<span><small>'+returnLabel166(last)+'</small>'+name(last)+'</span>›</button>':'');
 if(view==='list'&&last!=='romaji')bar.insertAdjacentHTML('beforeend','<button class="quick-type" data-start="romaji">'+art('romaji')+'✉ ローマ字</button>');
 const action=bar.querySelector('.quickgame');if(action&&last)bar.querySelector('.quickgame[data-start="'+last+'"]')?.classList.add('lastplay');
 }
 resumeArt167(last);if(view==='list'){stage.replaceChildren();lastScene='';return}
 if(view==='map'){
 const sceneKey='map'+orientation+(orientation==='p'?pinned.join(',')+'|'+(pinned.includes(last)?'':last):'');
 if(lastScene===sceneKey){markLast();q('output')?.replaceChildren();q('.call')?.classList.remove('call');return}
 lastScene=sceneKey;
 stage.innerHTML='<div class="sea">'+zones.map((z,i)=>'<button class="isle" data-island="'+i+'" style="'+theme(z)+'"><span><i class="badge159">'+art(z.ids[0])+(z.ids.includes('romaji')?'<b class="letterMark166">✉</b>':'')+'</i><span>'+z.name+'<small>'+signs[i]+'</small></span><b aria-hidden="true">'+(z.y<50?'⌄':'⌃')+'</b></span></button>').join('')+pilot.replace('</button>','<span>なにする？</span></button>')+'</div>'+pins();markLast();
 }else{
 lastScene='cards'; let z=zones[zone],id=z.ids.includes(last)?last:z.ids[0];
 stage.innerHTML='<div class="routes">'+zones.map((a,i)=>'<button data-zone="'+i+'" style="'+theme(a)+'" aria-pressed="'+(i===zone)+'">'+a.name+'</button>').join('')+'</div><div class="feature" style="'+theme(z)+'"><button data-start="'+id+'"><strong>'+(id===last?'もういちど':'おすすめ')+'</strong>'+art(id)+'<b>'+name(id)+'</b><span>▶　あそぶ</span></button><div class="picks">'+picks(z,z.ids.filter(k=>k!==id))+'</div></div>'
 }
}
// Press an island, then slide onto one of its games. Tapping opens the full pier.
Feel.carry(stage,'.isle',(isle,x,y)=>{
 const sea=isle.closest('.sea'),z=zones[Number(isle.dataset.island)];
 if(!sea||!z||port.open)return;
 const tray=document.createElement('aside'),down=z.y<50;
 tray.className='slide164 '+(down?'south':'north');
 tray.style.cssText=theme(z)+';--games:'+z.ids.length;
 tray.innerHTML='<strong aria-hidden="true"></strong><div>'+picks(z)+'</div>';
 const clue=tray.firstChild,route=tray.lastChild;
 sea.append(tray);isle.classList.add('leaving164');Feel.playTouch('lift');
 let current;
 function pointAt(e){
   const btn=document.elementFromPoint(e.clientX,e.clientY)?.closest('button[data-start]');
   return route.contains(btn||null)?btn:null
 }
 function preview(next){
   if(current===next)return;
   current?.classList.remove('moored164');current=next;
   current?.classList.add('moored164');
   if(current)Feel.playTouch('tick');
   clue.textContent=current?'▶ '+name(current.dataset.start)+'　'+z.hints[z.ids.indexOf(current.dataset.start)]:down?'あそびへ　すいっ ↓':'あそびへ　すいっ ↑'
 }
 return {move(e){preview(pointAt(e))},stop(e){
   const target=e&&pointAt(e);isle.classList.remove('leaving164');
   try{
     if(target){zone=zones.indexOf(z);target.click()}
     else if(e&&Math.hypot(e.clientX-x,e.clientY-y)<30&&isle.contains(document.elementFromPoint(e.clientX,e.clientY)))isle.click();
   }finally{tray.remove()}
 }}
});
home.addEventListener('click',e=>{
 const b=e.target.closest('button');if(e.target===port){port.close();return}if(!b)return;
 const d=b.dataset;
 if(b.matches('.pinGame158')){arrange();return}
 if(d.start){const target=card(d.start);if(!target)return;target.launchRect=b.getBoundingClientRect();port.close();try{target.click()}finally{delete target.launchRect}}
 else if(d.view){view=d.view;try{localStorage.setItem('asobi-view155',view)}catch{}render();bar.querySelector('[data-view="'+view+'"]').focus({preventScroll:true})}
 else if(d.zone){zone=+d.zone;render();q('[data-zone="'+zone+'"]').focus({preventScroll:true})}
 else if(d.island){
 zone=+d.island;const z=zones[zone];port.style.cssText=theme(z);
 chooseIsland(z);
 }else if(b.classList.contains('port-close'))port.close();
 else if(b.matches('.pilot')){point=0;offer()}else if(b.matches('.more160,.prev161'))offer(b.matches('.prev161')?-1:1)
});
document.addEventListener('asobi-enter',e=>{if(e.detail==='home'){fromHome=true;const i=zones.findIndex(z=>z.ids.includes(get('asobi-last-mode-v1')));if(i>=0)zone=i;render()}else{if(fromHome)note(e.detail);fromHome=false;if(port.open)port.close()}});
window.addEventListener('DOMContentLoaded',()=>{
const label=document.createElement('label');label.className='pinned157';label.textContent='★ ちずの いちばんめ';
const picker=document.createElement('select');picker.id='pin-game';label.append(picker);
picker.add(new Option('おまかせ',''));for(const id of games)picker.add(new Option(name(id),id));
picker.value=get('asobi-pin-v1')||'';
picker.onchange=()=>{const pins=currentPins(),prior=pins.indexOf(picker.value);if(picker.value&&prior>0)pins[prior]=pins[0];pins[0]=picker.value;if(!storePins(pins))picker.value=get('asobi-pin-v1')||''};
document.querySelector('.settings-head').after(label);
fromHome=home.classList.contains('active');const initial=zones.findIndex(z=>z.ids.includes(get('asobi-last-mode-v1')));if(initial>=0)zone=initial;
render()
});
})();
