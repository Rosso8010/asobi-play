/* Free play has four editable positions. Chords occupy a single position. */
window.KeyStage=function(host,select){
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
   const btn=document.createElement('button');btn.type='button';btn.onclick=()=>select(i);board.append(btn);return btn
 });
 host.append(board);
 function show(taps,edit){
   board.hidden=false;
   board.querySelector('.constHero b').textContent=edit>=0?'ひきなおそう':taps.length?'おして かえる':'４つの おと';
   cards.forEach((b,i)=>{
     const keys=taps[i]?.keys||[];
     const stamp=keys.join(',')||'-';
     b.setAttribute('aria-pressed',i===edit);
     if(b.dataset.keys===stamp)return;
     b.dataset.keys=stamp;b.disabled=!keys.length;
     const label=keys.map(k=>name(k)+' '+title(k)).join(' と ');
     b.setAttribute('aria-label',(i+1)+'つめ　'+(label?label+'　タッチで かえる':'あき'));
     if(!keys.length){b.innerHTML='<i>'+(i+1)+'</i><em>⌄</em>';return}
     const a=keys.slice().sort((x,y)=>x-y),low=a[0],high=a.at(-1);
     b.style.setProperty('--py',String((12-((low+high)*.5))/12));
     b.innerHTML='<strong>'+(a.length<3?a.map(name).join(' + '):a.length+'おん')+'</strong><small>'+(a.length<=3?a.map(title).join(' '):title(low)+' … '+title(high))+'</small>';
   })
 }
 return {show,hide(){board.hidden=true}}
};