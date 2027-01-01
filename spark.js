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
 function updateShip(s){
   const sea=find('.scene-4'),boat=find('.lab-boat');
   if(!sea||!boat)return;
   const step=s.signal||0;
   boat.style.transform='translate('+(771-step*65)+'px,'+(178+step*5)+'px)';
   sea.classList.toggle('sending',s.signal!=null);
   sea.classList.toggle('beaming',!!s.lit);
   sea.classList.toggle('docked',step===3);
   sea.querySelectorAll('.lab-buoy').forEach((b,i)=>b.classList.toggle('passed',i<step))
 }
 function lighthouse(){
   // Vector scenery stays sharp when the board resizes. Only the beam and water move.
   return `<svg class="beacon" aria-hidden="true" viewBox="0 0 960 340" preserveAspectRatio="xMidYMid slice">
     <defs>
       <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#152657"/><stop offset=".46" stop-color="#7669a7"/><stop offset=".69" stop-color="#ffc09d"/></linearGradient>
       <linearGradient id="bay" x2="0" y2="1"><stop stop-color="#437b9e"/><stop offset="1" stop-color="#143365"/></linearGradient>
       <radialGradient id="shine"><stop stop-color="#ffffcd"/><stop offset=".4" stop-color="#ffda61" stop-opacity=".8"/><stop offset="1" stop-color="#ffcb45" stop-opacity="0"/></radialGradient>
     </defs>
     <rect width="960" height="340" fill="url(#dusk)"/>
     <circle cx="754" cy="80" r="66" fill="url(#shine)" opacity=".38"/><circle cx="754" cy="80" r="30" fill="#fffbdb"/>
     <path fill="#f3c6db" opacity=".46" d="M628 112Q674 98 699 102Q718 83 754 105Q786 100 833 110Z M5 99Q36 81 64 94Q88 76 122 94Q151 93 170 100Z"/>
     ${Array.from({length:52},(_,i)=>'<circle cx="'+(i*317%960)+'" cy="'+(i*71%162)+'" r="'+(1+i%3*.6)+'" fill="#fff5c8"/>').join('')}
     <path fill="#675d92" d="M0 108Q91 97 157 158L217 139 308 178 374 141 577 196 696 156 805 179 950 111V234H0Z"/>
     <path fill="#333f71" d="M0 220V141Q86 130 163 196Q246 140 365 211L630 214Q743 160 802 181Q880 113 960 157V225Z"/>
     <g fill="#2b3659"><path d="M31 183V144L51 128L70 145V166L93 149L118 166V202H31ZM847 194V153L866 139L886 154V116L900 102L917 115V143L934 128L953 143V196Z"/></g>
     <path fill="none" stroke="#ffc267" stroke-width="6" stroke-dasharray="5 8" d="M42 148h20m-15 12h15m32 16h14M858 158h21m13-34h19m-18 11h17m25 14h12"/>
     <path fill="url(#bay)" d="M0 188Q180 181 365 189T960 186V340H0Z"/>
     <path fill="none" stroke="#ffdb9d" stroke-width="4" stroke-linecap="round" opacity=".8" d="M726 191h56m-50 9h32m-17 7h39m-50 11h20m-51 8h54M47 198h61m777 2h31m-36 14h48"/>
     <g stroke-linecap="round" stroke="#8fcadc" stroke-width="4" opacity=".57">
     ${Array.from({length:36},(_,i)=>'<path d="M'+(i*127%960)+' '+(216+i*31%122)+'h'+(18+7*(i%5))+'"/>').join('')}</g>
     <path d="M516 235H656M582 228V257M615 228V250M647 228V251" stroke-linecap="round" stroke="#704052" stroke-width="9"/>
     <path d="M526 232H658" stroke-linecap="round" stroke="#ffc376" stroke-width="6"/>
     <g class="lab-buoys">${[752,687,622].map((x,i)=>'<g class="lab-buoy" transform="translate('+x+' '+(230+i*10)+')"><ellipse rx="11" ry="4" cy="5" fill="#153460"/><circle r="7" stroke="#fff0d3" stroke-width="3" fill="#ce5a5e"/></g>').join('')}</g>
     <g class="lab-boat" style="transform:translate(771px,178px)">
       <path d="M-1 32Q24 47 49 39T116 37" stroke="#b1e6ff" stroke-width="5" fill="none" stroke-linecap="round"/>
       <path d="M0 19H93L78 39H18Z" stroke="#402f50" stroke-width="4" fill="#ea6349"/>
       <path d="M23 17L38 0H66V17Z" stroke="#402f50" stroke-width="4" fill="#fff9da"/>
       <rect x="43" y="4" width="17" height="9" rx="3" fill="#446899"/>
       <circle class="porthole" cx="50" cy="29" r="5" fill="#782f39"/>
       <path d="M53 -1V-18H76L68 -12L76 -6H53" stroke="#fff2ce" stroke-width="3" fill="#ffcf42"/>
     </g>
     <path fill="#203253" d="M280 295Q300 248 371 254Q418 202 522 232Q563 229 599 295Z"/>
     <path fill="#3c5280" d="M312 277L349 254L385 271L434 251 456 281Z"/>
     <path d="M285 290Q315 282 344 287T420 286T553 289L621 298 507 303 320 300Z" fill="#6ab3cb"/>
     <g class="rays"><path d="M480 100L-30 21V160Z M480 100L940 88V271Z" fill="#fffac4" opacity=".57"/><circle cx="480" cy="100" r="119" fill="url(#shine)"/></g>
     <g stroke="#542e4c" stroke-width="5" stroke-linejoin="round">
       <path d="M447 125H513L534 259H426Z" fill="#ffeac8"/>
       <path d="M443 154H517L522 185H438ZM433 215H527L534 259H426Z" fill="#f36452" stroke="none"/>
       <path d="M460 259V232A20 20 0 0 1 500 232V259Z" fill="#433961"/>
       <rect class="lantern" x="445" y="81" width="70" height="49" rx="8" fill="#586594"/>
       <path d="M431 80L480 45L529 80Z" fill="#ff755e"/><circle cx="480" cy="43" r="7" fill="#ffdb75"/>
       <rect x="427" y="124" width="106" height="13" rx="5" fill="#ed8455"/>
       <path d="M462 81V124M498 81V124" stroke-width="4"/>
     </g>
     <path d="M451 144L437 246" stroke="#fff9e3" stroke-width="6" opacity=".78"/>
     <path d="M504 139L523 256 502 256 496 140Z" fill="#552038" opacity=".21"/>
     <path d="M427 129V103H443M519 103H534V129M435 105V128M526 105V128" stroke="#532d4b" stroke-width="4" fill="none"/>
     <path d="M433 270H530M450 278H511" stroke="#526692" stroke-width="7" stroke-linecap="round"/>
     <circle cx="480" cy="103" r="13" fill="#283258"/><circle class="lamp-core" cx="480" cy="103" r="9" fill="#b9cce7"/>
     <path d="M38 320h110m62 -15h66m30 16h41m74-10h89m-61 12h33m184-18h34" stroke="#79c6dd" stroke-width="5" stroke-linecap="round" opacity=".67"/>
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
   const pollen='<svg class="pollen" aria-hidden="true" viewBox="0 0 1000 400" preserveAspectRatio="none" fill="none" stroke-linecap="round">'+
     ['M224 227Q319 62 492 191','M777 227Q674 62 504 191'].map((d,i)=>'<g class="trail-'+(i?'b':'a')+'"><path d="'+d+'" stroke="#ffe894" stroke-width="8" stroke-dasharray="1 25"/><path d="'+d+'" stroke="white" stroke-width="4" stroke-dasharray="1 25"/></g>').join('')+'</svg>';
   const scenery=level===4?lighthouse():route?'<div class="cloud-plan" aria-hidden="true"></div>'+flag:night?
     pollen+'<div class="lamp"><div class="flame"></div></div>':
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
     const route=v=>typeof v==='string'&&/^[udr]{0,5}$/.test(v)&&[...'udr'].every(k=>v.split(k).length<=cap(k)+1);
     saved.pages.forEach((v,i)=>{
       const s=sessions[i];if(!s||!safe(v.msg)||!/^[abcudr]{1,3}$/.test(v.secret)||!(i===3?route(v.seq):/^[abc]{0,3}$/.test(v.seq)))return;
       s.seq=v.seq;s.secret=v.secret;s.msg=v.msg;s.demo=i===0&&v.demo===true;
       s.log=v.log.filter(e=>/^[abcudr]{1,5}$/.test(e.seq)&&safe(e.result)).slice(0,3);
       s.raised=[0,1,2].includes(v.raised)?v.raised:0;
       if(i===4&&Number.isInteger(v.signal)&&v.signal>=0&&v.signal<=beaconCode.length)s.signal=v.signal;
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
         s.paths=new Set(v.paths.filter(k=>route(k)&&trace(k).reason==='goal'));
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
     const verdict=compared?(forecast==='でる')===(item.result==='はしが でた')?'✓':'↔':'';
     const changed=item&&s.log[0]===item&&s.log[1]&&s.log[1].result!==item.result;
     const body=key+'<div class="labResult164">'+outcome+'</div>'+note.replace('よそう ',verdict+' よそう ')+(changed?'<b class="diff166">↔</b>':'');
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
       ledger.innerHTML=ledger.lastTrial=riverLog164(s);predict.innerHTML=icon('guess')+(s.guess?'よそうを かえる':'よそう');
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
 const tools={
   exit:'M3 12L12 4 21 12M6 10V21H18V10M10 21V15H14V21',
   hint:'M8 15C8 12 5 12 5 8a7 7 0 0 1 14 0c0 4-3 4-3 7ZM9 18h6m-5 3h4',
   reset:'M4 10a8 8 0 1 1 1 7M4 4V10H10',
   try:'M7 4L20 12 7 20Z',again:'M7 4L20 12 7 20Z',undo:'M10 6L4 12 10 18M5 12H14Q21 12 20 19',guess:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
   next:'M3 12H20M13 5L20 12 13 19',last:'M4 11H15Q21 11 21 17V20M10 5L4 11 10 17',
   assist:'M8 16V4a2 2 0 0 1 4 0v7h4q5 0 4 5l-1 5H9l-6-7q0-3 2-2Z'
 };
 function icon(k){return '<svg aria-hidden="true" class="lab-picto" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="'+tools[k]+'"/></svg>'}
 function tool(k,t,extra){return button(k,icon(k)+t,extra)}
 function onward(s){
   if(level<4&&(s.won||!level&&s.discovered))return tool('next','つぎへ','class="spark-run"');
   if(level===4&&s.won)return tool('next',s.signal==null?'ふねを みちびく':'もういちど','class="spark-run"');
   return ''
 }
 const headerMark='<svg aria-hidden="true" viewBox="0 0 46 46" class="lab-flask">'+
   '<path fill="#c5f4ee" stroke="#175d68" stroke-width="2.6" d="M16 6H30V18L40 34Q43 41 35 41H11Q3 41 6 34L16 18Z"/>'+
   '<path fill="#159a9b" d="M14 24Q20 20 25 24T33 26L38 34Q41 39 35 39H11Q5 39 8 34Z"/>'+
   '<path d="M14 5H32" stroke="#175d68" stroke-width="5" stroke-linecap="round"/>'+
   '<path d="M25 19L28 26 36 27 30 32 31 40 25 36 18 40 19 32 13 27 22 26Z" fill="#ffd464" stroke="#fff" stroke-width="1.7"/>'+
   '<circle cx="37" cy="10" r="4" fill="#ff7d72"/><circle cx="10" cy="15" r="3.2" fill="#24b7b1"/></svg>';
 function labTabs(){
   const short=['はしの なぞ','ほたるの 花','ふたつの はし','くもの みち','とうだい','スイッチ','そらの たび','ひかりの 森'];
   const labels=[...titles,'水門・風車・気球の スイッチ','そらの たび　６めん','ひかりの もり　16めん'];
   return '<nav class="lab-isles" aria-label="ほかの あそびへ">'+short.map((t,i)=>
     button(i<5?'level':['water','sky','beam'][i-5],Tinker.badge(i)+'<span>'+t+'</span>',
       'aria-label="'+labels[i]+'" '+(i<5?'data-index="'+i+'" aria-pressed="'+(level===i)+'"':'aria-haspopup="dialog"'))
   ).join('')+'</nav>'
 }
 function caption(s,pace){
   if(level===4&&s.signal!=null)return s.won?'みなとに ついた！':'ふねに あいずを おくろう';
   if(level===4)return pace>0?'ひとつだけで とうだいを ともそう':'とうだいの あかりを つけよう';
   const prompts=pace<0?['ひとつずつ おして くらべよう','花を ひとつずつ おしてみよう','はんぶん でたら １こめを のこそう','↑ か ↓ から はじめよう']:
     pace>0?['ひとつだけで はしを だそう','ふたつの 花を ２かい ともそう','３つの いろを じゅんに おそう','ちがう みちを ２つ みつけよう']:goals;
   return prompts[level]
 }
 function labFooter(s,solo,route){
   return '<footer>'+(level===0?tool('guess',s.guess?'よそうを かえる':'よそう'):'')+(route&&s.previous?tool('last','まえの みち'):'')+
    tool('hint','ヒント')+tool('reset','やりなおす')+(level===0?tool('again','おてほん'):'')+
    (solo?tool('assist',latch?'１本ゆび ✓':'１本ゆび','aria-pressed="'+latch+'"'):'')+
    onward(s)+'</footer>'
 }
 // The three samples are evidence, never a shortcut for two-finger input.
 function sampleStrip(s){
   const night=level===1;
   return ['a','b','ab'].map(k=>{
     const t=s.log.find(r=>r.seq===k),on=t&&t.result==='ついた';
     const result=t?(on?'ともった':'まだ くらい'):'？';
     const held=[...k].map(c=>night?'<i class="petal-'+c+'" aria-hidden="true">✿</i>':keyArt164(c)).join('');
     const name=[...k].map(c=>night?(c==='a'?'ももいろの 花':'あおい 花'):names[c]).join('と');
     const pic='<svg viewBox="0 0 50 46" aria-hidden="true"><path d="M29 3Q5 8 13 30T44 28Q31 33 25 24T29 3" fill="#647fac"/><circle cx="34" cy="14" r="3" fill="#849fb9"/></svg>';
     const light='<svg viewBox="0 0 50 46" aria-hidden="true"><circle cx="25" cy="23" r="12" fill="#ffcc56" stroke="#cf7926" stroke-width="2"/><path d="M25 2v5m0 32v5M4 23h5m32 0h5M10 8l4 4m22 22 4 4M10 38l4-4m22-22 4-4" stroke="#e6992e" stroke-width="3" stroke-linecap="round"/></svg>';
     return '<div role="img" class="lab-sample'+(s.log[0]===t&&t?' latest':'')+'" aria-label="'+name+'　'+result+'"><b>'+held+'</b><i aria-hidden="true">›</i>'+(t?(on?light:pic):'<em>？</em>')+'</div>'
   }).join('')
 }
 const beaconCode=[true,false,true];
 function signals(s){
   return '<div class="signal-track" role="group" aria-label="ふねの あいず。つける、けす、つける">'+beaconCode.map((v,i)=>'<span class="'+(s.signal>i?'sent':s.signal===i?'now':'')+'"><b>'+(s.signal>i?'✓':i+1)+'</b><i aria-hidden="true" class="'+(v?'day':'night')+'">'+(v?'☀':'☾')+'</i>'+(v?'つける':'けす')+'</span>').join('')+'</div>'
 }
 function evidence(s){
   if(!level)return riverLog164(s);
   if(level===1||level===4)return level===4&&s.signal!=null?signals(s):sampleStrip(s);
   if(level===3&&s.paths.size)return Array.from(s.paths).map(keys=>'<span class="lab-found">✓ '+brief(keys)+'</span>').join('');
   if(!s.log.length)return '';
   return s.log.map(row=>'<span class="lab-finding">'+brief(row.seq)+'<em>'+row.result+'</em></span>').join('')
 }
 // A trial is local to the switches. Keep the backdrop, sign, keys and canvas mounted.
 function refreshExperiment(s,log){
   const stage=find('.spark-scene'),message=find('.spark-message'),next=find('[data-s=next]');
   stage.className=landscape(s);
   if(level===1&&s.log[0])stage.classList.add('flower-'+s.log[0].seq);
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
     const guess=find('[data-s=guess]'),title=s.guess?'よそうを かえる':'よそう';
     if(guess.textContent!==title)guess.innerHTML=icon('guess')+title;
   }
   const goto=onward(s);
   if(goto&&!next)find('.spark-body footer').insertAdjacentHTML('beforeend',goto);
   if(!goto)next?.remove();
   if(level===4){
     find('.spark-body h2').textContent=caption(s,PlayLevel.value('spark'));
     updateShip(s)
   }
 }
 // An instruction is both a tile on the desk and a landing spot on the sky.
 // The trail always ends on the last legal cloud. Previewing never grants a win.
 function layTrail(s){
   const field=find('.spark-scene');
   const layer=field.querySelector('.cloud-plan');
   if(!s.seq){layer.replaceChildren();return}
   const {path,reason}=trace(s.seq),stop=reason==='rock'||reason==='edge',j=path.length-1;
   const at=([x,y])=>[16.3+x*22.45,13+y*31],points=path.map(at);
   const draw=points.slice();
   if(stop){
     const [x,y]=points[j],[dx,dy]=moves[s.seq[j]];
     draw.push([x+dx*16.3,y+dy*11])
   }
   const coords=draw.map(c=>c.join(' ')).join(' ');
   const badge=(p,t,cls)=>'<b class="'+cls+'" style="left:'+p[0]+'%;top:'+p[1]+'%">'+t+'</b>';
   const start=path.length>1?points[0]:null;
   layer.innerHTML='<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">'+
     '<polyline points="'+coords+'" vector-effect="non-scaling-stroke" stroke="#eeffff" stroke-width="8"/>'+
     '<polyline points="'+coords+'" vector-effect="non-scaling-stroke" stroke="#205b97" stroke-width="4" stroke-dasharray="1 11"/></svg>'+
     points.slice(1).map((p,i)=>badge(p,i+1,s.edit===i?'edit':'' )).join('')+
     (start?badge(start,'★','origin'):'')+(stop?badge(draw[j+1],'!','stop'):'');
   if(stop)find('[data-s=slot][data-index="'+j+'"]')?.classList.add('blocked')
 }
 const cap=k=>k==='r'?3:1;
 function changes(s,route){
   const count=route?5:PlayLevel.value('spark')>0?3:2;
   const successes=level===2&&s.raised?(s.won?s.seq.length:s.seq.startsWith(s.secret)?2:1):0;
   ui.querySelectorAll('[data-s=slot]').forEach((tile,i)=>{
     const k=s.seq[i];
     if((k||'')!==tile.dataset.key){
       tile.dataset.key=k||'';
       tile.innerHTML=k?label(k):String(i+1);
       tile.setAttribute('aria-label',(i+1)+'ばん '+(k?(names[k]+(route?' を かえる':' を はずす')):'から'))
     }
     tile.classList.toggle('matched',i<successes);
     tile.classList.toggle('empty',!k);
     tile.classList.toggle('waiting',i===s.seq.length&&s.edit==null&&!s.won);
     tile.classList.toggle('current',s.edit===i);
     if(route)tile.setAttribute('aria-pressed',s.edit===i);
     tile.classList.remove('blocked');
     tile.disabled=!k||paused
   });
   ui.querySelectorAll('.lab-command .pad').forEach(pad=>{
     const k=pad.dataset.s,used=s.seq.split(k).length-1;
     const replacing=s.edit!=null,full=s.seq.length>=count;
     pad.disabled=paused||!replacing&&(full||route&&used>=cap(k)||!route&&count===3&&used>0);
     if(route){
       const n=cap(k)-used,swap=replacing&&!n;
       const t=swap?'⇄':String(n);
       if(pad.lastChild.textContent!==t)pad.lastChild.textContent=t;
       pad.setAttribute('aria-label',names[k]+(swap?' いれかえる':' あと '+n+'こ'))
     }
   });
   find('[data-s=try]').disabled=find('[data-s=undo]').disabled=!s.seq||paused;
   if(route){
     const old=find('[data-s=last]');
     if(!old&&s.previous)find('.spark-body footer').insertAdjacentHTML('afterbegin',tool('last','まえの みち'));
     if(old)old.disabled=paused;
     layTrail(s)
   }
 }
 function render(crossing=false,keep=false,trial=false){
   preserve();
   cancelBridge();
   const s=sessions[level],route=level===3,solo=level<2||level===4;
   clearHeld();
   const cells=route?5:PlayLevel.value('spark')>0?3:2;
   const options=solo?'':(route?'udr':'abc').split('').map(k=>button(k,label(k)+(route?'<small aria-hidden="true"></small>':''),'class="pad pad-'+k+'" aria-label="'+names[k]+'"')).join('');
   const seq=solo?'':'<div class="spark-slots">'+Array.from({length:cells},(_,i)=>button('slot','','data-index="'+i+'"')).join('')+button('undo',icon('undo'),'aria-label="ひとつ もどす"')+'</div>';
   const log=evidence(s);
   ui.classList.toggle('quiet',calm());
   const reuse=!!find('.spark-scene.scene-'+level)&&(solo?trial&&!s.demo:ui.querySelectorAll('[data-s=slot]').length===cells);
   if(reuse)refreshExperiment(s,log);
   else{
   const pace=PlayLevel.value('spark');
   const status='<div class="spark-message '+(s.won?'success':'')+'" role="status">'+(s.won?'<strong>✓ '+successLabel()+'</strong>':s.demo?'<span data-star-name></span> が ':'')+s.msg+'</div>';
   const desk=solo?'':'<div class="lab-command">'+seq+'<div class="spark-row">'+options+tool('try',route?'うごかす':'ためす','class="spark-run"')+'</div></div>';
   ui.innerHTML='<div class="topbar">'+tool('exit','ホーム','aria-label="ホームへ。きょうは おしまい"')+
     '<strong>'+headerMark+'ひらめきラボ</strong>'+PlayLevel.button('spark')+button('experiments','⚙ じっけん','class="nv166"')+
     button('name','<span data-star-name></span> ✎','aria-label="なまえを かえる"')+'</div>'+
     '<div class="spark-body lab-'+level+(solo?' hands':' planning')+(!level?' riverLab164':'')+'">'+
     labTabs()+'<h2>'+caption(s,pace)+'</h2>'+scene(s)+
     '<div class="lab-desk">'+status+desk+'<div class="spark-log" aria-label="ためした けっか">'+log+'</div></div>'+
     labFooter(s,solo,route)+'</div>';
   if(level===4)updateShip(s);
   }
   if(!solo){
     changes(s,route);
     if(reuse)find('.spark-body h2').textContent=caption(s,PlayLevel.value('spark'))
   }
   find('[data-pace]').disabled=paused;
   if(PlayLevel.value('spark')>0&&level===1){
     const pair=document.createElement('span');pair.className='glow-progress';
     pair.setAttribute('aria-label','ひかり '+Math.min(2,s.lights||0)+' / 2');
     pair.innerHTML=[0,1].map(i=>'<i class="'+((s.lights||0)>i?'glowing':'')+'">'+((s.lights||0)>i?'✦':'○')+'</i>').join('');
     find('.spark-scene').append(pair)
   }
   if(!reuse)find('.spark-log').lastTrial=log;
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
 function successLabel(){
   return level===1?'ともった！':level===3?'とうちゃく！':level===4?(sessions[4].signal==null?'ひかった！':'ついた！'):'わたれた！'
 }
 function elSuccess(){
   const mark=document.createElement('strong');mark.textContent='✓ '+successLabel();return mark;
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
      if(s.signal!=null){
        if(s.signal===beaconCode.length){render(false,false,true);return}
        s.lit=both||k===s.secret;
        const match=!both&&beaconCode[s.signal]===s.lit;
        if(match)s.signal++;
        s.won=s.signal===beaconCode.length;
        s.msg=s.won?'あいずが ぜんぶ とどいたよ！':both?'スイッチは ひとつずつ おしてね':match?
          (beaconCode[s.signal]?'もういちど あかりを つけてね':'ふねが すすんだよ！ つぎは けそう'):
          (s.lit?'いまは けす あいず。もう かたほうかな？':'いまは つける あいず。もう かたほうかな？');
        record(k,s.lit?'ついた':'くらいまま');render(false,false,true);
        for(const color of k)find('.key-'+color).classList.add('tested');
        if(s.won)celebrate(s);else if(match)sfx('drop');
        return
      }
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
   scene.classList.remove('demo','won','lit-once','flower-a','flower-b','flower-ab');
   if(level===1)scene.classList.add('flower-'+k);
   scene.classList.add('holding');
   if(level===1)find('.key-'+(k==='a'?'b':'a'))?.classList.add('invite163');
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
   if(b&&(held.has(e.pointerId)||pinned.has(e.pointerId))&&!b.contains(document.elementFromPoint(e.clientX,e.clientY))){
     cancelHeld();return
   }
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
   if(k==='experiments'){Play166.experiments();return}
   if(k==='exit'){show('home');return;}
   if(k==='sky'){if(!paused)Discovery.sky();return}
   if(k==='name'){Journey.picker(true);return;}
   if(k==='next'&&level===4){
     if(!s.won)return;
     s.signal=0;s.lit=s.won=false;s.x=0;
     s.msg='つける、けす、つける。ひとつずつ おしてね';
     render();return
   }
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
   if(k==='water'){if(!paused){clearHeld();Fine158.lab()}return}
   if(k==='guess'){forecast164(s);return}
   if(k==='watch'){RushStudio.stop();demoVideo();return;}
   if(k==='hint'){
    if(level===4){const clue=s.signal==null?'はしで ためしたみたいに、ひとつずつ おしてみよう':s.won?'ふねが みなとに ついたよ':beaconCode[s.signal]?'ひかった ときの スイッチは どっち？':'けす ときは もう かたほうを おしてみよう';say(clue);RushStudio.say(clue);return;}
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
     if(level===4&&s.signal!=null){
       freshState.signal=0;freshState.msg='ふねに あいずを おくろう。まずは つけるよ'
     }
     sessions[level]=freshState;render();return;
   }
   if(paused)return;
   sfx('pop');
   if(k==='last'){s.seq=s.previous;s.edit=null;s.won=false;s.x=0;s.y=1;s.msg='かえる やじるしを えらぼう';render();return}
   if(k==='try'){s.edit=null;run();return;}
   if(level<2)return;
   if(level===3&&k==='slot'&&s.edit!==n){s.edit=n;s.msg=(n+1)+'ばんめを どれに かえる？　もういちど おすと はずせるよ';render();return}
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
   s.msg=!s.seq?'どれから ためす？':level===3?'てんてんは よそうの みち。やじるしを おすと かえられるよ。':'ならべた ところを おすと、はずせるよ。';
   render(false,keep);
 });
 PlayLevel.on('spark',v=>{
   stop();latch=v<0&&level===1;
   sessions.forEach((s,i)=>{
     if(s.won&&i!==level)return;
     s.won=false;s.lit=false;s.lights=0;s.demo=false;s.raised=0;s.x=0;s.y=1;
     if(i===2)s.seq=v<=0?s.seq.slice(0,2):[...new Set(s.seq)].join('');
     if(i===3)s.edit=null;
     if(i===4)delete s.signal;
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
 // One fixed backdrop per chapter. Reuse the same cut-paper shapes; nothing
 // here animates, captures touches, or gets rebuilt on a mirror turn.
 const skies=[];
 function outdoors(zone){
   if(skies[zone])return skies[zone];
   const [top,air,haze,hill,tree,shade,leaf,dew]=[
     ['#102653','#12688a','#65e3c8','#247f87','#125568','#0a3449','#298883','#79d79c'],
     ['#31224e','#90518a','#ffc190','#a9577b','#783c71','#402655','#a7578c','#ffb0b1'],
     ['#0a224d','#1a6196','#8cebf6','#367fba','#2d568b','#142e60','#376bab','#7edef2'],
     ['#211846','#484698','#bf92ec','#6d60a5','#403879','#211e53','#61529c','#ac91e7']
   ][zone];
   const grad=(id,stops)=>'<linearGradient id="'+id+'" x1="0" x2="0" y2="1">'+stops.map(([at,c])=>'<stop offset="'+at+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
   const treeArt=zone===2?'<path d="M-32 0L-25 -123 -2 -170 21 -137 30 0" fill="currentColor"/><path d="M-25 -123L-2 -170 21 -137 3 -112Z" fill="'+dew+'"/><path d="M3 -112 21 -137 30 0H3" fill="#e6fdff" opacity=".23"/>':
    '<path d="M-4 5L-2 -135H2L5 5Z M0 -179Q11 -146 29 -128L18 -127Q28 -107 43 -99Q30 -96 24 -97Q39 -73 53 -68Q48 -64 32 -64Q46 -42 65 -34Q44 -23 0 -29Q-40 -23 -65 -34Q-45 -44 -32 -64Q-46 -64 -53 -68Q-36 -77 -24 -97Q-34 -96 -43 -99Q-24 -111 -18 -127L-29 -128Q-11 -146 0 -179Z" fill="currentColor"/>';
   let out='<svg class="ll-sky" viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>'+
    grad('llNight',[[0,top],[.42,air],[.79,haze],[1,hill]])+grad('llBrass',[[0,'#fff2ae'],[.35,'#ffc66d'],[.94,'#d76b3a']])+
    grad('llPlate',[[0,'#d1ffff'],[.48,'#79dbea'],[1,'#3983bd']])+grad('llDepth',[[0,'#113053'],[1,'#23759b']])+
    '<radialGradient id="llMist"><stop stop-color="#fff8b1"/><stop offset=".36" stop-color="#fee083" stop-opacity=".44"/><stop offset="1" stop-color="#ffe578" stop-opacity="0"/></radialGradient>'+
    '<g id="llFir">'+treeArt+'</g><g id="llFern"><path d="M0 0Q31 -19 24 -47Q-4 -38 0 0" fill="currentColor"/><path d="M1 1L17 -32" stroke="'+shade+'" stroke-width="2"/></g>'+
    '<g id="llSeed"><circle r="46" fill="url(#llMist)"/><path d="M0 -14Q19 2 0 14Q-19 2 0 -14" fill="#fff8c4"/><path d="M-4 -11H4M-3 11H3" stroke="#e79857" stroke-width="5" stroke-linecap="round"/></g>'+
    '</defs><rect width="1200" height="760" fill="url(#llNight)"/>'+
    '<circle cx="1058" cy="179" r="156" fill="url(#llMist)" opacity=".55"/><circle cx="1058" cy="179" r="42" fill="#fff7d3"/>'+
    '<g fill="#f4ffff" opacity=".18"><path d="M912 206Q946 197 977 199Q991 184 1033 202L1105 211Z M0 283Q108 254 220 289Z M921 249Q962 228 984 246Z"/></g>';
   for(let i=0;i<45;i++){
     const x=(i*269+89)%1197,y=30+(i*i*19+i*53)%325;
     out+=i%5?'<circle cx="'+x+'" cy="'+y+'" r="'+(i%3*.53+.7)+'" fill="#c9fff2" opacity=".74"/>':spark(x,y,.55+i%4*.16)
   }
   out+='<path d="M0 310Q87 241 208 379T632 401T977 368T1200 292V760H0" fill="'+hill+'"/>'+
    '<path d="M0 415Q189 254 379 461T981 448Q1120 341 1200 371V760H0" fill="'+tree+'"/>';
   for(let i=0;i<23;i++){
     const x=i*57-35,y=531+(i*49)%126,s=(.6+i*13%11*.075).toFixed(2);
     out+='<use href="#llFir" color="'+(i%3?tree:shade)+'" transform="translate('+x+' '+y+') scale('+s+')"/>'
   }
   out+='<path fill="'+shade+'" d="M0 372Q179 434 270 614T884 611Q1065 415 1200 436V760H0Z"/>';
   for(const right of [0,1]){
     out+='<g transform="translate('+(right?1200:0)+' 0) scale('+(right?-1:1)+' 1)">'+
      '<path fill="'+shade+'" d="M0 654V0H209Q170 81 62 122L59 160Q113 140 157 103Q140 159 52 201Q28 432 151 537L84 631Z"/>'+
      '<path fill="none" stroke="'+tree+'" stroke-width="10" stroke-linecap="round" d="M11 417Q-26 141 44 42M18 231Q26 188 111 148"/>'+
      '<path d="M70 100Q122 121 160 109L160 '+(right?302:206)+'" fill="none" stroke="'+shade+'" stroke-width="3"/>'+
      '<use href="#llSeed" x="160" y="'+(right?302:206)+'"/>';
     for(let i=0;i<25;i++){
       const x=24+(i*65)%203,y=i<10?107-x*.25+(i*27)%40:465+x*.785+(i*57)%85;
       out+='<use href="#llFern" color="'+[leaf,tree,dew,leaf,shade][i%5]+'" transform="translate('+x+' '+y+') rotate('+(i<10?95+i*9:i*59%115-80)+') scale('+(i%4*.21+.6)+')"/>'
     }
     for(let i=0;i<9;i++)out+=spark(102+i*47%110,365+i*73%254,i%3*.26+.45);
     out+='</g>'
   }
   return skies[zone]=out+'</svg>'
 }
 const mirror=(group)=>{
   const tag=group?'<g transform="translate(77 19)"><circle r="16.5" fill="'+(group==='A'?'#bf4972':'#8a58c6')+'" stroke="white" stroke-width="3"/>'+
     (group==='A'?'<circle r="7.5" fill="#fff"/>':'<path d="M0 -8L8 0 0 8 -8 0Z" fill="white"/>')+'</g>':'';
   return wrap('<circle cx="50" cy="53" r="46" fill="#071b38"/>'+
    '<circle class="ll-rim" cx="50" cy="48" r="43" stroke="#163a58" stroke-width="2" fill="url(#llPlate)"/>'+
    '<circle cx="50" cy="48" r="37" fill="url(#llDepth)" stroke="#e3ffff" stroke-width="1.5"/>'+
    '<path d="M18 40Q25 14 51 16M49 80Q75 82 82 56" stroke="#91e7fb" stroke-width="3"/>'+
    '<path d="M45 12L54 16 46 21M55 75L46 80 55 84" stroke="#d8fcff" stroke-width="3"/>'+
    '<g class="ll-bend"><path stroke="#fca62f" stroke-width="16"/><path stroke="#fffac5" stroke-width="8"/></g>'+
    '<g class="ll-turn">'+
     '<path d="M25 76L75 26" stroke="#092239" stroke-width="23"/>'+
     '<path d="M25 75L75 25" stroke="#b46336" stroke-width="18"/>'+
     '<path d="M25 73L73 25" stroke="#ffda80" stroke-width="15"/>'+
     '<path d="M25 73L73 25" stroke="#46cbe3" stroke-width="10"/>'+
     '<path d="M25 71L71 25" stroke="#efffff" stroke-width="6"/>'+
     '<path d="M18 67L31 80M67 18L80 31" stroke="#975236" stroke-width="10"/>'+
     '<path d="M18 65L31 78M67 16L80 29" stroke="#ffcd64" stroke-width="8"/>'+
     '<path d="M17 64L27 74M66 15L76 25" stroke="#fff1b1" stroke-width="3"/></g>'+tag)
 };
 function lantern(){
   return wrap('<ellipse cx="50" cy="90" rx="34" ry="7" fill="#092445" opacity=".6"/>'+
    '<g class="ll-aura"><circle cx="50" cy="52" r="70" fill="url(#llMist)"/>'+spark(12,25,1.2)+spark(91,58,1.1)+spark(85,12,.7)+'</g>'+
    '<path d="M37 25V16Q37 5 50 5Q63 5 63 16V25" stroke="#ffd68a" stroke-width="5"/>'+
    '<path class="ll-glass" d="M28 24H72Q90 51 72 80H28Q10 51 28 24Z" fill="#18436b" stroke="#83c8dc" stroke-width="3"/>'+
    '<path d="M29 40Q26 46 26 51" stroke="#c8f7fc" stroke-width="4"/>'+
    '<path d="M20 29Q19 22 36 18L41 13H59L64 18Q81 22 80 29Q50 34 20 29ZM25 78H75L80 85Q82 92 74 92H26Q18 92 20 85Z" fill="url(#llBrass)" stroke="#804537" stroke-width="3"/>'+
    '<path d="M25 28Q50 32 75 28M26 83H74" stroke="#ffeb94" stroke-width="4"/>'+
    '<path d="M35 49q3 4 7 0M58 49q3 4 7 0M48 59q2 3 4 0" stroke="#bceffa" stroke-width="4.5" class="ll-sleep"/>'+
    '<g class="ll-aura"><path d="M34 50q3 -7 8 0M58 50q3 -7 8 0M45 57q5 7 10 0" stroke="#633335" stroke-width="4.5"/><path d="M29 56h6m30 0h6" stroke="#ff975c" stroke-width="5"/></g>')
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
     if(i===m.start)art='<path d="'+sun+'" transform="scale(.123) translate(-50 -50)" fill="#ffdc60" stroke="#fff2b3" stroke-width="7"/>';
     else if(t==='G')art='<rect x="-4.3" y="-4.5" width="8.6" height="9" rx="3.2" stroke="#fff1c4" stroke-width="1.1" fill="'+(win?'#ffda56':'#183857')+'"/><path d="M-3 -4H3M-3 4H3" stroke="#ffb677" stroke-width="2" stroke-linecap="round"/>';
     else if(t==='#')art='<path d="M-5 3L-3 -2 0 -4 3 -3 5 3Z" fill="#8ca2bd"/>';
     else if(t==='F')art='<circle r="4" fill="#ff97cb" stroke="#ffdee2" stroke-width="1"/>';
     else if(t==='+'||t==='*')art='<path d="M-5 0L0 -5 5 0 0 5Z" fill="#7ae3ff" stroke="#fff" stroke-width=".8"/>';
     else if(m.byCell.has(i))art='<circle r="5.25" fill="#1c4761" stroke="#76c8da" stroke-width=".8"/><path d="M-2.8 2.8L2.8 -2.8" transform="rotate('+(tilt(m,i,turns)?90:0)+')" stroke="#e7ffff" stroke-width="2.5" stroke-linecap="round"/>';
     body+='<g transform="translate('+x+' '+y+')">'+art+'</g>'
   }
   const trail=trace(m,turns).edges.map(([a,d,l])=>{
     const [dx,dy]=step[d];return 'M'+(a%m.w*12+6)+' '+(Math.floor(a/m.w)*12+6)+'l'+(12*l*dx)+' '+(12*l*dy)
   }).join('');
   return '<svg viewBox="-3 -3 '+(m.w*12+6)+' '+(m.h*12+6)+'" aria-hidden="true"><path stroke="#ffcd60" stroke-width="1.8" stroke-linecap="round" d="'+trail+'"/>'+body+'</svg>'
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
   // Compute the largest *square* tile from the real free space, not the
   // nominal screen size. A hidden dialog reports zero on older WebKit.
   let resizeFrame=0,stage=null,field=null;
   function fit(){
     if(!d.open||!stage?.isConnected)return;
     const w=stage.clientWidth,h=stage.clientHeight;
     if(w<24||h<24)return;
     const unit=Math.floor(2*Math.min((w-16)/m.w,(h-18)/m.h))/2;
     if(unit<=0)return;
     const width=unit*m.w+'px',height=unit*m.h+'px';
     if(field.style.width!==width||field.style.height!==height){
       field.style.width=width;field.style.height=height
     }
   }
   function queueFit(){
     if(!resizeFrame&&stage)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;fit()})
   }
   const observer=typeof ResizeObserver==='function'?new ResizeObserver(fit):null;
   function unmountField(){
     cancel();
     observer?.disconnect();cancelAnimationFrame(resizeFrame);resizeFrame=0;
     stage=field=null
   }
   function mountField(){
     stage=find('.ll-stage');field=find('.ll-field');
     observer?.observe(stage);fit();queueFit()
   }
   function buildMap(){
     unmountField();
     pointers.clear();
     const scenes=worlds.map((name,chapter)=>{
       let cards='';
       for(let i=chapter*4;i<chapter*4+4;i++){
         const stage=levels[i],p=book.pages[i];
         cards+='<button type="button" data-light-index="'+i+'" '+(book.level===i?'aria-current="step"':'')+'>'+
            '<b>'+(i+1)+'</b>'+postcard(stage,p.done,p.turns)+'<span>'+stage.title+'</span>'+
            (p.done?'<i aria-label="できた">✓</i>':'')+(p.flower?'<em aria-label="花も さいた">✿</em>':'')+'</button>'
       }
       const emblem=[mirror(''),flower(),gem,mirror('A')][chapter];
       return '<section class="ll-group"><strong>'+emblem+name+'</strong><div>'+cards+'</div></section>'
     }).join('');
     d.classList.add('ll-select');
     d.innerHTML=outdoors(Math.floor(book.level/4))+'<header><button type="button" data-ll="back">‹ もどる</button><h2>どこで あそぶ？</h2><span class="ll-total">✓ '+book.pages.filter(p=>p.done).length+' / '+levels.length+'</span></header><div class="ll-list">'+scenes+'</div>';
     find('[aria-current]').focus({preventScroll:true})
   }
   function cell(t,i){
     if(i===m.start)return '<div class="ll-source">'+TravelArt.friend('watch')+'</div>';
     if(t==='G')return '<div class="ll-goal">'+lantern()+'</div>';
     if(t==='F')return '<div class="ll-flower">'+flower()+'</div>';
     if(t==='#')return '<div class="ll-rock">'+rock+'</div>';
     if(t==='+'||t==='*')return '<div class="ll-gem">'+gem+'<span aria-hidden="true">'+(t==='+'?'╱':'╲')+'</span></div>';
     if(m.byCell.has(i))return '<button type="button" data-glass="'+i+'">'+mirror('MN'.includes(t)?'':t.toUpperCase())+'</button>';
     return '<div class="ll-empty"></div>'
   }
   function buildBook(){
     if(!page.plain&&!page.bloom)return;
     unmountField();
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
     unmountField();
     book.level=i;m=levels[i];page=book.pages[i];save();
     pointers.clear();clueIndex=-1;outcome=null;
     d.classList.remove('ll-select','ll-notebook');
     const zone=Math.floor(i/4);
     d.dataset.grove=zone;
     d.innerHTML=outdoors(zone)+
       '<header><button type="button" data-ll="close">‹ ラボへ</button><div><small>ひかりの もり　'+(i+1)+' / '+levels.length+'</small><h2>'+m.title+'</h2></div>'+
       '<button type="button" data-ll="choose"><i aria-hidden="true">▦</i> めんを えらぶ</button></header>'+
       '<div class="ll-stage" role="group" aria-label="かがみを まわして 星の子の 光を ランプへ。ながおしで ためし、ずらして はなすと もどります。"><div class="ll-field" style="--cols:'+m.w+';--rows:'+m.h+'">'+
       '<div class="ll-grid">'+Array.from(m.cells,cell).join('')+'</div>'+
       '<svg aria-hidden="true" class="ll-rays" viewBox="0 0 '+m.w*100+' '+m.h*100+'" fill="none" preserveAspectRatio="none"></svg></div></div>'+
       '<div class="ll-dock"><button type="button" data-ll="book" class="ll-tally">'+lantern()+'<span><b></b><small>みち ›</small></span>'+(m.flower>=0?'<span class="ll-bloom">'+flower()+'</span>':'')+'</button>'+
       '<div class="ll-think"><div class="ll-symbol"></div><div class="ll-copy" role="status"><strong></strong><span></span></div></div>'+
       '<nav aria-label="ひかりの もりの そうさ"><button data-ll="undo">↶ もどす</button><button data-ll="reset">↺ はじめから</button><button data-ll="hint">ヒント</button>'+
       '<button data-ll="next" hidden></button></nav></div>';
     g=find('.ll-grid');beam=find('.ll-rays');tip=find('.ll-copy strong');info=find('.ll-copy span');count=find('.ll-tally b');
     undo=find('[data-ll=undo]');again=find('[data-ll=reset]');next=find('[data-ll=next]');flowerBadge=find('.ll-bloom');art=find('.ll-symbol');
     draw('start');mountField();find('[data-ll=choose]').focus({preventScroll:true})
   }
   function tell(title,detail,sign){
     tip.textContent=title;
     info.textContent=blocked?'いまは ほぞんできないよ':detail;
     if(art.dataset.kind===sign)return;
     art.dataset.kind=sign;
     art.innerHTML=sign==='gem'?gem:sign==='goal'?lantern():sign==='joy'?TravelArt.friend('joy'):sign==='flower'?flower():sign==='pair'?mirror('A'):sign==='stone'?rock:mirror('')
   }
   function message(reason,unreached=false){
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
     if(unreached){
       tell('ここには まだ 光が こないよ','光の さきを たどってみよう','mirror');return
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
       tell(m.index===0?'かがみを タッチ！':m.flower>=0?'花にも とおせるよ':'光を ランプへ',m.index===0||m.flower>=0?dest:'ながおしで ためせるよ','mirror')
     }else if(outcome.bloom){
       tell('花が ひらいた！',dest,'flower')
     }else if(rock){
       tell('いわで とまったよ','まえの かがみを みよう','stone')
     }else tell('光は どこへ？','光が あたる かがみは？','mirror')
   }
   function draw(reason,bit){
     const prev=outcome;
     outcome=trace(m,page.turns);
     rememberRoute(page,outcome);
     if(reason!=='start')save();
     const changed=bit!==undefined&&prev?.seenMirrors.some(i=>m.byCell.get(i)===bit);
     const bump=new Set(outcome.ends.map(e=>e.at));
     for(const e of prev?.ends||[])if(e.at>=0&&!bump.has(e.at))g.children[e.at].classList.remove('ll-stop');
     for(const i of bump)if(i>=0&&m.cells[i]==='#')g.children[i].classList.add('ll-stop');
     if(!prev||bit===undefined||changed){
       beam.innerHTML=lightPath(m,outcome);
       if(changed&&!d.classList.contains('ll-calm'))beam.lastElementChild.classList.add('ll-arrived')
     }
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
       let active=b.ray!==line;
       if(active){b.ray=line;b.classList.toggle('ll-hit',!!line);b.querySelectorAll('.ll-bend path').forEach(path=>path.setAttribute('d',line))}
       if(!active&&b.dataset.turn===String(slant)&&b.classList.contains('ll-cue')===highlight&&!b.classList.contains('ll-hint'))continue;
       b.dataset.turn=slant;
       b.setAttribute('aria-label',name+(line?'　光が あたっている':'')+'　うえから '+(1+Math.floor(i/m.w))+'　ひだりから '+(1+i%m.w)+'　'+(slant?'みぎさがり':'みぎあがり')+' を まわす');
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
     message(reason,bit!==undefined&&!changed&&!outcome.won)
   }
   function change(turns,reason,bit){
     if(page.turns===turns)return;
     if(reason!=='undo'){
       page.undo.push(page.turns);if(page.undo.length>30)page.undo.shift()
     }
     page.turns=turns;clueIndex=-1;draw(reason,bit)
   }
   function flip(b){
     if(!d.open||!g.contains(b)||d.classList.contains('ll-select'))return;
     const bit=m.byCell.get(+b.dataset.glass);
     if(bit!==undefined)change(page.turns^(1<<bit),'rotate',bit)
   }
   // A short tap is never delayed. A held mirror previews just that move.
   // The saved route and lanterns change only on release inside the dial.
   let timer=0,preview=null;
   function clearPreview(){
     clearTimeout(timer);timer=0;
     if(!preview)return;
     preview.remove();preview=null;
     d.classList.remove('ll-previewing');
     for(const b of g.querySelectorAll('.ll-ghost'))b.classList.remove('ll-ghost');
     message('start')
   }
   function peek(b){
     if(!d.open||!g.contains(b)||pointers.size!==1)return;
     const bit=m.byCell.get(+b.dataset.glass);
     const trial=trace(m,page.turns^(1<<bit));
     preview=document.createElementNS(beam.namespaceURI,'svg');
     preview.setAttribute('viewBox',beam.getAttribute('viewBox'));preview.setAttribute('aria-hidden','true');
     preview.classList.add('ll-preview','ll-rays');
     // A dashed line traces the route without changing the real beam or score.
     let path='';
     for(const [a,dir,len] of trial.edges){
       const [dx,dy]=step[dir];
       path+='M'+(a%m.w*100+50)+' '+(Math.floor(a/m.w)*100+50)+'l'+dx*len*100+' '+dy*len*100
     }
     preview.innerHTML='<path d="'+path+'" stroke="#092e55" stroke-width="14" opacity=".8"/><path d="'+path+'" stroke="#a4fcff" stroke-width="9" stroke-linecap="round" stroke-dasharray="9 16"/>';
     field.append(preview);d.classList.add('ll-previewing');
     for(const i of m.controls[bit])g.children[i].classList.add('ll-ghost');
     tell('はなすと まわるよ','そとで はなすと もどるよ','mirror')
   }
   function press(id,b){
     if(pointers.has(id)||[...pointers.values()].includes(b))return;
     clearPreview();pointers.set(id,b);b.classList.add('ll-hold');
     if(pointers.size===1)timer=setTimeout(()=>peek(b),270)
   }
   d.addEventListener('pointerdown',e=>{
     const b=e.target.closest('[data-glass]');
     if(!b||e.button!==0)return;
     e.preventDefault();press(e.pointerId,b);
     if(pointers.get(e.pointerId)===b)b.setPointerCapture(e.pointerId)
   });
   d.addEventListener('pointermove',e=>{
     const b=pointers.get(e.pointerId);
     if(!b||(!preview&&!timer)||pointers.size!==1)return;
     const r=b.getBoundingClientRect();
     if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)clearPreview()
   });
   function release(e){
     const b=pointers.get(e.pointerId);if(!b)return;
     clearPreview();pointers.delete(e.pointerId);b.classList.remove('ll-hold');
     if(e.type==='pointerup'&&b.contains(document.elementFromPoint(e.clientX,e.clientY)))flip(b)
   }
   function cancel(){
     clearPreview();
     for(const b of pointers.values())b.classList.remove('ll-hold');
     pointers.clear()
   }
   d.addEventListener('keydown',e=>{
     if(e.key==='Escape'&&pointers.size){e.preventDefault();cancel();return}
     if(e.key!==' '||!e.target.matches('[data-glass]'))return;
     e.preventDefault();if(!e.repeat)press('space',e.target)
   });
   d.addEventListener('keyup',e=>{
     if(e.key!==' ')return;
     const key=pointers.get('space');if(!key)return;
     e.preventDefault();cancel();if(key===e.target)flip(key)
   });
   d.addEventListener('focusout',()=>{if(pointers.has('space'))cancel()});
   for(const e of ['pointerup','pointercancel','lostpointercapture'])d.addEventListener(e,release);
   const layoutEvents=['resize','orientationchange','pageshow'];
   for(const type of layoutEvents)window.addEventListener(type,queueFit);
   window.visualViewport?.addEventListener('resize',queueFit);
   window.addEventListener('resize',cancel);
   window.addEventListener('blur',cancel);
   document.addEventListener('visibilitychange',cancel);
   d.addEventListener('close',()=>{
     unmountField();
     for(const type of layoutEvents)window.removeEventListener(type,queueFit);
     window.visualViewport?.removeEventListener('resize',queueFit);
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
   d.showModal();fit();queueFit()
 }
 root.LanternLab={open,close};

})(typeof window==='undefined'?globalThis:window);
