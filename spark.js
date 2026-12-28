/* Time-free experiments. Every scene is available independently. */
(function(root){
 'use strict';
 const moves={u:[0,-1,'↑'],d:[0,1,'↓'],r:[1,0,'→']};
 function trace(program){
   let x=0,y=1;
   const path=[[x,y]];
   for(const key of program){
     const [dx,dy]=moves[key];x+=dx;y+=dy;
     if(y<0||y>2||x>3)return {path,reason:'edge'};
     if(y===1&&(x===1||x===2))return {path,reason:'rock'};
     path.push([x,y]);
   }
   return {path,reason:x===3&&y===1?'goal':'short'};
 }
 const progress=(seq,secret)=>seq[0]!==secret[0]?0:seq[1]!==secret[1]?1:2;
 if(typeof module!=='undefined'&&module.exports){module.exports={trace,progress};return;}
 const ui=document.getElementById('scr-spark');
 const find=s=>ui.querySelector(s);
 const titles=['はしの スイッチ','ほたるの 花','ふたつの はし','くもの みち','うみの とうだい'];
 const goals=['どの スイッチで はしが でる？','ふたつの 花で あかりを ともそう','どの じゅんで はしが つながる？','いわを よけて はたまで いこう'];
 const piece={a:'●',b:'▲',c:'◆',u:'↑',d:'↓',r:'→'};
 const names={a:'あか まる',b:'あお さんかく',c:'きいろ ひしがた',u:'うえ',d:'した',r:'みぎ'};
 const button=(id,text,attr='')=>'<button type="button" data-s="'+id+'" '+attr+'>'+text+'</button>';
 const label=k=>'<i class="piece-'+k+'">'+(level===1?(k==='a'?'✿':'✽'):piece[k])+'</i>';
 const brief=seq=>seq.split('').map(label).join(' ');
 const calm=()=>PREF.calm||matchMedia('(prefers-reduced-motion: reduce)').matches;
 let level=0,sessions,paused=false,job=0;
 function fresh(n){
   const pool=['ab','ab','abc','udr','ab'][n];
   const start=Math.floor(Math.random()*pool.length);
   const secret=pool[start]+(n===2?pool[(start+1+Math.floor(Math.random()*2))%3]:'');
   return {secret,seq:'',log:[],demo:n===0,raised:n===0?2:0,won:false,paths:new Set(),x:0,y:1,
     msg:['ふたつ いっしょに おすよ。',PlayLevel.value('spark')<0?'花を ひとつずつ おせるよ。':'ゆびを ２ほん つかってみよう。',PlayLevel.value('spark')>0?'３つの いろを １かいずつ つかおう。':'ふたつ えらんで「ためす」を おそう。','↑ と ↓ は １こずつ、→ は ３こ つかえるよ。','ふねに あかりを とどけよう。どっちから ためす？'][n]};
 }
 let cancelBridge=()=>{};
 function stop(){cancelBridge();RushStudio.stop();document.querySelector('.spark-film[open]')?.close();clearHeld();clearTimeout(job);paused=false;}
 function record(seq,result){
   const s=sessions[level];
   s.log=s.log.filter(r=>r.seq!==seq);
   if(level===0&&s.guess&&seq==='a'){
     s.report='よそう　'+s.guess+'　→　けっか　'+(result==='はしが でた'?'でた':'でない');
     s.guess=null;
   }
   s.log.unshift({seq,result});s.log.length=Math.min(s.log.length,3);
 }
 function lighthouse(){
   // Vector scenery stays sharp when the board resizes. Only the beam and water move.
   return `<svg class="beacon" aria-hidden="true" viewBox="0 0 960 340" preserveAspectRatio="xMidYMid slice">
     <defs>
       <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#192658"/><stop offset=".58" stop-color="#8268a0"/><stop offset="1" stop-color="#ffb888"/></linearGradient>
       <linearGradient id="bay" x2="0" y2="1"><stop stop-color="#437b9e"/><stop offset="1" stop-color="#143365"/></linearGradient>
       <radialGradient id="shine"><stop stop-color="#ffffcd"/><stop offset=".4" stop-color="#ffda61" stop-opacity=".8"/><stop offset="1" stop-color="#ffcb45" stop-opacity="0"/></radialGradient>
     </defs>
     <rect width="960" height="340" fill="url(#dusk)"/>
     <circle cx="714" cy="92" r="32" fill="#fff6bd"/>
     ${Array.from({length:52},(_,i)=>'<circle cx="'+(i*317%960)+'" cy="'+(i*71%162)+'" r="'+(1+i%3*.6)+'" fill="#fff5c8"/>').join('')}
     <path fill="#3f467a" d="M0 220V141Q86 130 163 196Q246 140 365 211L630 214Q743 160 802 181Q880 113 960 157V225Z"/>
     <path fill="url(#bay)" d="M0 209H960V340H0Z"/>
     <g stroke-linecap="round" stroke="#8fcadc" stroke-width="4" opacity=".57">
     ${Array.from({length:36},(_,i)=>'<path d="M'+(i*127%960)+' '+(216+i*31%122)+'h'+(18+7*(i%5))+'"/>').join('')}</g>
     <g transform="translate(699 201)">
       <path d="M0 19H93L78 39H18Z" stroke="#402f50" stroke-width="4" fill="#ea6349"/>
       <path d="M23 17L38 0H66V17Z" stroke="#402f50" stroke-width="4" fill="#fff9da"/>
       <rect x="43" y="4" width="17" height="9" rx="3" fill="#446899"/>
       <circle class="porthole" cx="50" cy="29" r="5" fill="#782f39"/>
       <path d="M53 -1V-18H76L68 -12L76 -6H53" stroke="#fff2ce" stroke-width="3" fill="#ffcf42"/>
     </g>
     <path fill="#27375a" d="M288 293Q296 236 377 248Q421 196 513 224Q635 212 666 293Z"/>
     <g class="rays"><path d="M479 102L-30 11V181Z M481 102L990 11V181Z" fill="#fff7b4" opacity=".57"/><circle cx="480" cy="100" r="119" fill="url(#shine)"/></g>
     <g stroke="#542e4c" stroke-width="5" stroke-linejoin="round">
       <path d="M447 125H513L534 259H426Z" fill="#ffeac8"/>
       <path d="M443 154H517L522 185H438ZM433 215H527L534 259H426Z" fill="#f36452" stroke="none"/>
       <path d="M460 259V232A20 20 0 0 1 500 232V259Z" fill="#433961"/>
       <rect class="lantern" x="445" y="81" width="70" height="49" rx="8" fill="#586594"/>
       <path d="M431 80L480 45L529 80Z" fill="#ff755e"/><circle cx="480" cy="43" r="7" fill="#ffdb75"/>
       <rect x="427" y="124" width="106" height="13" rx="5" fill="#ed8455"/>
       <path d="M462 81V124M498 81V124" stroke-width="4"/>
     </g><path d="M280 293Q480 266 670 293Q480 310 280 293" fill="#7abccc"/>
   </svg>`;
 }
 function scene(s){
   const night=level===1,route=level===3;
   const controls=level>1&&level!==4?'':['a','b'].map(k=>{
     const name=night?(k==='a'?'ももいろの 花':'あおい 花'):names[k];
     return button(k,night?'':'<span></span>','class="touch-target key-'+k+'" aria-label="'+name+'" aria-pressed="false"');
   }).join('');
   const flag='<span class="spark-flag" aria-hidden="true"></span>';
   const scenery=level===4?lighthouse():route?flag:night?
     '<div class="lamp"><div class="flame"></div></div>':
     '<canvas class="timber" aria-hidden="true" data-size="'+s.raised+'"></canvas>'+flag;
   const glints=Array.from({length:16},(_,i)=>'<i style="--x:'+(i*41%97)+'%;--y:'+(12+i*29%78)+'%;--t:'+(-i*.23)+'s"></i>').join('');
   return '<div class="spark-scene scene-'+level+(level===4?' scene-0 ':' ')+(s.demo?'demo':s.won?'won':s.lit?'lit-once':'')+'">'+scenery+
     '<div class="spark-player">'+TravelArt.star+'</div><div class="glints">'+glints+'</div>'+controls+
     (s.demo?'<span class="sample-tag">おてほん</span>':'')+'</div>';
 }
 function move(x,y){
   const player=find('.spark-player');
   player.style.left=(level===3?16.3+x*22.45:level===1?8:x?83:15)+'%';
   player.style.top=(level===3?13+y*31:level===1?27:46)+'%';
 }
 const pageKey='asobi-spark-page';
 function preserve(){
   if(paused||!sessions?.length)return;
   try{localStorage.setItem(pageKey,JSON.stringify({level,pages:sessions.map(s=>({...s,paths:[...s.paths]}))}))}catch{}
 }
 function reopen(){
   level=0;sessions=titles.map((_,i)=>fresh(i));
   try{
     const saved=JSON.parse(localStorage.getItem(pageKey));
     if(!saved||!Number.isInteger(saved.level)||!sessions[saved.level])return;
     const safe=v=>typeof v==='string'&&v.length<180&&!/[<>&]/.test(v);
     const route=v=>typeof v==='string'&&/^[udr]{0,5}$/.test(v);
     saved.pages.forEach((v,i)=>{
       const s=sessions[i];if(!s||!safe(v.msg)||!/^[abcudr]{1,3}$/.test(v.secret)||!(i===3?route(v.seq):/^[abc]{0,3}$/.test(v.seq)))return;
       s.seq=v.seq;s.secret=v.secret;s.msg=v.msg;s.demo=false;
       s.log=v.log.filter(e=>/^[abcudr]{1,5}$/.test(e.seq)&&safe(e.result)).slice(0,3);
       s.raised=[0,1,2].includes(v.raised)?v.raised:0;
       if(i===1)s.lights=Number.isSafeInteger(v.lights)&&v.lights>=0?Math.min(2,v.lights):0;
       if(i===0){
         if(v.guess==='でる'||v.guess==='でない')s.guess=v.guess;
         if(safe(v.report))s.report=v.report;
         for(const t of s.log)if(t.seq==='ab'&&t.result==='でない')t.result='はしが でた'
       }
       for(const k of ['won','discovered','lit'])s[k]=!!v[k];
       if(i===3){
         s.paths=new Set(v.paths.filter(route));
         if(route(v.previous)){s.previous=v.previous;s.lastPath=trace(v.previous).path;if(s.won)[s.x,s.y]=s.lastPath.at(-1)}
       }
     });level=saved.level;
   }catch{}
 }
 function render(crossing=false,keep=false){
   preserve();
   cancelBridge();
   const s=sessions[level],route=level===3,solo=level<2||level===4;
   clearHeld();
   const options=solo?'':(route?'udr':'abc').split('').map(k=>{
     const used=s.seq.split(k).length-1;
     const full=route&&used>=(k==='r'?3:1)&&s.edit==null;
     return button(k,label(k),'class="pad pad-'+k+'" aria-label="'+names[k]+'" '+(full?'disabled':''));
   }).join('');
   const seq=solo?'':'<div class="spark-slots">'+Array.from({length:route?5:PlayLevel.value('spark')>0?3:2},(_,i)=>button('slot',s.seq[i]?label(s.seq[i]):i+1,'data-index="'+i+'" aria-label="'+(i+1)+'ばん '+(s.seq[i]?names[s.seq[i]]+' を はずす':'から')+'" '+(s.seq[i]?'':'disabled'))).join('')+button('undo','↶','aria-label="ひとつ もどす"')+'</div>';
   const log=level===0?['a','b','ab'].map(k=>{
      const item=s.log.find(r=>r.seq===k);
      if(!item&&s.log.length)return button('look157',brief(k)+'　？','class="lab-photo untried157" data-combo="'+k+'" aria-label="'+[...k].map(c=>names[c]).join(' と ')+'の ばしょを みる"');
      return '<span class="lab-photo">'+brief(k)+(item?Fine.evidence(0,item):'')+' '+(!item?'？':'<i class="'+(item.result==='はしが でた'?'with-bridge':'')+'"></i>'+item.result)+'</span>';
   }).join(''):route&&s.paths.size?[...s.paths].map(keys=>'<span>✓ '+brief(keys)+'</span>').join(''):s.log.map(row=>'<span>'+brief(row.seq)+Fine.evidence(level,row)+'　'+row.result+'</span>').join('');
   const tabs=titles.map((t,i)=>button('level',Tinker.badge(i)+t,'data-index="'+i+'" aria-pressed="'+(i===level)+'"')).join('');
   ui.classList.toggle('quiet',calm());
   const pace=PlayLevel.value('spark');
   const prompts=pace<0?['ひとつずつ おして くらべよう','花を ひとつずつ おしてみよう','はんぶん でたら １こめを のこそう','↑ か ↓ から はじめよう']:
     pace>0?['ひとつだけで はしを だそう','ふたつの 花を ２かい ともそう','３つの いろを じゅんに おそう','ちがう みちを ２つ みつけよう']:goals;
   ui.innerHTML='<div class="topbar">'+button('exit','⌂ きょうは おしまい')+'<strong>ひらめきラボ</strong>'+PlayLevel.button('spark')+button('name','<span data-star-name></span> ✎','aria-label="なまえを かえる"')+'</div>'+
     '<div class="spark-body '+(solo?'hands':'')+'"><nav aria-label="ほかの めんへ">'+tabs+button('water',Tinker.badge(5)+'スイッチ','class="discover-start" aria-label="水門・風車・気球の スイッチ"')+button('sky',Tinker.badge(6)+'そらの たび','class="discover-start"')+'</nav><h2>'+(level===4?(pace>0?'ひとつだけで あかりを つけよう':'とうだいの あかりを つけよう'):prompts[level])+'</h2>'+
     scene(s)+'<div class="spark-message '+(s.won?'success':'')+'" role="status">'+(s.won?'<strong>✓ できた！</strong>':level===0&&s.discovered?'<strong>✓ クリアずみ</strong>':s.demo?'<span data-star-name></span> が ':'')+s.msg+'</div>'+
     seq+(solo?'':'<div class="spark-row">'+options+button('try',route?'うごかす':'ためす','class="spark-run"')+'</div>')+
     '<div class="spark-log" aria-label="ためした けっか">'+(log|| (level===0?'赤と 青の スイッチを おしてみよう':level===1?'絵の 花に さわってみよう':' '))+'</div>'+
     '<footer>'+(level===0?button('guess',s.guess?'よそう　'+s.guess:'よそうする'):'')+(route&&s.previous?button('last','さっきの みち'):'')+button('hint','ヒント')+button('reset','やりなおす')+(level===0?button('again','おてほん'):'')+
     (solo?button('assist',latch?'１本ゆび ✓':'１本ゆび','aria-pressed="'+latch+'"'):'')+
     ((s.won||level===0&&s.discovered)&&level<4?button('next','つぎの めんへ','class="spark-run"'):'')+'</footer></div>';
   find('[data-pace]').disabled=paused;
   if(PlayLevel.value('spark')>0&&level===1){
     const pair=document.createElement('span');pair.className='glow-progress';
     pair.setAttribute('aria-label','ひかり '+Math.min(2,s.lights||0)+' / 2');
     pair.innerHTML=[0,1].map(i=>'<i class="'+((s.lights||0)>i?'glowing':'')+'">'+((s.lights||0)>i?'✦':'○')+'</i>').join('');
     find('.spark-scene').append(pair)
   }
   if(!level&&s.report&&!s.demo&&!s.guess){
     const r=document.createElement('strong');r.className='prediction';r.textContent=s.report;
     find('.spark-log').prepend(r)
   }
   if(route&&s.lastPath){
     s.lastPath.slice(1).forEach(([x,y],i)=>{
       const mark=document.createElement('span');mark.className='sky-step'+(s.seq!==s.previous||paused?' faint':'');
       mark.textContent=i+1;mark.style.left=(16.3+x*22.45)+'%';mark.style.top=(13+y*31)+'%';
       find('.spark-scene').append(mark);
     });
   }
   if(!route&&!s.demo&&level<3&&level!==1&&s.won&&!crossing)s.x=1;
   Journey.showNames();move(s.x,s.y);
   const player=find('.spark-player');
   TravelArt.react(player,crossing?'watch':s.won?'joy':s.demo||s.lit||s.raised===1?'idea':s.log.length||s.seq?'think':'watch');
   if(!route&&level!==1&&level!==4&&s.raised){
     const canvas=find('.timber'),msg=find('.spark-message');
     if(crossing){
       msg.classList.remove('success');msg.textContent='はしが でた！';
       find('.spark-scene').classList.add('crossing');
     }
     cancelBridge=PlayMotion.bridge(canvas,player,s.raised,crossing,s.demo,calm()||!crossing&&(s.won||keep),()=>{
       if(s.demo&&msg.isConnected&&msg.textContent.endsWith('ふたつ いっしょに おすよ。')){
         msg.lastChild.textContent=' が ふたつ おしたら、はしが でたよ。';
       }
       if(!crossing)return;
       s.x=1;
       find('.spark-scene').classList.remove('crossing');
       TravelArt.react(player,'joy');
       msg.classList.add('success');msg.replaceChildren(elSuccess(),document.createTextNode(s.msg));
       celebrate(s);
     },keep&&crossing);
   }
 }
 function elSuccess(){
   const mark=document.createElement('strong');mark.textContent='✓ わたれた！';return mark;
 }
 function say(msg){
   TravelArt.react(find('.spark-player'),'idea');
   const el=find('.spark-message');
   el.classList.remove('success');el.textContent=msg;
 }
 function bridgeLesson(){
   const film=document.createElement('dialog');
   film.className='spark-film';film.setAttribute('aria-label','はしの おてほん');
   film.innerHTML='<header>ふたつの スイッチを いっしょに おそう<button>とじる</button></header>'+
     '<div class="spark-scene scene-0 lesson-stage" aria-hidden="true"><canvas class="timber"></canvas><span class="spark-flag"></span>'+
     '<div class="spark-player">'+TravelArt.star+'</div><div class="touch-target key-a"><span></span></div><div class="touch-target key-b"><span></span></div></div>'+
     '<footer><p role="status"></p><button>↻ もういちど</button></footer>';
   ui.append(film);
   const stage=film.querySelector('.lesson-stage'),canvas=stage.querySelector('canvas'),player=stage.querySelector('.spark-player'),msg=film.querySelector('p'),again=film.querySelector('footer button');
   let cancel=()=>{},id;
   function showDemo(){
     cancel();clearTimeout(id);
     canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
     player.style.left='15%';player.style.top='46%';
     TravelArt.react(player,'watch');
     stage.classList.remove('pressed');
     msg.textContent='白い わっかに ゆびを おいてね。';
     const press=()=>{
       stage.classList.add('pressed');
       msg.textContent='ふたつを いっしょに おすと…';
       cancel=PlayMotion.bridge(canvas,player,2,true,false,calm(),()=>{
         TravelArt.react(player,'joy');msg.textContent='はしが つながって わたれたね！'
       })
     };
     if(calm())press();else id=setTimeout(press,840)
   }
   again.onclick=showDemo;
   film.querySelector('header button').onclick=()=>film.close();
   film.onclose=()=>{clearTimeout(id);cancel();film.remove()};
   film.showModal();showDemo();
 }
 // A local Blob lets Safari seek without byte-range requests to an offline cache.
 async function demoVideo(){
   if(level>1||document.querySelector('.spark-film[open]'))return;
   if(level===0)return bridgeLesson();
   const film=document.createElement('dialog');
   film.className='spark-film';film.setAttribute('aria-label','ゆびの おてほん');
   film.innerHTML='<header>ゆびを おく ところを みてね<button>とじる</button></header><video muted playsinline></video><footer><p role="status">よみこみちゅう…</p><button disabled>▶ みる</button></footer>';
   document.body.append(film);
   const player=film.querySelector('video'),msg=film.querySelector('p');
   const play=film.querySelector('footer button');
   play.onclick=()=>{
     if(!player.paused){player.pause();return;}
     if(player.ended)player.currentTime=0;
     player.play().catch(()=>{msg.textContent='どうがが ひらけなかったよ。';});
   };
   player.onplay=()=>play.textContent='とめる';
   player.onpause=()=>play.textContent='▶ みる';
   player.onended=()=>play.textContent='↻ もういちど';
   let url='';
   film.querySelector('button').onclick=()=>film.close();
   film.addEventListener('close',()=>{
     player.pause();player.removeAttribute('src');if(url)URL.revokeObjectURL(url);film.remove();
   },{once:true});
   film.showModal();
   try{
     const response=await fetch('spark-demo1.mp4');
     if(!response.ok)throw Error('demo unavailable');
     const clip=await response.arrayBuffer();
     if(!film.open)return;
     url=URL.createObjectURL(new Blob([clip],{type:'video/mp4'}));
     player.muted=true;player.src=url;play.disabled=false;
     player.onerror=()=>{msg.textContent='どうがが ひらけなかったよ。';};
     msg.textContent='白い わっかが ゆびだよ。';
     if(!calm())await player.play().catch(()=>{msg.textContent='▶ で みられるよ。';});
   }catch(_){msg.textContent='どうがが ひらけなかったよ。';}
 }
 function celebrate(s){
   ModeCoach.praise(level===3?'yayRoute':level===1?'yayLight':'yayLab');
   sfx('yay');
 }
 function experiment(k){
   const s=sessions[level],night=level===1,both=k==='ab';
   s.demo=false;s.x=0;
   const hard=PlayLevel.value('spark')>0;
   if(level===4){
      s.won=k===s.secret||(!hard&&both);s.lit=s.won;
      s.msg=s.won?(both?'とうだいが ひかった！ ひとつなら？':'ひとつで ひかった！ ふねに とどいたよ！'):
        both?'ひとつずつ ためそう':'まだ くらいね。もう かたほうは？';
      record(k,s.won?'ついた':'くらいまま');render();
      for(const color of k)find('.key-'+color).classList.add('tested');
      if(s.won)celebrate(s);return;
    }
    if(night&&both)s.lights=(s.lights||0)+1;
   s.won=hard?(night?both&&s.lights>=2:k===s.secret):both||(!night&&k===s.secret);
   if(level===0&&s.won)s.discovered=true;
   // The experiment has the same physical outcome as the demo at every difficulty.
   // On hard the discovery is specifically to operate the bridge with one contact.
   s.raised=(s.won||!night&&both)?2:0;
   s.lit=night&&both;
   const effect=night?(s.lit?'ついた':'くらいまま'):(s.raised===2?'はしが でた':'でない');
   record(k,effect);
   s.msg=night?(both?'あかりが ついたよ！':'花が ひとつ ひかったね。もうひとつは？'):
     both?(s.won?'ふたつで はしが でた！ ひとつなら？':'ふたつで はしが でたよ。ひとつずつ ためそう'):s.won?'ひとつでも はしが でたね！':'はしは まだ みずの なか。ほかの おしかたは？';
   if(level===0&&s.discovered){
     const remaining=['a','b'].find(c=>!s.log.some(entry=>entry.seq===c));
     if(remaining)s.msg+=(remaining==='a'?'　あかだけも ためす？':'　あおだけも ためす？');
     else s.msg+='　'+(s.secret==='a'?'あか':'あお')+' だけでも わたれるね！';
   }
   if(hard&&both&&!s.won)s.msg=night?'１かい ともったよ！ あと １かい！':'はしが でた！　つぎは ひとつで ためそう。';
   render(!night&&s.won);
   for(const color of k)find('.key-'+color).classList.add('tested');
   if(night&&s.won)celebrate(s);
 }
 // An experiment starts when a target is held. Different contact IDs must
 // overlap on different targets. A solo trial is scored only on release.
 const held=new Map(),pinned=new Set();
 let latch=false;
 function clearHeld(){
   held.clear();pinned.clear();
   ui.querySelectorAll('.touch-target').forEach(b=>b.setAttribute('aria-pressed','false'));
 }
 function cancelHeld(){
   if(!held.size&&!pinned.size)return;
   clearHeld();render();
 }
 function down(id,k){
   if(held.has(id)||[...held.values()].includes(k))return;
   cancelBridge();if(level===0)move(0,1);
   held.set(id,k);sfx('pop');
   find('.key-'+k).setAttribute('aria-pressed','true');
   if(held.size===2){experiment('ab');return;}
   const scene=find('.spark-scene');
   scene.classList.remove('demo','won','lit-once');
   scene.classList.add('holding');
   say(latch?'そのまま もうひとつを おしてね。':level===1?'そのまま もうひとつの 花に さわろう':'はなして ためす？　もうひとつも おす？');
 }
 function single(k){
   if(held.size&&[...held.values()].includes(k)){experiment(k);return;}
   down('pin-'+k,k);
 }
 ui.addEventListener('pointerdown',e=>{
   const b=e.target.closest('.touch-target');
   if(!b||e.button!==0)return;
   e.preventDefault();
   b.setPointerCapture(e.pointerId);
   if(latch){pinned.add(e.pointerId);return;}
   down(e.pointerId,b.dataset.s);
 });
 ui.addEventListener('pointerup',e=>{
   const b=e.target.closest('.touch-target');
   if(b&&latch&&pinned.delete(e.pointerId)){single(b.dataset.s);return;}
   if(held.has(e.pointerId))experiment(held.get(e.pointerId));
 });
 for(const type of ['lostpointercapture','pointercancel'])ui.addEventListener(type,e=>{
   pinned.delete(e.pointerId);if(held.has(e.pointerId))cancelHeld();
 });
 window.addEventListener('blur',cancelHeld);
 window.addEventListener('resize',cancelHeld);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHeld();});
 window.addEventListener('keydown',e=>{
   if(!ui.classList.contains('active')||(level>1&&level!==4)||e.repeat||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return;
   const k={KeyZ:'a',KeyM:'b'}[e.code];if(k){e.preventDefault();down(e.code,k);}
 });
 window.addEventListener('keyup',e=>{if(held.has(e.code))experiment(held.get(e.code));});
 function run(){
   const s=sessions[level],route=level===3;
   if(!s.seq){say('まずは ひとつ えらんでね。');return;}
   s.x=0;s.y=1;s.won=false;
   if(!route){
     const extend=s.raised===1;
     s.raised=progress(s.seq,s.secret);
     const hard=PlayLevel.value('spark')>0;
     const last='abc'.split('').find(k=>!s.secret.includes(k));
     s.won=s.raised===2&&(!hard||last===s.seq[2]);
     if(!s.won&&s.raised===2)s.raised=1;
     record(s.seq,['そのまま','はんぶん','つながった'][s.raised]);
     s.msg=['はしは まだ みずの なか。はじめの いろを かえてみる？','はんぶん でたよ！ ２ばんめは どうする？','ふたつの はしが つながった！'][s.raised];
     if(hard&&!s.won&&s.seq.startsWith(s.secret))s.msg='２こ あってるよ！ のこりの いろは？';
     render(s.won,extend);return;
   }
   const {path,reason}=trace(s.seq);
   let step=0;
   paused=true;s.msg='どこまで いけるかな？';render();
   const tick=()=>{
     [s.x,s.y]=path[step];move(s.x,s.y);
     const slots=ui.querySelectorAll('[data-s=slot]');
     slots.forEach((b,i)=>b.classList.toggle('current',i===step-1));
     if(++step<path.length){job=setTimeout(tick,calm()?0:420);return;}
     job=setTimeout(()=>{
       paused=false;
       const goal=reason==='goal';
       if(goal)s.paths.add(s.seq);
       s.won=goal&&(PlayLevel.value('spark')<=0||s.paths.size===2);
       const result={goal:'とうちゃく',edge:'そらの はし',rock:'いわ',short:'とちゅう'}[reason];
       s.msg=goal?(s.paths.size===2?'おなじ やじるしで、ふたつの みちを みつけたね！':'とうちゃく！ おなじ やじるしで べつの みちも あるよ。'):
         reason==='short'?'ここまで きたよ。つぎは どっち？':path.length+'こめで '+result+'に ついたよ。そこを かえてみる？';
       if(goal&&!s.won)s.msg='ひとつめの みち！ ちがう みちも ためそう。';
       s.previous=s.seq;s.lastPath=path;record(s.seq,result);render();if(s.won)celebrate(s);
       if(!goal&&reason!=='short')ui.querySelectorAll('[data-s=slot]')[path.length-1]?.classList.add('current');
     },calm()?0:380);
   };tick();
 }
 ui.addEventListener('click',e=>{
   const b=e.target.closest('button[data-s]');if(!b||b.disabled)return;
   const k=b.dataset.s,s=sessions[level],n=Number(b.dataset.index);
   if(b.classList.contains('touch-target')){
     if(e.detail===0&&!e.pointerType){if(latch)single(k);else experiment(k);}
     return;
   }
   if(held.size)cancelHeld();
   if(k==='look157'){
     const keys=b.dataset.combo;
     ui.querySelectorAll('.touch-target').forEach(p=>p.classList.toggle('try157',keys.includes(p.dataset.s)));
     find('.spark-message').textContent=[...keys].map(c=>names[c]).join(' と ')+'　どうなるかな？';return
   }
   if(k==='assist'){
     latch=!latch;render();
     say(latch?'ひとつずつ おすと、ゆびを はなしても のこるよ。':level===1?'ゆびを ２ほん つかってみよう。':'スイッチを おしてね。');return;
   }
   if(k==='exit'){show('home');return;}
   if(k==='sky'){if(!paused)Discovery.sky();return}
   if(k==='name'){Journey.picker(true);return;}
   if(k==='level'||k==='next'){
     stop();level=k==='next'?level+1:n;
     latch=PlayLevel.value('spark')<0&&level===1;
     render();return;
   }
   if(k==='water'){clearHeld();Fine158.lab();return}
   if(k==='guess'){
     const d=Playroom.dialog('つぎは はしが でるかな？');
     d.querySelector('p').textContent='よそうと くらべて みよう。ちがっても はっけん！';
     d.querySelector('h2').textContent='● あかだけなら？';
     for(const g of ['でる','でない','よそう なし']){
       const option=Playroom.btn(d.querySelector('.play-row'),g,()=>{
       s.guess=g==='よそう なし'?null:g;d.close();render()
       });
       if(g!=='よそう なし')option.insertAdjacentHTML('afterbegin','<svg width="108" height="46" viewBox="0 0 100 46" style="display:block"><rect y="29" width="100" height="17" fill="#90dbf5"/><path fill="#39a071" d="M0 15h23v24H0zM77 15h23v24H77z"/><circle cx="12" cy="8" r="7" fill="#e84c61"/>'+(g==='でる'?'<rect x="20" y="14" width="60" height="7" fill="#a15c2d"/>':'')+'</svg>')
     }
     return
   }
   if(k==='watch'){RushStudio.stop();demoVideo();return;}
   if(k==='hint'){
    if(level===4){const clue='はしで ためしたみたいに、ひとつずつ おしてみよう';say(clue);RushStudio.say(clue);return;}
    const last=level===2&&PlayLevel.value('spark')>0&&s.seq.startsWith(s.secret);
     ModeCoach.tip('lab',level===1&&latch?4:last?5:level,say);
     if(level<2)find('.spark-message').insertAdjacentHTML('beforeend',' '+button('watch',level===0?'▶ うごきを みる':'▶ どうがで みる'));
     return;
   }
   if(k==='reset'||k==='again'){
     stop();
     const freshState=fresh(level);
     if(k==='reset'&&(level<2||level===4)){freshState.demo=false;freshState.raised=0;freshState.msg='どれを ためす？';}
     freshState.discovered=s.discovered;freshState.secret=s.secret;freshState.paths=s.paths;freshState.log=s.log;
     sessions[level]=freshState;render();return;
   }
   if(paused)return;
   sfx('pop');
   if(k==='last'){s.seq=s.previous;s.edit=null;s.won=false;s.x=0;s.y=1;s.msg='かえる やじるしを えらぼう';render();return}
   if(k==='try'){s.edit=null;run();return;}
   if(level<2)return;
   if(level===3&&k==='slot'&&s.edit!==n){s.edit=n;s.msg=(n+1)+'ばんめを どれに かえる？';render();ui.querySelectorAll('[data-s=slot]')[n]?.classList.add('current');return;}
   if(level===3&&s.edit!=null&&'udr'.includes(k)){
     const list=[...s.seq],i=s.edit;s.edit=null;
     const swap=list.findIndex((v,j)=>v===k&&i!==j);
     if(swap>=0&&list.filter(v=>v===k).length>=(k==='r'?3:1))list[swap]=list[i];
     list[i]=k;s.seq=list.join('');
   }
   else if(k==='undo')s.seq=s.seq.slice(0,-1);
   else if(k==='slot')s.seq=s.seq.slice(0,n)+s.seq.slice(n+1);
   else if(s.seq.length<(level===2?PlayLevel.value('spark')>0?3:2:5))s.seq+=k;
   else{say('かえたい ところを おすと、はずせるよ。');return;}
   s.edit=null;
   const keep=level===2&&s.raised===1&&s.seq[0]===s.secret[0];
   s.raised=keep?1:0;s.x=0;s.y=1;s.won=false;
   s.msg=s.seq?'ならべた ところを おすと、はずせるよ。':'どれから ためす？';
   render(false,keep);
 });
 PlayLevel.on('spark',v=>{
   stop();latch=v<0&&level===1;
   sessions.forEach((s,i)=>{
     if(s.won&&i!==level)return;
     s.won=false;s.lit=false;s.lights=0;s.demo=false;s.raised=0;s.x=0;s.y=1;
     if(i===2&&v<=0)s.seq=s.seq.slice(0,2);
     s.msg=i===1&&v<0?'花を ひとつずつ おせるよ':i===2&&v>0?'いろを １かいずつ つかおう':'どれから ためす？';
   });render();
 });
 root.Spark={enter(){reopen();latch=level===1&&PlayLevel.value('spark')<0;render();
   if(sessions[level].seq||sessions[level].log.length){
     const d=Playroom.dialog(titles[level]);const row=d.querySelector('.play-row');
     Playroom.btn(row,'つづきから',()=>d.close());
     Playroom.btn(row,'このめんを はじめから',()=>{sessions[level]=fresh(level);d.close();render()});
   }
 },leave(){preserve();stop()}};
})(typeof window==='undefined'?globalThis:window);
