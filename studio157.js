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
   stopPulse();mode=next;rec.hidden=mode!=='sing';hands.hidden=!rec.hidden;
   for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.view157===mode);
   if(mode!=='sing'){
     hands.querySelector('b').textContent=mode==='listen'?'すきな きょくを えらぼう':'てを たたいて みよう';
     icon.textContent=mode==='listen'?'🎧':'👏';hands.querySelector('output').hidden=mode==='listen';
     pulse.hidden=mode!=='beat';steps.hidden=tempo.hidden=pulse.hidden;
     hands.querySelector('button').textContent=mode==='listen'?'👏 てびょうしで あそぶ':'♪ ポン！'
   }
   try{localStorage.setItem('asobi-uta-view',mode)}catch{}
 }
 for(const [key,label] of [['listen','🎧 きく'],['beat','👏 てびょうし'],['sing','🎤 うたう']]){
   const b=Playroom.btn(tabs,label,()=>choose(key));b.dataset.view157=key
 }
 hands.querySelector('button').onclick=()=>beat.click();
 beat.addEventListener('click',()=>{if(mode!=='beat')choose('beat');hands.querySelector('output').textContent=beat.textContent;icon.classList.remove('clap');void icon.offsetWidth;icon.classList.add('clap')});
 const steps=document.createElement('div');steps.className='feet158';
 for(let i=1;i<=4;i++){const n=document.createElement('span');n.textContent='👣 '+i;steps.append(n)}
 hands.querySelector('output').before(steps);
 let timer=0,period=600;
 const tempo=Playroom.btn(hands,'ゆっくり',()=>{
   stopPulse();period=period===600?860:600;
   tempo.textContent=period===600?'ゆっくり':'いつもの はやさ';tempo.setAttribute('aria-pressed',period===860)
 });
 tempo.className='idea157';tempo.hidden=true;
 const pulse=Playroom.btn(hands,'▶ ４はく × ４',()=>{
   if(timer){stopPulse();return}
   document.querySelector('#uta-end').click();let i=0;
   pulse.textContent='■ とめる';
   function tick(){
     if(i===16||!document.querySelector('#scr-uta.active')||document.hidden||mode!=='beat'){stopPulse();return}
     paintBeat(i);
     if(musicEnabled())try{
       const ctx=ac(),o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
       o.frequency.value=i%4?460:730;g.gain.setValueAtTime(.095,t);g.gain.exponentialRampToValueAtTime(.0001,t+.09);
       o.connect(g);g.connect(Feel.output(ctx));o.start();o.stop(t+.1)
     }catch{}
     i++;timer=setTimeout(tick,period)
   }
   tick()
 });
 pulse.className='pulse158';
 function paintBeat(n){
   [...steps.children].forEach((s,i)=>s.classList.toggle('now',i===n%4));
   if(!Feel.still()&&!PREF.calm)icon.animate?.([{transform:'scale(.9)'},{transform:'scale(1)'}],{duration:180})
 }
 function stopPulse(){clearTimeout(timer);timer=0;pulse.textContent='▶ ４はく × ４';[...steps.children].forEach(s=>s.classList.remove('now'))}
 let freeBeat=0;
 beat.addEventListener('click',()=>{if(!timer)paintBeat(freeBeat++)});
 document.querySelector('#songs').addEventListener('click',stopPulse,true);
 document.querySelector('#uta-end').addEventListener('click',stopPulse);
 window.addEventListener('pagehide',stopPulse);
 try{const prev=localStorage.getItem('asobi-uta-view');if(['listen','beat','sing'].includes(prev))mode=prev}catch{}
 choose(mode);
})();