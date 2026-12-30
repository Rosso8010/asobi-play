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
 function stop(){root.LanternLab?.close();cancelBridge();RushStudio.stop();document.querySelector('.spark-film[open]')?.close();clearHeld();clearTimeout(job);paused=false;}
 function record(seq,result){
   const s=sessions[level];
   s.log=s.log.filter(r=>r.seq!==seq);
   if(level===0&&s.guess&&seq===(s.guessKey||'a')){
     s.reportKey=seq;s.reportGuess=s.guess;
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
 function landscape(s){
   return 'spark-scene scene-'+level+(level===4?' scene-0 ':' ')+(s.demo?'demo':s.won?'won':s.lit?'lit-once':'')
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
   return '<div class="'+landscape(s)+'">'+scenery+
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
         s.guessKey=v.guessKey==='b'?'b':'a';
         if(safe(v.report)){
           s.report=v.report;s.reportKey=v.reportKey==='b'?'b':'a';
           s.reportGuess=v.reportGuess==='でない'||v.report.includes('よそう　でない')?'でない':'でる'
         }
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
 // A 58px log should not decode the full scene again. The water, banks and
 // wooden crossing use the same geometry in both states, even without sound.
 function river164(on){
   return '<svg class="river164" viewBox="0 0 88 52" aria-hidden="true">'+
      '<rect x="1" y="1" width="86" height="50" rx="10" fill="#c5ebfa"/>'+
      '<path d="M1 33Q12 29 25 33T48 33T71 33L87 33V41Q87 51 77 51H11Q1 51 1 41Z" fill="#299ab8"/>'+
      '<path d="M30 41h8m11-3h9" stroke="#e0faf7" stroke-width="3" stroke-linecap="round"/>'+
      '<path d="M1 21H19V51H11Q1 51 1 41ZM87 21H69V51H77Q87 51 87 41Z" fill="#6d9d56"/>'+
      '<path d="M3 20H20M68 20H85" stroke="#307656" stroke-width="6" stroke-linecap="round"/>'+
      (on?'<path d="M15 20H73" stroke="#643821" stroke-width="9" stroke-linecap="round"/>'+
        '<path d="M15 20H73" stroke="#ffc65f" stroke-width="5" stroke-dasharray="8 2"/>'+
        '<path d="M19 21V9Q44 18 69 9V21" fill="none" stroke="#88502f" stroke-width="3" stroke-linejoin="round"/>':'')+'</svg>'
 }
 // Keep each prediction attached to the switch it concerns. A forecast is
 // a plan, never an observation. A preview cannot operate a switch.
 function keyArt164(k){
   const red=k==='a';
   return '<svg class="labKey164" viewBox="0 0 54 40" aria-hidden="true"><ellipse cx="27" cy="25" rx="25" ry="13" fill="#593e38"/><ellipse cx="27" cy="22" rx="25" ry="13" fill="#f9c966" stroke="#865435" stroke-width="2"/><path d="M5 15a22 12 0 0 0 44 0v5a22 12 0 0 1-44 0Z" fill="'+(red?'#a92a41':'#2e4c94')+'"/><ellipse cx="27" cy="15" rx="22" ry="12" stroke="#fff" stroke-width="2" fill="'+(red?'#e54752':'#3277cb')+'"/>'+(red?'<ellipse cx="27" cy="15" rx="7" ry="6" fill="#fff"/>':'<path d="M27 8L36 21H18Z" fill="white"/>')+'</svg>'
 }
 function riverLog164(s){
   return ['a','b','ab'].map(k=>{
     const item=s.log.find(r=>r.seq===k);
     const pending=s.guess&&(s.guessKey||'a')===k;
     const compared=!s.guess&&s.report&&(s.reportKey||'a')===k&&item;
     const forecast=pending?s.guess:compared?s.reportGuess:'';
     const legend=[...k].map(c=>names[c]).join(' と ');
     const key='<b class="labKeys164">'+[...k].map(keyArt164).join('')+'</b>';
     const note=forecast?'<strong class="prediction">'+'よそう '+forecast+'</strong>':'';
     const outcome=item?river164(item.result==='はしが でた')+'<em>'+(item.result==='はしが でた'?'でた':'でない')+'</em>':'<em class="labUnknown164">？</em>';
     const attr='data-combo="'+k+'" aria-label="'+legend+(note?'　よそう '+forecast:'')+(item?'　けっか '+(item.result==='はしが でた'?'はしが でた':'でない'):' の ばしょを みる')+'"';
     const body=key+'<div class="labResult164">'+outcome+'</div>'+note;
     return item?'<span class="lab-photo" role="img" '+attr+'>'+body+'</span>':button('look157',body,'class="lab-photo untried157" '+attr)
   }).join('')
 }
 function forecast164(s){
   const {d,row,msg}=Fine.panel('どっちを ためす？',true);
   d.classList.add('sparkForecast164');
   let choice=s.guessKey||'a';
   const selectors=document.createElement('div');selectors.className='forecastSwitches';row.before(selectors);
   const options=['a','b'].map(k=>{
      const button=Playroom.btn(selectors,'',()=>{choice=k;paint()});
      button.innerHTML=keyArt164(k)+(k==='a'?'あか だけ':'あお だけ');
      return button
   });
   function paint(){
     options.forEach((b,i)=>b.setAttribute('aria-pressed',String(choice==='ab'[i])));
     msg.textContent=(choice==='a'?'あか':'あお')+' だけで はしが でるかな？'
   }
   for(const g of ['でる','でない','よそう なし']){
     const option=Playroom.btn(row,g,()=>{
       s.guess=g==='よそう なし'?null:g;s.guessKey=choice;
       d.close();preserve();
       const ledger=find('.spark-log'),predict=find('[data-s=guess]');
       ledger.innerHTML=ledger.lastTrial=riverLog164(s);predict.textContent=s.guess?'よそうを かえる':'よそうする';
       if(s.guess){
         if(!find('.spark-scene.crossing'))cancelBridge();
         const scene=find('.spark-scene');
         scene.querySelectorAll('.touch-target').forEach(el=>el.classList.toggle('try157',el.dataset.s===choice));
         say((choice==='a'?'あか':'あお')+' だけを おして たしかめよう')
       }else{
         ui.querySelectorAll('.try157').forEach(el=>el.classList.remove('try157'));
         say('すきな スイッチを おしてみよう')
       }
     });
     if(g!=='よそう なし')option.insertAdjacentHTML('afterbegin',river164(g==='でる'))
   }
   paint();d.showModal()
 }
 // A trial is local to the switches. Keep the backdrop, sign, keys and canvas mounted.
 function refreshExperiment(s,log){
   const stage=find('.spark-scene'),message=find('.spark-message'),next=find('[data-s=next]');
   stage.className=landscape(s);
   stage.querySelector('.sample-tag')?.remove();
   stage.querySelector('.glow-progress')?.remove();
   stage.querySelectorAll('.touch-target').forEach(b=>b.classList.remove('tested','invite163','try157'));
   const canvas=stage.querySelector('.timber');
   if(canvas){
     canvas.dataset.size=s.raised;
     if(!s.raised){
       const c=canvas.getContext('2d');
       c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);c.restore()
     }
   }
   message.className='spark-message'+(s.won?' success':'');
   message.textContent=s.msg;
   if(s.won)message.prepend(elSuccess());
   const ledger=find('.spark-log');
   // Comparing the same pair twice should leave the three pictures in place.
   if(ledger.lastTrial!==log){ledger.innerHTML=log;ledger.lastTrial=log}
   else ledger.querySelectorAll('[data-combo]').forEach(b=>b.classList.remove('solo163','pair163'));
   if(!level){
     const guess=find('[data-s=guess]'),title=s.guess?'よそうを かえる':'よそうする';
     if(guess.textContent!==title)guess.textContent=title;
   }
   if((s.won||level===0&&s.discovered)&&level<4){
     if(!next)find('.spark-body footer').insertAdjacentHTML('beforeend',button('next','つぎの めんへ','class="spark-run"'))
   }else next?.remove()
 }
 function render(crossing=false,keep=false,trial=false){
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
   const log=level===0?riverLog164(s):route&&s.paths.size?[...s.paths].map(keys=>'<span>✓ '+brief(keys)+'</span>').join(''):s.log.map(row=>'<span>'+brief(row.seq)+Fine.evidence(level,row)+'　'+row.result+'</span>').join('');
   ui.classList.toggle('quiet',calm());
   const reuse=trial&&solo&&!s.demo&&!!find('.spark-scene.scene-'+level);
   if(reuse)refreshExperiment(s,log);
   else{
   const tabs=titles.map((t,i)=>button('level',Tinker.badge(i)+t,'data-index="'+i+'" aria-pressed="'+(i===level)+'"')).join('');
   const pace=PlayLevel.value('spark');
   const prompts=pace<0?['ひとつずつ おして くらべよう','花を ひとつずつ おしてみよう','はんぶん でたら １こめを のこそう','↑ か ↓ から はじめよう']:
     pace>0?['ひとつだけで はしを だそう','ふたつの 花を ２かい ともそう','３つの いろを じゅんに おそう','ちがう みちを ２つ みつけよう']:goals;
   ui.innerHTML='<div class="topbar">'+button('exit','⌂ きょうは おしまい')+'<strong>ひらめきラボ</strong>'+PlayLevel.button('spark')+button('name','<span data-star-name></span> ✎','aria-label="なまえを かえる"')+'</div>'+
     '<div class="spark-body '+(solo?'hands':'')+(!level?' riverLab164':'')+'"><nav aria-label="ほかの めんへ">'+tabs+button('water',Tinker.badge(5)+'スイッチ','class="discover-start" aria-label="水門・風車・気球の スイッチ"')+button('sky',Tinker.badge(6)+'そらの たび','class="discover-start"')+button('beam',Tinker.badge(7)+'ひかりの森','class="lanternTab164" aria-label="ひかりの もり　16めん"')+'</nav><h2>'+(level===4?(pace>0?'ひとつだけで あかりを つけよう':'とうだいの あかりを つけよう'):prompts[level])+'</h2>'+
     scene(s)+'<div class="spark-message '+(s.won?'success':'')+'" role="status">'+(s.won?'<strong>✓ できた！</strong>':s.demo?'<span data-star-name></span> が ':'')+s.msg+'</div>'+
     seq+(solo?'':'<div class="spark-row">'+options+button('try',route?'うごかす':'ためす','class="spark-run"')+'</div>')+
     '<div class="spark-log" aria-label="ためした けっか">'+(log|| (level===0?'赤と 青の スイッチを おしてみよう':level===1?'絵の 花に さわってみよう':' '))+'</div>'+
     '<footer>'+(level===0?button('guess',s.guess?'よそうを かえる':'よそうする'):'')+(route&&s.previous?button('last','さっきの みち'):'')+button('hint','ヒント')+button('reset','やりなおす')+(level===0?button('again','おてほん'):'')+
     (solo?button('assist',latch?'１本ゆび ✓':'１本ゆび','aria-pressed="'+latch+'"'):'')+
     ((s.won||level===0&&s.discovered)&&level<4?button('next','つぎの めんへ','class="spark-run"'):'')+'</footer></div>';
   }
   find('[data-pace]').disabled=paused;
   if(PlayLevel.value('spark')>0&&level===1){
     const pair=document.createElement('span');pair.className='glow-progress';
     pair.setAttribute('aria-label','ひかり '+Math.min(2,s.lights||0)+' / 2');
     pair.innerHTML=[0,1].map(i=>'<i class="'+((s.lights||0)>i?'glowing':'')+'">'+((s.lights||0)>i?'✦':'○')+'</i>').join('');
     find('.spark-scene').append(pair)
   }
   if(!reuse)find('.spark-log').lastTrial=log;
   if(route&&s.lastPath){
     s.lastPath.slice(1).forEach(([x,y],i)=>{
       const mark=document.createElement('span');mark.className='sky-step'+(s.seq!==s.previous||paused?' faint':'');
       mark.textContent=i+1;mark.style.left=(16.3+x*22.45)+'%';mark.style.top=(13+y*31)+'%';
       find('.spark-scene').append(mark);
     });
   }
   if(!route&&!s.demo&&level<3&&level!==1&&s.won&&!crossing)s.x=1;
   if(!reuse)Journey.showNames();
   move(s.x,s.y);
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
      record(k,s.won?'ついた':'くらいまま');render(false,false,true);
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
   render(!night&&s.won,false,true);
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
   if(!held.size)ui.querySelectorAll('.touch-target.tested').forEach(b=>b.classList.remove('tested'));
   held.set(id,k);sfx('pop');
   find('.key-'+k).setAttribute('aria-pressed','true');
   if(held.size===2){experiment('ab');return;}
   const scene=find('.spark-scene');
   scene.classList.remove('demo','won','lit-once');
   scene.classList.add('holding');
   if(!level){
     const other=k==='a'?'b':'a';
     find('.spark-log [data-combo="'+k+'"]')?.classList.add('solo163');
     find('.spark-log [data-combo="ab"]')?.classList.add('pair163');
     find('.key-'+other)?.classList.add('invite163')
   }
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
     say([...keys].map(c=>names[c]).join(' と ')+'　どうなるかな？');return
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
   if(k==='beam'){
     if(!paused){
       stop();root.LanternLab.open(()=>{if(ui.classList.contains('active'))render(false,true)})
     }
     return
   }
   if(k==='water'){clearHeld();Fine158.lab();return}
   if(k==='guess'){forecast164(s);return}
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


// 光の森. One physical ray model for drawing, clues and the stage checks.
// Directions advance clockwise (R,D,L,U). G is a lamp, F a passing flower,
// # a rock. M and N are / and \, A/a and B/b share a spindle. + or *
// lets light continue AND reflects a second ray. No timers decide success.
(function(root){
 'use strict';
 const dirs='RDLU',step=[[1,0],[0,1],[-1,0],[0,-1]];
 const worlds=['こもれびの 森','花の ぬけみち','水晶の ほらあな','ふたごの 夜空'];
 const grids=[
   ["ひとすじの 光","..G..",".....","R.N..","..#.."],
   ["ふたつの かど","..N..G","......","R.N.#.","..#..."],
   ["小さな たき","G..D..","......","M..N.#","...#.."],
   ["木の トンネル","......G",".M..M..","..#....","RN..M.N",".#..#.."],
   ["花に とどけ","..N.M..",".......","R.M.M.G",".......","..MFN.."],
   ["ひみつの 花だん","...D...",".N.N.M.",".F.#...",".M.M.N.","...G..."],
   ["いわの うら","..NF.M.","N.N..ML","...#...","G......","..M..M."],
   ["おかえりの みち","..NFM..",".......","R.N.N.M","..M.N..","......G"],
   ["水晶の ふたすじ","..G.G.","......","R.+.N.","....#."],
   ["しずくの 音",".....G","R.*..N","...#..","..M..G","..#..."],
   ["水の まど","...N..G",".#.....","R..+.M.","...#...",".G...N."],
   ["みっつの あかり","..N..G.","......G","R.+.*.N","...#...","G...N.."],
   ["ふたごの かがみ","..a..G","......","R.a.#.","..#..."],
   ["せいざの かど","......G",".N..M..","..#....","Ra..A.N",".#..#.."],
   ["星空の ダンス","..a..B.",".....G.","R.+...B","..#....","G.....a"],
   ["星の子の 天の川","..aFM...","........","R.a.N.*G","..M.M...",".N...G..",".M....N."]
 ];
 const levels=grids.map(([title,...rows],index)=>{
   const w=rows[0].length,h=rows.length,cells=rows.join(''),start=[...cells].findIndex(v=>dirs.includes(v));
   const controls=[],groups=new Map(),byCell=new Map(),lamps=[];
   for(let i=0;i<cells.length;i++){
     const v=cells[i];
     if('MNABab'.includes(v)){
       const group='MN'.includes(v)?i:v.toUpperCase();
       if(!groups.has(group)){groups.set(group,controls.length);controls.push([])}
       const bit=groups.get(group);
       byCell.set(i,bit);controls[bit].push(i)
     }
     if(v==='G')lamps.push(i)
   }
   return {title,w,h,cells,start,controls,byCell,lamps,flower:cells.indexOf('F'),index}
 });
 const tilt=(m,i,turns)=>Number('Nab*'.includes(m.cells[i]))^((turns>>m.byCell.get(i))&1);
 function trace(m,turns){
   const {w,h,cells,start}=m,edges=[],lit=new Set(),heard=new Set(),seen=new Set(),seenMirrors=[],ends=[];
   const queue=[[start,dirs.indexOf(cells[start])]];
   for(let j=0;j<queue.length;j++){
     const [a,d]=queue[j],x=a%w,y=(a/w)|0;
     if(seen.has(a*4+d))continue;
     seen.add(a*4+d);
     const [dx,dy]=step[d],u=x+dx,v=y+dy;
     if(u<0||u>=w||v<0||v>=h){
       ends.push({a,d,at:-1});edges.push([a,d,.48]);continue
     }
     const i=u+v*w,t=cells[i];
     if(t==='#'||i===start){edges.push([a,d,.67]);ends.push({a,d,at:i});continue}
     edges.push([a,d,1]);
     if(t==='G'){lit.add(i);continue}
     if(t==='F')heard.add(i);
     if(m.byCell.has(i))seenMirrors.push(i);
     if(t==='+'||t==='*'){
       queue.push([i,d]);queue.push([i,d^(t==='+'?3:1)])
     }else if(m.byCell.has(i))queue.push([i,d^(tilt(m,i,turns)?1:3)]);
     else queue.push([i,d])
   }
   return {edges,lit,ends,seenMirrors,bloom:heard.has(m.flower),won:lit.size===m.lamps.length}
 }
 // Reason about the nearest route; reveal just one place to inspect.
 function clue(m,turns,flower=false){
   let goal=-1,distance=1e3;
   for(let k=0;k<(1<<m.controls.length);k++){
     let d=0;for(let r=turns^k;r;r&=r-1)d++;
     if(d>=distance)continue;
     const out=trace(m,k);
     if(out.won&&(!flower||out.bloom)){distance=d;goal=k}
   }
   if(goal<0||goal===turns)return -1;
   const diff=i=>((goal^turns)>>m.byCell.get(i))&1;
   return trace(m,turns).seenMirrors.find(diff)??Array.from(m.byCell.keys()).find(diff)??-1
 }
 // Only keep routes the child actually lit. Older saves contain an undo
 // array but no notebook. Ignore impossible or wrongly labelled routes.
 function readPage(m,s){
   const p={turns:0,done:false,flower:false,undo:[]};
   const valid=n=>Number.isInteger(n)&&n>=0&&n<(1<<m.controls.length);
   if(!valid(s?.turns))return p;
   p.turns=s.turns;
   p.done=s.done===true;
   p.flower=m.flower!==-1&&p.done&&s.flower===true;
   if(Array.isArray(s.undo))p.undo=s.undo.filter(valid).slice(-30);
   if(p.done){
     const verify=(n,kind)=>{
       if(!valid(n))return;
       const r=trace(m,n);
       if(r.won&&r.bloom===(kind==='bloom'))p[kind]=n
     };
     verify(s.plain,'plain');
     if(p.flower)verify(s.bloom,'bloom');
     // Migrate an old successful path only if it is still in local history.
     if(!p.plain&&!p.bloom){
       for(const n of [...p.undo,p.turns]){
         const o=trace(m,n);
         if(o.won&&(!o.bloom||p.flower))p[o.bloom?'bloom':'plain']=n
       }
     }
   }
   if(m.flower>=0&&p.done&&!p.flower&&s.seeking===true)p.seeking=true;
   return p
 }
 function rememberRoute(p,o){
   if(!o.won)return;
   p.done=true;
   p[o.bloom?'bloom':'plain']=p.turns;
   if(o.bloom){p.flower=true;delete p.seeking}
 }
 function flowerGoal(m,p,o){
   return m.flower>=0&&!p.flower&&(p.seeking||o.won&&!o.bloom)
 }
 if(typeof module!=='undefined'&&module.exports){
    module.exports.light={levels,trace,clue,tilt,step,readPage,rememberRoute,flowerGoal};return
 }
 const element=(name,cls)=>{const el=document.createElement(name);el.className=cls;return el};
 const wrap=(body,cls='')=>'<svg aria-hidden="true" class="'+cls+'" viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
 const sun='M50 4 63 34 96 38 71 60 77 93 50 76 22 93 29 60 4 38 37 34Z';
 const spark=(x,y,s)=>'<path d="M0 -7Q1 -1 5 0Q1 1 0 7Q-1 1 -5 0Q-1 -1 0 -7" transform="translate('+x+' '+y+') scale('+s+')" fill="#ffef96"/>';
 function outdoors(zone){
   const colors=[['#155884','#45aea3','#22716f','#155962','#0b4150'],
                 ['#55478e','#ed949f','#9a6181','#714875','#3f396e'],
                 ['#193068','#3b92b3','#356497','#254379','#162f55'],
                 ['#242154','#7764ae','#515793','#30356c','#152749']][zone];
   let out='<svg class="ll-sky" aria-hidden="true" viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="llDusk" x2="0" y2="1"><stop stop-color="'+colors[0]+'"/><stop offset=".8" stop-color="'+colors[1]+'"/></linearGradient></defs><path fill="url(#llDusk)" d="M0 0H1200V760H0Z"/>';
   out+='<circle cx="1051" cy="165" r="69" fill="#fff1c2" opacity=".16"/><circle cx="1051" cy="165" r="50" fill="#fff8d8"/>';
   for(let n=0;n<43;n++)out+=spark(n*271%1200,53+n*91%360,.47+n%4*.25);
   out+='<path fill="'+colors[2]+'" d="M0 350Q128 196 324 410T679 345T976 365Q1120 312 1200 318V760H0Z"/><path fill="'+colors[3]+'" d="M0 428Q216 322 471 565T941 477Q1130 386 1200 498V760H0Z"/>';
   for(let j=0;j<17;j++){
     const x=(j*203)%1270-42,y=512+(j*89)%145,k=.7+(j%5)*.15;
     out+='<g transform="translate('+x+' '+y+') scale('+k+')">';
     if(zone===2)out+='<path d="M-55 58L-36 -92 0 -127 31 -94 56 58" fill="#4897b9"/><path fill="#2f5d9c" d="M-34 -90L0 -127 30 -92 27 58H-16Z"/><path fill="#95cfe2" d="M-36 -92L0 -127 30 -92 -9 -71Z"/>';
     else out+='<path d="M-9 78L-6 -48H6L10 78" fill="'+colors[4]+'"/><path fill="'+colors[4]+'" d="M-47 16Q-67 16 -52 -9L-30 -41H-40Q-56 -43 -43 -62L-20 -98H-27Q-39 -98 -28 -117L-7 -158Q0 -170 9 -156L34 -111Q41 -98 28 -98H21L46 -58Q56 -41 39 -41H30L56 -3Q69 16 46 16Z"/>';
     out+='</g>'
   }
   out+='<path d="M0 561Q195 488 365 659T894 625T1200 573V760H0Z" fill="'+colors[4]+'"/>';
   for(let n=0;n<40;n++){
     const x=n*137%1200,y=576+(n*47)%205;
     out+='<g transform="translate('+x+' '+y+') rotate('+(n%5*13-34)+')"><path d="M0 -26Q23 -14 0 6Q-18 -12 0 -26" fill="'+colors[2]+'"/><path d="M2 -14V12" stroke="'+colors[1]+'" stroke-width="3"/></g>';
     if(n%3===0)out+=spark(x+18,y-44,1)
   }
   return out+'</svg>'
 }
 const mirror=(group)=>{
   const tag=group?'<g transform="translate(77 19)"><circle r="16.5" fill="'+(group==='A'?'#bf4972':'#8a58c6')+'" stroke="white" stroke-width="3"/>'+
     (group==='A'?'<circle r="7.5" fill="#fff"/>':'<path d="M0 -8L8 0 0 8 -8 0Z" fill="white"/>')+'</g>':'';
   return wrap('<circle cx="50" cy="54" r="44" fill="#0c2749"/><circle cx="50" cy="49" r="42" fill="#24527a" stroke="#9fe7f2" stroke-width="4"/>'+
    '<path d="M14 49C14 30 29 14 47 14M86 49C86 69 71 84 53 84" stroke="#9fe7f2" stroke-width="3"/>'+
    '<path d="M39 8L52 14 39 21M61 78L48 84 61 91" stroke="#9fe7f2" stroke-width="3"/>'+
    '<g class="ll-bend"><path stroke="#ffbb47" stroke-width="14"/><path stroke="#fffccb" stroke-width="7"/></g>'+
    '<g class="ll-turn"><path d="M26 76L74 28" stroke="#15355b" stroke-width="24"/><path d="M26 73L74 25" stroke="#f0ad50" stroke-width="19"/><path d="M26 72L74 24" stroke="#fff4b2" stroke-width="15"/><path d="M27 72L74 25" stroke="#56b4c8" stroke-width="8"/><path d="M29 69L72 26" stroke="#f9ffff" stroke-width="5"/><path d="M21 64L33 76M66 19L78 31" stroke="#fdbe65" stroke-width="7"/></g>'+tag)
 };
 function lantern(){
   return wrap('<g class="ll-aura">'+spark(12,17,1.32)+spark(89,64,1.1)+spark(91,12,.87)+'</g>'+
    '<path d="M36 24V17Q36 4 50 4T64 17V24" stroke="#a3e3da" stroke-width="6"/>'+
    '<rect class="ll-glass" x="18" y="24" width="64" height="57" rx="24" fill="#355a78" stroke="#a4dada" stroke-width="4"/>'+
    '<path d="M25 29Q17 28 22 20Q50 10 78 20Q83 28 75 29ZM28 79H72L78 86Q79 93 70 93H30Q20 93 22 86Z" fill="#ca7948" stroke="#ffcf83" stroke-width="4"/>'+
    '<path d="M29 81H71" stroke="#824449" stroke-width="3"/>'+
    '<path d="M36 49H40M60 49H64M46 58Q50 61 54 58" stroke="#bde2ec" stroke-width="5" class="ll-sleep"/>'+
    '<g class="ll-aura"><circle cx="38" cy="48" r="4" fill="#492b4d"/><circle cx="62" cy="48" r="4" fill="#492b4d"/><path d="M45 56Q50 64 55 56" stroke="#492b4d" stroke-width="4"/><path d="M28 56h5m34 0h5" stroke="#f39658" stroke-width="5"/></g>')
 }
 function flower(){
   return wrap('<path fill="#39b99a" d="M50 88Q13 88 10 59Q42 60 50 84Q58 59 90 59Q87 88 50 88"/><g class="ll-petal" fill="#a77ab8" stroke="#ffd7ef" stroke-width="3">'+[0,72,144,216,288].map(n=>'<ellipse cx="50" cy="23" rx="14" ry="19" transform="rotate('+n+' 50 46)"/>').join('')+'</g><circle cx="50" cy="46" r="14" fill="#ffdf62"/>'+spark(50,45,1.3))
 }
 const gem=wrap('<path fill="#467ddb" stroke="#bdf8ff" stroke-width="4" d="M50 7 93 50 50 93 7 50Z"/><path d="M7 50L50 7 33 50ZM50 93L33 50H66Z" fill="#59d7f0"/><path d="M93 50H66L50 7Z" fill="#d2fbff"/><path d="M33 50L50 7 66 50 50 93Z" fill="#a5d4ff"/>');
 const rock=wrap('<path d="M8 72L19 39 32 35 40 21 70 28 90 68Q93 78 80 80H20Q6 82 8 72" fill="#4f6385" stroke="#283f66" stroke-width="5"/><path d="M19 39L32 35 40 21 70 28 55 45 32 56Z" fill="#8aa7c4"/><path d="M32 56L20 71H71L55 45Z" fill="#687e9e"/><path d="M32 35Q6 38 10 21Q25 21 32 35M34 32Q25 9 46 9Q42 25 34 32" fill="#66d7b6"/>');
 function postcard(m,win,turns){
   let body='';
   for(let i=0;i<m.cells.length;i++){
     const x=(i%m.w)*12+6,y=Math.floor(i/m.w)*12+6,t=m.cells[i];
     let art='<circle r=".9" fill="#92c2d6"/>';
     if(i===m.start)art='<path d="'+sun+'" transform="scale(.13) translate(-50 -50)" fill="#ffdc60"/>';
     else if(t==='G')art='<circle r="4.4" stroke="#fff" stroke-width="1.4" fill="'+(win?'#ffde61':'#ed895a')+'"/>';
     else if(t==='F')art='<circle r="4.2" fill="#ed8ac3"/>';
     else if(t==='+'||t==='*')art='<path d="M-5 0L0 -5 5 0 0 5Z" fill="#6ed5ff"/>';
     else if(m.byCell.has(i))art='<path d="M-3.7 3.7L3.7 -3.7" transform="rotate('+(tilt(m,i,turns)?90:0)+')" stroke="#c9ffff" stroke-width="3" stroke-linecap="round"/>';
     body+='<g transform="translate('+x+' '+y+')">'+art+'</g>'
   }
   return '<svg viewBox="0 0 '+(m.w*12)+' '+(m.h*12)+'" aria-hidden="true">'+body+'</svg>'
 }
 function lightPath(m,outcome){
   let path='',chevrons='',ends='';
   for(const [a,d,len] of outcome.edges){
     const x=a%m.w*100+50,y=((a/m.w)|0)*100+50,[dx,dy]=step[d];
     path+='M'+x+' '+y+'l'+dx*len*100+' '+dy*len*100;
     if(len===1)chevrons+='<path transform="translate('+(x+dx*50)+' '+(y+dy*50)+') rotate('+d*90+')" d="M-6 -9L5 0 -6 9" fill="none" stroke="#b46121" stroke-width="5"/>'
   }
   for(const {a,d,at} of outcome.ends){
     const [dx,dy]=step[d],r=at===-1?41:59;
     const x=a%m.w*100+50+dx*r,y=Math.floor(a/m.w)*100+50+dy*r;
     ends+='<g transform="translate('+x+' '+y+') rotate('+d*90+')"><circle r="9" fill="#ffae43" stroke="#ffefbe" stroke-width="4"/><path d="M-2 -16l4 -7m-4 39l4 7" stroke="#ffdf7c" stroke-width="5"/></g>'
   }
   return '<g stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'" stroke="#ffc95b" opacity=".24" stroke-width="30"/><path d="'+path+'" stroke="#ffbf46" stroke-width="13"/><path d="'+path+'" stroke="#fffecc" stroke-width="6"/>'+chevrons+ends+'</g>'
 }
 // Draw the player's path at the same scale on both pages. The ray and
 // its forks use the playfield tracer. No sample answer is ever shown.
 function sketch(m,turns){
   const o=trace(m,turns),g=[];
   let ground='';
   for(let i=0;i<m.cells.length;i++){
     const x=i%m.w*100,y=Math.floor(i/m.w)*100,t=m.cells[i];
     ground+='<rect x="'+(x+3)+'" y="'+(y+3)+'" width="94" height="94" rx="20" fill="#fff" opacity=".055"/>';
     let icon='';
     if(i===m.start)icon='<path d="'+sun+'" fill="#ffce3d" stroke="white" stroke-width="5"/><path d="M38 48v4m24-4v4m-16 6q4 7 8 0" stroke="#292640" stroke-width="6" stroke-linecap="round"/>';
     else if(t==='F')icon=flower();
     else if(t==='G')icon=lantern();
     else if(t==='#')icon=rock;
     else if(t==='+'||t==='*')icon=gem;
     else if(m.byCell.has(i)){
       const a=tilt(m,i,turns)?90:0;
       icon='<g transform="rotate('+a+' 50 50)" stroke-linecap="round"><path d="M22 78L78 22" stroke="#155275" stroke-width="32"/><path d="M22 78L78 22" stroke="#82e4f0" stroke-width="21"/><path d="M22 78L78 22" stroke="#fff" stroke-width="9"/></g>';
       if(m.controls[m.byCell.get(i)].length>1)icon+='<circle cx="81" cy="20" r="13" fill="#db5077" stroke="#fff" stroke-width="5"/>'
     }
     if(icon)g.push('<g transform="translate('+x+' '+y+')" class="'+(o.lit.has(i)||t==='F'&&o.bloom?'lit':'')+'">'+icon.replace('<svg ','<svg width="100" height="100" ')+'</g>')
   }
   return '<svg aria-hidden="true" class="ll-drawing" viewBox="0 0 '+m.w*100+' '+m.h*100+'" fill="none">'+ground+lightPath(m,o)+g.join('')+'</svg>'
 }
 const storageKey='asobi-light-forest-v1';
 function load(){
   const book={level:0,pages:levels.map(()=>({turns:0,done:false,flower:false,undo:[]}))};
   try{
     const raw=JSON.parse(localStorage.getItem(storageKey));
     if(Number.isInteger(raw?.level)&&levels[raw.level])book.level=raw.level;
     book.pages=levels.map((m,i)=>readPage(m,raw?.pages?.[i]))
   }catch{}
   return book
 }
 let live;
 function close(){live?.close()}
 function open(returnToLab){
   if(live?.open)return;
   const book=load(),d=element('dialog','ll-room');
   live=d;
   d.setAttribute('aria-label','ひかりの もり');
   d.classList.toggle('ll-calm',Feel.still()||Feel.light()||!!PREF.calm);
   document.body.append(d);
   let m,page,g,beam,tip,info,count,undo,again,next,flowerBadge,art,outcome,clueIndex=-1,blocked=false;
   const pointers=new Map();
   const find=selector=>d.querySelector(selector);
   function save(){
     try{localStorage.setItem(storageKey,JSON.stringify(book));blocked=false}
     catch{blocked=true}
   }
   function buildMap(){
     pointers.clear();
     const scenes=worlds.map((name,chapter)=>{
       let cards='';
       for(let i=chapter*4;i<chapter*4+4;i++){
         const stage=levels[i],p=book.pages[i];
         cards+='<button type="button" data-light-index="'+i+'" '+(book.level===i?'aria-current="step"':'')+'>'+
            '<b>'+(i+1)+'</b>'+postcard(stage,p.done,p.turns)+'<span>'+stage.title+'</span>'+
            (p.done?'<i aria-label="できた">✓</i>':'')+(p.flower?'<em aria-label="花も さいた">✿</em>':'')+'</button>'
       }
       return '<section class="ll-group"><strong>'+name+'</strong><div>'+cards+'</div></section>'
     }).join('');
     d.classList.add('ll-select');
     d.innerHTML=outdoors(Math.floor(book.level/4))+'<header><button type="button" data-ll="back">‹ もどる</button><h2>どこで あそぶ？</h2><span class="ll-total">✓ '+book.pages.filter(p=>p.done).length+' / '+levels.length+'</span></header><div class="ll-list">'+scenes+'</div>';
     find('[aria-current]').focus({preventScroll:true})
   }
   function cell(t,i){
     if(i===m.start)return '<div class="ll-source">'+TravelArt.friend('watch')+'</div>';
     if(t==='G')return '<div class="ll-goal">'+lantern()+'</div>';
     if(t==='F')return '<div class="ll-flower">'+flower()+'</div>';
     if(t==='#')return '<div>'+rock+'</div>';
     if(t==='+'||t==='*')return '<div class="ll-gem">'+gem+'</div>';
     if(m.byCell.has(i))return '<button type="button" data-glass="'+i+'">'+mirror('MN'.includes(t)?'':t.toUpperCase())+'</button>';
     return '<div class="ll-empty"></div>'
   }
   function buildBook(){
     if(!page.plain&&!page.bloom)return;
     pointers.clear();clueIndex=-1;
     const rows=['plain','bloom'].filter(k=>page[k]!==undefined);
     if(rows.length===1&&page[rows[0]]!==page.turns)rows.push('now');
     const challenge=m.flower>=0&&page.plain!==undefined&&!page.flower;
     const cards=rows.map(k=>{
       const turns=k==='now'?page.turns:page[k];
       const name=k==='now'?'いまの みち':k==='bloom'?'花の みち':'ランプの みち';
       const seen=new Set(trace(m,turns).seenMirrors).size;
       const active=turns===page.turns;
       return '<button type="button" class="ll-page" data-route="'+k+'" '+(active?'aria-current="true"':'')+'>'+
        '<strong class="lit">'+(k==='bloom'?flower():k==='now'?mirror(''):lantern())+name+'</strong>'+
        sketch(m,turns)+'<span>光が あたった<wbr> かがみ　'+seen+' こ</span>'+
        '<b>'+(active?'✓ いま ここ':'この みちに もどる')+'</b></button>'
     }).join('');
     const goal=challenge?'<button type="button" data-ll="garden" class="lit">'+
       (page.seeking?lantern()+'ランプを めざす':flower()+'花にも とどける')+'</button>':'';
     d.classList.add('ll-notebook');
     d.innerHTML=outdoors(Math.floor(m.index/4))+
      '<header><button type="button" data-ll="return">‹ もどる</button><h2>みつけた みち</h2><span class="ll-number">'+(m.index+1)+' / '+levels.length+'</span></header>'+
      '<div class="ll-pages'+(rows.length===2?' ll-duo':'')+'">'+cards+'</div>'+
      '<div class="ll-question">'+TravelArt.friend('watch')+'<span>'+(rows.length===2?'どこで みちが かわった？':'どこで 光が まがった？')+'</span>'+goal+'</div>';
     find('[data-ll=return]').focus({preventScroll:true})
   }
   function reopen(k){
     const n=page[k];
     if((k==='plain'||k==='bloom')&&n!==undefined&&n!==page.turns){
       page.undo.push(page.turns);if(page.undo.length>30)page.undo.shift();
       page.turns=n;delete page.seeking
     }
     buildStage(book.level);find('[data-ll=book]').focus({preventScroll:true})
   }
   d.addEventListener('cancel',e=>{
     if(!d.classList.contains('ll-notebook'))return;
     e.preventDefault();reopen()
   });
   function buildStage(i){
     book.level=i;m=levels[i];page=book.pages[i];save();
     pointers.clear();clueIndex=-1;outcome=null;
     d.classList.remove('ll-select','ll-notebook');
     const zone=Math.floor(i/4);
     d.dataset.grove=zone;
     d.innerHTML=outdoors(zone)+
       '<header><button type="button" data-ll="close">‹ ラボへ</button><div><small>ひかりの もり　'+(i+1)+' / '+levels.length+'</small><h2>'+m.title+'</h2></div>'+
       '<button type="button" data-ll="choose"><i aria-hidden="true">▦</i> めんを えらぶ</button></header>'+
       '<div class="ll-stage"><div class="ll-field" style="--cols:'+m.w+';--rows:'+m.h+'">'+
       '<div class="ll-grid">'+Array.from(m.cells,cell).join('')+'</div>'+
       '<svg aria-hidden="true" class="ll-rays" viewBox="0 0 '+m.w*100+' '+m.h*100+'" fill="none" preserveAspectRatio="none"></svg></div></div>'+
       '<div class="ll-dock"><button type="button" data-ll="book" class="ll-tally">'+lantern()+'<span><b></b><small>みち ›</small></span>'+(m.flower>=0?'<span class="ll-bloom">'+flower()+'</span>':'')+'</button>'+
       '<div class="ll-think"><div class="ll-symbol"></div><div class="ll-copy" role="status"><strong></strong><span></span></div></div>'+
       '<nav aria-label="ひかりの もりの そうさ"><button data-ll="undo">↶ もどす</button><button data-ll="reset">↺ はじめから</button><button data-ll="hint">ヒント</button>'+
       '<button data-ll="next" hidden></button></nav></div>';
     g=find('.ll-grid');beam=find('.ll-rays');tip=find('.ll-copy strong');info=find('.ll-copy span');count=find('.ll-tally b');
     undo=find('[data-ll=undo]');again=find('[data-ll=reset]');next=find('[data-ll=next]');flowerBadge=find('.ll-bloom');art=find('.ll-symbol');
     draw('start');find('[data-ll=choose]').focus({preventScroll:true})
   }
   function tell(title,detail,sign){
     tip.textContent=title;
     info.textContent=blocked?'いまは ほぞんできないよ':detail;
     if(art.dataset.kind===sign)return;
     art.dataset.kind=sign;
     art.innerHTML=sign==='gem'?gem:sign==='goal'?lantern():sign==='joy'?TravelArt.friend('joy'):sign==='flower'?flower():sign==='pair'?mirror('A'):sign==='stone'?rock:mirror('')
   }
   function message(reason){
     const dest=m.lamps.length>1?'ぜんぶ ともそう':'ランプを ともそう';
     if(clueIndex>=0){
       const group=m.controls[m.byCell.get(clueIndex)].length>1;
       if(page.seeking){tell('花と ランプへ',group?'ペアで まわるよ':'わっかを みよう','flower');return}
       tell(group?'ペアの かがみ':'わっかを みよう',group?'ふたつ まわると どうなる？':'まわすと どっちへ いく？',group?'pair':'mirror');return
     }
     if(outcome.won){
       if(m.flower>=0&&!outcome.bloom&&!page.flower){
         tell('ともった！','花も とおれるかな？','flower');return
       }
       tell(m.lamps.length>1?'ぜんぶ ともった！':'ひかりが とどいた！',outcome.bloom?'花も ひらいたね！':m.index===levels.length-1?'どの みちが すきだった？':'かがみで 光が まがったね','joy');return
     }
     if(page.seeking){
       tell(outcome.bloom?'花が ひらいた！':'花と ランプへ',outcome.bloom?'つぎは ランプへ！':'花を とおる みちを さがそう','flower');return
     }
     const linked=m.controls.some(items=>items.length>1);
     const rock=outcome.ends.some(e=>e.at>=0&&m.cells[e.at]==='#');
     if(linked){
       tell('ペアで まわるよ',dest,'pair')
     }else if(m.lamps.length>1){
       tell('光が わかれるよ',outcome.lit.size?'のこり '+(m.lamps.length-outcome.lit.size)+'こに とどけよう':dest,'gem')
     }else if(reason==='start'||reason==='reset'||reason==='undo'){
       tell('かがみを タッチ！',dest,'mirror')
     }else if(outcome.bloom){
       tell('花が ひらいた！',dest,'flower')
     }else if(rock){
       tell('いわで とまったよ','まえの かがみを みよう','stone')
     }else tell('光は どこへ？','光が あたる かがみは？','mirror')
   }
   function draw(reason){
     const prev=outcome;
     outcome=trace(m,page.turns);
     rememberRoute(page,outcome);
     if(reason!=='start')save();
     beam.innerHTML=lightPath(m,outcome);
     // Continue the incoming ray inside the face of the dial, underneath
     // the rotating glass. Both sides meet at the same point of reflection.
     const through=new Map();
     const half=(i,x,y)=>{
       if(m.byCell.has(i))through.set(i,(through.get(i)||'')+'M50 50l'+x*46+' '+y*46)
     };
     for(const [i,d,length] of outcome.edges){
       const [x,y]=step[d];half(i,x,y);
       if(length===1)half(i+x+y*m.w,-x,-y)
     }
     const highlight=reason==='start'&&!page.turns&&m.index===0&&!page.done;
     for(const [i,bit] of m.byCell){
       const b=g.children[i],slant=tilt(m,i,page.turns),pair=m.controls[bit].length>1;
       const name=pair?(m.cells[i].toUpperCase()==='A'?'まる':'ひしがた')+'の ふたご':'かがみ';
       const line=through.get(i)||'';
       if(b.ray!==line){b.ray=line;b.querySelectorAll('.ll-bend path').forEach(path=>path.setAttribute('d',line))}
       if(b.dataset.turn===String(slant)&&b.classList.contains('ll-cue')===highlight&&!b.classList.contains('ll-hint'))continue;
       b.dataset.turn=slant;
       b.setAttribute('aria-label',name+'　うえから '+(1+Math.floor(i/m.w))+'　ひだりから '+(1+i%m.w)+'　'+(slant?'みぎさがり':'みぎあがり')+' を まわす');
       b.classList.toggle('ll-cue',highlight);
       b.classList.remove('ll-hint')
     }
     for(const i of m.lamps){
       g.children[i].classList.toggle('lit',outcome.lit.has(i))
     }
     if(m.flower>=0){
       g.children[m.flower].classList.toggle('lit',outcome.bloom);
       flowerBadge.classList.toggle('lit',outcome.bloom)
     }
     if(!prev||prev.won!==outcome.won)g.children[m.start].innerHTML=TravelArt.friend(outcome.won?'joy':'watch');
     count.textContent=outcome.lit.size+' / '+m.lamps.length;
     const notebook=count.closest('.ll-tally');
     notebook.disabled=!page.plain&&!page.bloom;
     notebook.classList.toggle('lit',outcome.won);
     notebook.setAttribute('aria-label','ランプ '+count.textContent+(notebook.disabled?'':'、みつけた みちを みる'));
     d.classList.toggle('ll-seeking',!!page.seeking);
     undo.disabled=!page.undo.length;again.disabled=!page.turns;
     d.classList.toggle('ll-won',outcome.won);
     next.hidden=!outcome.won;next.textContent=m.index===levels.length-1?'めんを えらぶ':'つぎへ ➜';
     const hint=find('[data-ll=hint]');
     hint.hidden=outcome.won&&(m.flower===-1||outcome.bloom||page.flower);
     hint.textContent=flowerGoal(m,page,outcome)?'花の ヒント':'ヒント';
     if(reason!=='start'){
       if(outcome.won&&!prev?.won)sfx('star');
       else if(outcome.lit.size>(prev?.lit.size||0)||outcome.bloom&&!prev?.bloom)sfx('drop');
       else sfx('pop')
     }
     message(reason)
   }
   function change(turns,reason){
     if(page.turns===turns)return;
     if(reason!=='undo'){
       page.undo.push(page.turns);if(page.undo.length>30)page.undo.shift()
     }
     page.turns=turns;clueIndex=-1;draw(reason)
   }
   function flip(b){
     if(!d.open||!g.contains(b)||d.classList.contains('ll-select'))return;
     const bit=m.byCell.get(+b.dataset.glass);
     if(bit!==undefined)change(page.turns^(1<<bit),'rotate')
   }
   d.addEventListener('pointerdown',e=>{
     const b=e.target.closest('[data-glass]');
     if(!b||e.button!==0)return;
     e.preventDefault();
     if([...pointers.values()].includes(b))return;
     pointers.set(e.pointerId,b);b.setPointerCapture(e.pointerId);
     b.classList.add('ll-hold')
   });
   function release(e){
     const b=pointers.get(e.pointerId);if(!b)return;
     pointers.delete(e.pointerId);b.classList.remove('ll-hold');
     if(e.type==='pointerup'&&b.contains(document.elementFromPoint(e.clientX,e.clientY)))flip(b)
   }
   function cancel(){
     for(const b of pointers.values())b.classList.remove('ll-hold');
     pointers.clear()
   }
   for(const e of ['pointerup','pointercancel','lostpointercapture'])d.addEventListener(e,release);
   window.addEventListener('resize',cancel);
   window.addEventListener('blur',cancel);
   document.addEventListener('visibilitychange',cancel);
   d.addEventListener('close',()=>{
     cancel();window.removeEventListener('resize',cancel);
     window.removeEventListener('blur',cancel);
     document.removeEventListener('visibilitychange',cancel);
     const current=live===d;if(current)live=null;
     d.remove();if(current)returnToLab?.()
   },{once:true});
   d.addEventListener('click',e=>{
     const b=e.target.closest('button');if(!b||b.disabled||!d.open)return;
     // Native keyboard/assistive activation only. The same pointer must
     // never turn a mirror a second time through a compatibility click.
     if(b.hasAttribute('data-glass')){
       if(e.detail===0&&!e.pointerType)flip(b);
       return
     }
     if(b.hasAttribute('data-light-index')){sfx('pop');buildStage(+b.dataset.lightIndex);return}
     if(b.hasAttribute('data-route')){sfx('pop');reopen(b.dataset.route);return}
     if(pointers.size)cancel();
     switch(b.dataset.ll){
       case 'close':d.close();break;
       case 'book':sfx('pop');buildBook();break;
       case 'return':reopen();break;
       case 'garden':
         if(page.seeking)delete page.seeking;else page.seeking=true;
         sfx('pop');reopen();break;
       case 'choose':buildMap();break;
       case 'back':buildStage(book.level);break;
       case 'next':
         if(!outcome.won)return;
         if(book.level+1<levels.length)buildStage(book.level+1);
         else buildMap();
         break;
       case 'hint':{
         // The lamp may go dark during a detour. Keep the requested goal
         // until the flower AND the lamp are lit, also across a reload.
         if(flowerGoal(m,page,outcome)&&!page.seeking){
           page.seeking=true;d.classList.add('ll-seeking');save()
         }
         clueIndex=clue(m,page.turns,!!page.seeking);
         for(const [i,k] of m.byCell)g.children[i].classList.toggle('ll-hint',k===m.byCell.get(clueIndex));
         sfx('pop');message('hint');break
       }
       case 'undo':if(page.undo.length)change(page.undo.pop(),'undo');break;
       case 'reset':if(page.turns)change(0,'reset');break
     }
   });
   d.addEventListener('cancel',e=>{if(d.classList.contains('ll-select')){e.preventDefault();buildStage(book.level)}});
   buildStage(book.level);
   d.showModal()
 }
 root.LanternLab={open,close};

})(typeof window==='undefined'?globalThis:window);
