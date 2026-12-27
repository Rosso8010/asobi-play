'use strict';
(()=>{
 const stage=document.querySelector('.uta-body'),rec=stage.querySelector('.uta-rec-sec'),beat=document.getElementById('uta-beat');
 const tabs=document.createElement('div');tabs.className='music-tabs';stage.before(tabs);
 const hands=document.createElement('section');hands.className='hands157';
 hands.innerHTML='<b>てを たたいて みよう</b><strong>👏</strong><output>○ ○ ○ ○</output><button class="idea157">♪ ポン！</button>';
 rec.after(hands);const icon=hands.querySelector('strong');
 let mode='listen';
 function choose(next){
   if(mode==='sing'&&next!=='sing'&&(document.querySelector('#rec-btn').disabled||document.querySelector('#rec-btn').getAttribute('aria-label')?.includes('とめる')))return;
   if(mode==='sing'&&next!=='sing'&&document.querySelector('#check-mic')?.dataset.busy)document.querySelector('#check-mic').click();
   const arm=document.querySelector('#song-arm');
   if(arm&&(arm.getAttribute('aria-pressed')==='true')!==(next==='sing'))arm.click();
   mode=next;rec.hidden=mode!=='sing';hands.hidden=!rec.hidden;
   for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.view157===mode);
   if(mode!=='sing'){
     hands.querySelector('b').textContent=mode==='listen'?'すきな きょくを えらぼう':'てを たたいて みよう';
     icon.textContent=mode==='listen'?'🎧':'👏';hands.querySelector('output').hidden=mode==='listen';
     hands.querySelector('button').textContent=mode==='listen'?'👏 てびょうしで あそぶ':'♪ ポン！'
   }
   try{localStorage.setItem('asobi-uta-view',mode)}catch{}
 }
 for(const [key,label] of [['listen','🎧 きく'],['beat','👏 てびょうし'],['sing','🎤 うたう']]){
   const b=Playroom.btn(tabs,label,()=>choose(key));b.dataset.view157=key
 }
 hands.querySelector('button').onclick=()=>beat.click();
 beat.addEventListener('click',()=>{if(mode!=='beat')choose('beat');hands.querySelector('output').textContent=beat.textContent;icon.classList.remove('clap');void icon.offsetWidth;icon.classList.add('clap')});
 try{const prev=localStorage.getItem('asobi-uta-view');if(['listen','beat','sing'].includes(prev))mode=prev}catch{}
 choose(mode);
})();