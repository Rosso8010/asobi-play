// v153
// A route is evaluated without changing the board, for playback and tests.
(function(root){
'use strict';
const maps=[
 ['わたぐも',1,4,'...','S.F','...'],
 ['はなぞの',11,6,'....','S##F','....'],
 ['こおりの みずうみ',3,7,'..1.','S.#F','....'],
 ['さくらの おか',7,10,'..1..','.#.#.','S.2.F'],
 ['サンゴの うみ',4,11,'..2.F','.#.#.','...#.','S#1..'],
 ['ほしの うちゅう',9,12,'..2..F','.#.#.3','S..#..','..1...']
].map(([name,world,max,...rows])=>{
 const tiles=rows.join('');
 return {name,world,max,tiles,w:rows[0].length,h:rows.length,start:tiles.indexOf('S'),need:(tiles.match(/[123]/g)||[]).length};
});
const arrows={u:'↑',l:'←',r:'→',d:'↓'},words={u:'うえ',l:'ひだり',r:'みぎ',d:'した'};
function walk(map,plan){
 let at=map.start,count=0;
 const steps=[{at,count}];
 for(const key of plan){
   if(key==='l'&&at%map.w===0||key==='r'&&at%map.w===map.w-1)return {steps,reason:'edge'};
   const to=at+({l:-1,r:1,u:-map.w,d:map.w})[key],tile=map.tiles[to];
   if(!tile||tile==='#')return {steps,reason:tile?'rock':'edge'};
   if(Number(tile)>count+1)return {steps,reason:'order'};
   if(Number(tile)===count+1)count++;
   at=to;steps.push({at,count});
 }
 return {steps,reason:map.tiles[at]!=='F'?'short':count===map.need?'goal':'missing'};
}
if(typeof module!=='undefined'&&module.exports){module.exports={maps,walk};return}
const key='asobi-discover-v1',draft='asobi-pattern-v1',read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}};
const valid=(v,n)=>Number.isInteger(v)&&v>=0&&v<n?v:0;
const reduced=()=>PREF.calm||matchMedia('(prefers-reduced-motion:reduce)').matches;
const b=(id,label,attr='')=>'<button type="button" data-d="'+id+'" '+attr+'>'+label+'</button>';
let panel,record;
const q=s=>panel.querySelector(s);
function store(k,v){
 try{localStorage.setItem(k,JSON.stringify(v))}
 catch{q('.ds-limit').hidden=false}
}
function progress(){
 const p=read(key);
 return {level:valid(p.level,maps.length),plans:maps.map((m,i)=>{
   const plan=p.plans?.[i];return typeof plan==='string'&&/^[ulrd]*$/.test(plan)?plan.slice(0,m.max):'';
 }),passed:valid(p.passed,64),flowers:valid(p.flowers,8)};
}
function open(cls,title,dispose){
 record=progress();
 panel=document.createElement('dialog');
 panel.className='discovery fine-dialog '+cls;panel.setAttribute('aria-label',title);
 panel.innerHTML='<header>'+b('back','‹ もどる')+'<strong>'+title+'</strong><nav></nav>'+b('say','♪ きく','aria-label="あそびかたを きく"')+'</header><div class="ds-main"><section></section><aside></aside></div><footer><span class="ds-limit" hidden>きろくできないよ　</span><span role="status"></span></footer>';
 document.body.append(panel);panel.showModal();
 q('[data-d=back]').onclick=()=>panel.close();
 q('[data-d=say]').onclick=()=>speak(q('[role=status]').textContent);
 const dialog=panel;
 dialog.addEventListener('close',()=>{
   dispose();dialog.remove();
   if(panel===dialog){panel=null;RushStudio.stop()}
 },{once:true});
}
function message(t){q('[role=status]').textContent=t}
const cloud='<svg viewBox="0 0 110 76" aria-hidden="true"><path fill="#9cc7eb" d="M25 69Q4 66 5 46Q7 27 22 28Q31 4 55 11Q79 5 88 28Q106 29 105 48Q103 71 79 69Z"/><path fill="#fff" d="M25 61Q5 59 5 41Q8 24 24 25Q30 5 51 10Q71 1 83 22Q102 21 105 41Q106 61 80 61Z"/><path fill="#eaf5ff" d="M9 44Q20 55 34 47Q55 57 73 47Q92 54 101 43Q98 60 79 60H26Q13 59 9 44"/></svg>';
const rock='<svg viewBox="0 0 110 76" aria-hidden="true"><path fill="#383858" d="M7 48L32 17 65 9 96 25 105 53 75 70 33 67Z"/><path fill="#757694" d="M7 48L32 17 65 9 96 25 62 50 37 57Z"/><path fill="#bbbada" d="M7 48L32 17 65 9 33 40Z"/><path fill="#565677" d="M62 50L96 25 105 53 75 70Z"/></svg>';
function sky(){
 let timer,level,map,plan,edit=-1,pin=-1,running=false,helped=false,miss=0,lastSketch=null,reveal=false;
 function cancel(){clearTimeout(timer);running=false}
 function stop(){if(running){cancel();render();message('ひとやすみ。やじるしは のこっているよ')}}
 function visibility(){if(document.hidden)stop()}
 open('ds-sky','そらの たび',()=>{cancel();document.removeEventListener('visibilitychange',visibility)});
 document.addEventListener('visibilitychange',visibility);
 function save(){record.level=level;record.plans[level]=plan;store(key,record)}
 function change(n){
   cancel();lastSketch=null;level=n;map=maps[n];plan=record.plans[n];edit=pin=-1;helped=false;miss=0;reveal=PlayLevel.value('spark')<0;render();
   message((map.need?'ばんごうの じゅんに よって、':'')+'はたへ いこう！　やじるしを ならべてね');
 }
 function coords(at){return [(at%map.w+.5)*100/map.w,(Math.floor(at/map.w)+.5)*100/map.h]}
 function place(el,at){const [x,y]=coords(at);el.style.left=x+'%';el.style.top=y+'%'}
 function render(){
   q('nav').innerHTML=maps.map((m,i)=>b('map'+i,(record.passed>>i&1?'✓ ':'')+(i+1),'aria-label="'+(i+1)+' '+m.name+'" aria-pressed="'+(i===level)+'"')).join('');
   const field=q('section');
   field.innerHTML=TravelWorld.view(map.world).replaceAll('trip-sky','ds-trip')+'<strong>'+map.name+' ・ '+(map.need?'①②③'.slice(0,map.need)+' → ':'')+'⚑</strong><div class="ds-grid"></div><span class="ds-caption">★ から なぞる　◎ タッチで よそう</span>';
   const grid=q('.ds-grid');grid.style.setProperty('--w',map.w);grid.style.setProperty('--h',map.h);
   grid.innerHTML=[...map.tiles].map((v,i)=>b('tile'+i,v==='#'?rock:cloud+(v==='F'?'<i class="ds-flag"></i>':Number(v)?'<b>'+v+'</b>':''),'aria-label="'+(Math.floor(i/map.w)+1)+'だんめ '+(1+i%map.w)+'ばん '+({F:'はた',S:'はじめ','#':'いわ','.':'くも'}[v]||v)+'" '+(v==='#'?'disabled':'aria-pressed="'+(pin===i)+'"'))).join('')+'<div class="ds-player">'+TravelArt.star+'</div>';
   place(q('.ds-player'),map.start);
   grid.children[map.start].classList.add('launch-pad164');
   q('aside').innerHTML='<div class="ds-line">'+(lastSketch!==null?b('restore','まえの みち'):'<strong>じゅんばん</strong>')+b('peek','みち','aria-label="みちを みる" aria-pressed="'+reveal+'"')+b('undo',ButtonArt.svg('undo'),'aria-label="ひとつ もどす"')+'</div><div class="ds-seq"></div><div class="ds-arrows">'+Object.keys(arrows).map(k=>b(k,arrows[k],'aria-label="'+words[k]+'"')).join('')+'</div><div class="ds-line">'+b('hint','ヒント')+b('run','▶ うごかす','class="ds-primary"')+'</div>';
   slots();
   if(running)q('aside').querySelectorAll('button:not([data-d=run])').forEach(el=>el.disabled=true);
 }
 function sketchPlan(){
   const grid=q('.ds-grid'),peek=q('[data-d=peek]');
   grid.querySelector('.draft164')?.remove();
   grid.querySelector('.end164')?.classList.remove('end164');
   peek.setAttribute('aria-pressed',reveal);peek.innerHTML=ButtonArt.svg(reveal?'check':'hand')+'みち';
   if(!reveal||!plan||running)return;
   const {steps}=walk(map,plan);
   trail(grid,steps.map(s=>s.at))()
 }
 function slots(){
   q('.ds-seq').innerHTML=Array.from({length:map.max},(_,i)=>b('edit'+i,arrows[plan[i]]||i+1,'aria-label="'+(i+1)+'ばん '+(words[plan[i]]||'から')+'" aria-pressed="'+(edit===i)+'" '+(plan[i]?'':'disabled'))).join('');
   q('[data-d=undo]').disabled=!plan.length;q('[data-d=run]').disabled=!plan.length;
   sketchPlan()
 }
 // Sketch a plan, not a solution. The star never advances until ▶ is pressed.
 // Encode every crossed cell of an aligned stroke, even on sparsely sampled touches.
 const board=panel;
 function trail(grid,cells){
   const line=document.createElementNS('http://www.w3.org/2000/svg','svg');
   const path=document.createElementNS(line.namespaceURI,'polyline');
   line.classList.add('draft164');line.setAttribute('aria-hidden','true');
   line.setAttribute('viewBox','0 0 100 100');line.setAttribute('preserveAspectRatio','none');
   line.append(path);grid.append(line);
   return ()=>{
     path.setAttribute('points',cells.map(n=>coords(n).join(',')).join(' '));
     for(const t of grid.querySelectorAll('button'))t.classList.remove('end164');
     if(cells.length>1)grid.children[cells.at(-1)].classList.add('end164');
   }
 }
 Feel.carry(board,'.ds-grid button:not(:disabled)',button=>{
   if(running||panel!==board)return;
   const first=+button.dataset.d.slice(4),grid=q('.ds-grid');
   const previous=walk(map,plan).steps;
   const append=first!==map.start&&previous.length===plan.length+1&&first===previous.at(-1).at;
   if(first!==map.start&&!append){message('★ から くもを なぞろう');return}
   let draft=append?plan:'';
   const cells=append?previous.map(s=>s.at):[map.start];
   const box=grid.getBoundingClientRect();
   const tile=e=>{
     if(!e)return -1;
     const x=Math.floor((e.clientX-box.left)*map.w/box.width),y=Math.floor((e.clientY-box.top)*map.h/box.height);
     return x<0||x>=map.w||y<0||y>=map.h?-1:y*map.w+x;
   };
   const oldMessage=q('[role=status]').textContent;
   const priorInk=grid.querySelector('.draft164'),priorEnd=grid.querySelector('.end164');
   priorInk?.remove();
   grid.classList.add('drawing164');
   const draw=trail(grid,cells);
   const slots=[...q('.ds-seq').children];
   const preview=()=>{
     draw();
     slots.forEach((node,i)=>{
       const v=arrows[draft[i]]||String(i+1);
       if(node.textContent!==v)node.textContent=v;
       node.classList.toggle('ink164',i<draft.length)
     })
   };
   let touched=false;
   function extend(e){
     const target=tile(e),start=cells.at(-1);
     if(target<0||target===start)return;
     const dx=target%map.w-start%map.w,dy=Math.floor(target/map.w)-Math.floor(start/map.w);
     if(dx&&dy){message('たてか よこに なぞろう');return}
     const key=dy?(dy>0?'d':'u'):(dx>0?'r':'l'),step=dy?Math.sign(dy)*map.w:Math.sign(dx);
     let hint='';
     for(let curr=start+step;curr!==target+step;curr+=step){
       if(curr===cells.at(-2)){cells.pop();draft=draft.slice(0,-1)}
       else if(draft.length>=map.max){hint='やじるしが いっぱい。１つ もどる？';break}
       else if(map.tiles[curr]==='#'){hint='いわが あるよ。どっちに まがる？';break}
       else{cells.push(curr);draft+=key}
       touched=true
     }
     if(cells.at(-1)!==start){preview();Feel.playTouch('tick')}
     message(hint||draft.length+' ほ　'+[...draft].map(k=>arrows[k]).join(' '))
   }
   preview();
   return {move:extend,stop(e){
     if(!board.open||board!==panel||!grid.isConnected)return;
     const valid=tile(e)>=0;
     if(valid)extend(e);
     if(valid&&touched&&plan!==draft){
       lastSketch=plan;plan=draft;edit=-1;reveal=true;save();render();
       message(plan?'やじるしを みて　▶ で ためそう':'ほしから もういちど なぞろう');Feel.playTouch('place')
     }else{
       grid.querySelector('.draft164')?.remove();grid.classList.remove('drawing164');grid.querySelector('.end164')?.classList.remove('end164');
       if(priorInk){grid.append(priorInk);priorEnd?.classList.add('end164')}
       slots.forEach((node,i)=>{node.textContent=arrows[plan[i]]||String(i+1);node.classList.remove('ink164')});
       if(!valid||touched)message(oldMessage)
     }
   }}
 });
 function run(){
   running=true;edit=-1;render();
   const {steps,reason}=walk(map,plan),player=q('.ds-player'),grid=q('.ds-grid');
   const still=reduced();if(still)player.style.transition='none';
   let i=0;
   message('どこまで いくかな？');q('[data-d=run]').textContent='■ とめる';
   function tick(){
     const {at,count}=steps[i];place(player,at);
     grid.querySelectorAll('b').forEach(el=>el.classList.toggle('picked',+el.textContent<=count));
     if(i){
       const dot=document.createElement('span');dot.className='ds-trace';place(dot,steps[i-1].at);grid.append(dot);
       q('[data-d=edit'+(i-1)+']').classList.add('passed');
     }
     if(++i<steps.length){if(still)tick();else timer=setTimeout(tick,390);return}
     timer=setTimeout(()=>{
       cancel();for(const el of q('aside').querySelectorAll('button')){
         const id=el.dataset.d;
         el.disabled=id.startsWith('edit')&&!plan[+id.slice(4)]
       }
       const win=reason==='goal',predicted=pin<0?'':pin===at?'よそう ぴったり！　':'◎ と どこが ちがった？　';
       const why={edge:'そらの はし',rock:'いわ',order:'つぎは '+(count+1)+'ばん',short:'つづきは どっち？',missing:'まだ '+(count+1)+'ばんに よってないよ',goal:count?'じゅんばんに よって とうちゃく！':'はたに とうちゃく！'}[reason];
       let extra='';
       if(!win){
         miss++;
         if(i<=plan.length){
           const cell=grid.children[at];cell.classList.add('turn-here');
           const tip=document.createElement('i');tip.className='ds-turn edge-'+plan[i-1];tip.textContent='!';cell.append(tip);
           edit=i-1;q('[data-d=edit'+edit+']').setAttribute('aria-pressed','true');extra='。'+i+'こめを かえてみる？'}
         else if(plan.length===map.max)extra='　やじるしを さわって かえよう';
         if(miss>=2&&level)q('[data-d=hint]').textContent='ヒント ✦';
       }else{
         record.passed|=1<<level;save();sfx('yay');
         if(level<maps.length-1)q('[data-d=hint]').outerHTML=b('next',helped?'つぎへ':'つぎへ ▶');
         if(helped)extra='　こんどは ヒントなしで ためす？';
       }
       q('[data-d=run]').textContent='▶ もういちど';
       message(predicted+why+extra);
     },still?0:340);
   }
   tick();
 }
 panel.addEventListener('click',e=>{
   const k=e.target.closest('button')?.dataset.d;
   if(!k||k==='back'||k==='say')return;
   if(k.startsWith('map')||k==='next'){change(k==='next'?level+1:+k.slice(3));save();return}
   if(running){if(k==='run')stop();return}
   if(k==='run'){run();return}
   if(k==='peek'){
     reveal=!reveal;sketchPlan();message(reveal?'てんてんで みちを たしかめよう':'どの くもに つくかな？');return
   }
   if(k==='restore'&&lastSketch!==null){[plan,lastSketch]=[lastSketch,plan];edit=-1;save();render();message('みちを とりかえたよ');return}
   if(k.startsWith('tile')){
     const i=+k.slice(4);pin=pin===i?-1:i;
     q('.ds-grid').querySelectorAll('button').forEach((el,j)=>el.setAttribute('aria-pressed',pin===j));
     message(pin<0?'やじるしを ならべてね':'◎ が よそう。うごかして くらべよう');return;
   }
   if(k==='hint'){
     helped=true;const result=walk(map,plan),focus=result.steps.at(-1);
     q('[data-d=tile'+focus.at+']').classList.add('focus-here');
     message(result.steps.length<=plan.length?'わくの くもから '+result.steps.length+'こめの やじるしを みよう':map.need>focus.count?'わくの くもから '+(focus.count+1)+'ばんに いくには？':'わくの くもから はたは どっち？');
     if(miss>=2&&level)q('[data-d=hint]').outerHTML=b('map'+(level-1),'１つ まえへ');return;
   }
   if(k.startsWith('edit')){const i=+k.slice(4);edit=edit===i?-1:i;slots();message(edit<0?'つづきを えらぼう':(i+1)+'こめを どれに かえる？');return}
   if(k==='undo')plan=plan.slice(0,-1);
   else if(arrows[k]){
     if(edit>=0)plan=plan.slice(0,edit)+k+plan.slice(edit+1);
     else if(plan.length<map.max)plan+=k;
     else {message('かえたい やじるしを さわろう');return}
   }else return;
   edit=-1;save();sfx('pop');
   if(q('.ds-trace')||q('.turn-here')||q('.focus-here')||q('[data-d=next]'))render();else slots();
   message(plan?'うごかして ためそう。やじるしを さわると かえられるよ':'どっちに すすむ？');
 });
 change(record.level);
}

// Polar lattice: every impression is one undoable group, irrespective of symmetry.
const colors=['#d43669','#ed7424','#ffbf17','#159474','#1489c6','#6250b7','#303660','#fffced'];
const labels=['べに','だいだい','きん','みどり','あお','すみれ','こん','しろ'];
const shapes=['しずく','ひしがた','まる','はっぱ'];
function print(apply){
 open('ds-print','ほしの もよう',disposePrint);
 const surface=panel;
 let buttons,samples;
 const data=read(draft),groups=[],past=[],future=[],rings=[8,16,24],spots=[];
 let color=valid(data.color,colors.length),shape=valid(data.shape,4),copies=valid(data.copies,4),snap=valid(data.snap,3),mode=valid(data.mode,4);
 if(data.copies===undefined)copies=2;
 if(Array.isArray(data.groups)){
   for(const g of data.groups.slice(-48))if(Array.isArray(g)&&g.length===4&&g.every((n,i)=>Number.isInteger(n)&&n>=0&&n<[48,4,8,4][i]))groups.push(g);
 }
 const goals=[[],[0,4,8,16],[0,2,4,6,10,14,18,22],[1,3,5,7,8,12,16,20,25,28,31,34,37,40,43,46]];
 const goalsNames=['じゆう','ふたご','かざぐるま','ゆきの はな'];
 const scales=[1,2,4,8];
 const tau=Math.PI*2;
 rings.forEach((n,r)=>{
   for(let j=0;j<n;j++){
     const angle=j*tau/n,len=63*(r+1);
     spots.push({angle,x:236+Math.sin(angle)*len,y:236-Math.cos(angle)*len,n,j});
   }
 });
 function mirrored([at,c]){
   const {n,j}=spots[at];
   return Array.from({length:scales[c]},(_,i)=>at-j+(j+i*n/scales[c])%n);
 }
 function save(){store(draft,{groups,mode,snap,shape,color,copies})}
 q('section').innerHTML='<canvas width="1416" height="1416" tabindex="0" aria-label="もようの おさら。てんを タッチ。キーボードは 左右で てん、上下で わ、スペースで おす"></canvas>';
 const cv=q('canvas'),ctx=cv.getContext('2d');
 function stamp(c,x,y,a,col,kind){
   c.save();c.translate(x,y);c.rotate(a);
   c.fillStyle=colors[col];c.lineWidth=2;c.strokeStyle=col===7?'#bdafad':'#ffffffdd';
   c.beginPath();
   if(kind===0){c.moveTo(0,-28);c.bezierCurveTo(58,34,-58,34,0,-28)}
   if(kind===1){c.moveTo(0,-28);c.lineTo(20,0);c.lineTo(0,28);c.lineTo(-20,0)}
   if(kind===2)c.arc(0,0,21,0,tau);
   if(kind===3){c.moveTo(14,-26);c.quadraticCurveTo(27,13,-14,26);c.quadraticCurveTo(-27,-13,14,-26)}
   c.closePath();c.fill();c.stroke();
   c.strokeStyle=col===7?'#deccc8':'#ffffff9e';c.lineCap='round';c.lineWidth=4;
   c.beginPath();if(kind===2)c.arc(0,0,14,3.45,4.42);else {c.moveTo(kind===3?8:0,-14);c.lineTo(kind===3?-7:0,7)}
   c.stroke();c.restore();
 }
 let misses=0,cursor=-1,complete=false,selected=new Set();
 function dot(x,y,r,fill,line,w=1){
   ctx.beginPath();ctx.arc(x,y,r,0,tau);if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(line){ctx.lineWidth=w;ctx.strokeStyle=line;ctx.stroke()}
 }
 function draw(clean=false){
   ctx.setTransform(3,0,0,3,0,0);ctx.clearRect(0,0,472,472);
   if(!clean){
     dot(236,236,230,'#fffef7','#fff',8);dot(236,236,222,null,'#ce9a4a',2);
     for(const radius of [63,126,189])dot(236,236,radius,null,'#e9dcca',1.6);
     for(const p of spots)dot(p.x,p.y,[7,5,4][snap],'#90b5b1');
   }
   const current=new Map();
   for(const g of groups)for(const i of mirrored(g))current.set(i,g);
   for(const [i,g] of current){
     const {x,y,angle}=spots[i];stamp(ctx,x,y,angle,g[2],g[3]);
   }
   if(groups.length||!clean){
     dot(236,236,26,'#fff3c4','#f1b53d',3);
     for(let i=0;i<8;i++)dot(236+15*Math.sin(i*tau/8),236-15*Math.cos(i*tau/8),4,'#e69634');
     dot(236,236,8,'#ffc130');
   }
   if(clean)return;
   selected=new Set(current.keys());
   let missing=goals[mode].filter(i=>!current.has(i));
   for(const i of goals[mode]){
     const {x,y}=spots[i];if(current.has(i))dot(x,y,27,null,'#168873',1.8);
     else {ctx.setLineDash([6,4]);dot(x,y,22,'#ffdf8f66','#854724',3);ctx.setLineDash([])}
   }
   if(cursor>=0)dot(spots[cursor].x,spots[cursor].y,26,null,'#093c61',4);
   complete=!!mode&&!missing.length;
   q('[data-d=apply]').disabled=q('[data-d=clear]').disabled=!groups.length;
   q('[data-d=undo]').disabled=!past.length;
   q('[data-d=redo]').disabled=!future.length;
   q('[data-d=hint]').textContent=complete&&mode<3?'つぎへ ▶':'ヒント';
   q('.ds-count').textContent=mode?(goals[mode].length-missing.length)+' / '+goals[mode].length:'';
   if(complete){if(!(record.flowers&1<<mode-1)){record.flowers|=1<<mode-1;store(key,record)}
     message('わっかが ぜんぶ さいたよ！　いろや かたちを かえても いいね')}
 }
 // Show the actual rotation on the button, including the positions opposite the finger.
 function constellation(n){
   const dots=Array.from({length:n},(_,i)=>{
     const a=tau*i/n;
     return '<circle cx="'+(18+12*Math.sin(a)).toFixed(2)+'" cy="'+(18-12*Math.cos(a)).toFixed(2)+'" r="'+(n===8?3:4)+'"/>'
   }).join('');
   return '<svg width="32" height="32" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="12" fill="none" stroke="currentColor" opacity=".42" stroke-width="1.5"/>'+dots+'</svg>'+n
 }
 function menu(){
   q('nav').innerHTML=goalsNames.map((name,i)=>b('mode'+i,name,'aria-pressed="'+(mode===i)+'"')).join('');
   const row=(key,items,choice)=>'<div class="ds-options">'+items.map((item,i)=>b(key+i,item,'aria-pressed="'+(i===choice)+'"')).join('')+'</div>';
   q('aside').innerHTML='<div class="ds-line"><strong>１かいで いくつ？</strong><span class="ds-count"></span>'+b('hint','ヒント')+'</div>'+
     row('copies',scales.map(constellation),copies)+
     '<div class="ds-options">'+shapes.map((v,i)=>b('shape'+i,'<canvas width="80" height="80"></canvas>','aria-label="'+v+'" aria-pressed="'+(i===shape)+'"')).join('')+'</div>'+
     '<div class="ds-options ds-colors">'+colors.map((v,i)=>b('color'+i,'<i style="background:'+v+'"></i>','aria-label="'+labels[i]+'" aria-pressed="'+(i===color)+'"')).join('')+'</div>'+
     '<strong>ゆびの おてつだい</strong>'+row('snap',['ひろく','ふつう','こまかく'],snap)+
     '<div class="ds-line">'+b('undo','↶','aria-label="ひとつ もどす"')+b('redo','↷','aria-label="やりなおす"')+b('clear','消す','aria-label="もようを けす。もどせるよ"')+b('apply','絵に おす','class="ds-primary"')+'</div>';
   samples=[...q('aside').querySelectorAll('canvas')];
   buttons=[...panel.querySelectorAll('[data-d][aria-pressed]')];
   tint();draw()
 }
 function tint(){
   samples.forEach((el,i)=>{
     const c=el.getContext('2d');c.clearRect(0,0,80,80);stamp(c,40,40,0,color,i)
   })
 }
 function refresh(choice){
   const pressed=['mode'+mode,'shape'+shape,'copies'+copies,'color'+color,'snap'+snap];
   for(const btn of buttons){
     const value=String(pressed.includes(btn.dataset.d));
     if(btn.getAttribute('aria-pressed')!==value)btn.setAttribute('aria-pressed',value)
   }
   if(choice==='color')tint();
   if(['shape','color','copies'].includes(choice)){
     if(complete)message('わっかが ぜんぶ さいたよ！　いろや かたちを かえても いいね')
   }else draw()
 }
 function invite(){message(mode?'てんせんの わっかに もようを さかせよう':'てんに タッチ。ゆびを ずらして、はなすと さくよ')}
 function historyStep(){
   past.push(groups.slice());if(past.length>24)past.shift();future.length=0
 }
 function add(i){
   const g=[i,copies,color,shape];
   historyStep();
   const hit=new Set(mirrored(g)),next=[];
   for(const prev of groups)if(!hit.has(prev[0]))next.push(prev);
   for(const j of hit)next.push([j,0,color,shape]);
   groups.splice(0,groups.length,...next);
   draw();save();sfx('pop');
   if(!complete)message(scales[copies]+'こ さいたね！　'+(mode?'つぎの わっかは どこ？':'こんどは いくつ さかせる？'));
 }
 // Stamp locations are predictions until the same finger lifts. A vector overlay
 // follows the snapped group without modifying either the drawing or its undo history.
 let held=null;
 const inkFace=[
   'M0 -28 C58 34 -58 34 0 -28Z','M0 -28L20 0 0 28 -20 0Z',
   'M-21 0a21 21 0 1 0 42 0a21 21 0 1 0 -42 0','M14 -26Q27 13 -14 26Q-27 -13 14 -26Z'
 ];
 function closestPoint(e,rect){
   const x=472*(e.clientX-rect.left)/rect.width,y=472*(e.clientY-rect.top)/rect.height;
   if(x<0||x>472||y<0||y>472)return -1;
   let index=-1,dist=[52,29,15][snap]**2;
   for(let i=0;i<spots.length;i++){
     const p=spots[i],d=(x-p.x)**2+(y-p.y)**2;
     if(d<dist){index=i;dist=d}
   }
   return index
 }
 function hover(e){
   if(!held||held.id!==e.pointerId)return;
   const i=closestPoint(e,held.box);
   if(i===held.at)return;
   held.at=i;
   if(i<0){held.layer?.remove();return}
   if(!held.layer){
     const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
     svg.setAttribute('class','ds-trial164');svg.setAttribute('viewBox','0 0 472 472');
     svg.setAttribute('aria-hidden','true');
     svg.innerHTML=Array.from({length:scales[copies]},(_,j)=>
       '<g><circle r="30" fill="white" fill-opacity=".8" stroke="#16455e" stroke-width="'+(j?2:3)+'" stroke-dasharray="'+(j?'4 4':'none')+'"/>'+
       '<path d="'+inkFace[shape]+'" fill="'+colors[color]+'" stroke="'+(color===7?'#967965':'#fff')+'" stroke-width="2"/></g>'
     ).join('');
     held.layer=svg
   }
   if(!held.layer.isConnected)cv.after(held.layer);
   mirrored([i,copies]).forEach((point,j)=>{
     const p=spots[point];held.layer.children[j].setAttribute('transform','translate('+p.x+' '+p.y+') rotate('+360*p.j/p.n+')')
   })
 }
 function release(e){
   if(!held||e?.pointerId!=null&&held.id!==e.pointerId)return;
   const h=held;held=null;h.layer?.remove();
   if(cv.hasPointerCapture?.(h.id))cv.releasePointerCapture(h.id)
 }
 function choosePoint(index){
   cursor=-1;
   if(index<0){
     if(snap&&++misses>=2)q('[data-d=snap0]').classList.add('ds-suggest');
     message(snap?'「ひろく」で てんに すいつくよ':'おさらの てんを おしてみよう');return
   }
   misses=0;q('[data-d=snap0]').classList.remove('ds-suggest');add(index)
 }
 cv.onpointerdown=e=>{
   if(held||e.button!==0||!e.isPrimary)return;
   const box=cv.getBoundingClientRect();
   held={id:e.pointerId,box,at:-1};
   try{cv.setPointerCapture(e.pointerId)}catch{}
   hover(e)
 };
 cv.onpointermove=hover;
 cv.onpointerup=e=>{
   if(!held||held.id!==e.pointerId)return;
   const rect=cv.getBoundingClientRect(),i=closestPoint(e,rect),started=held.at>=0;
   release(e);
   if(i>=0||!started&&e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom)choosePoint(i)
 };
 cv.onpointercancel=cv.onlostpointercapture=release;
 cv.onpointerleave=e=>{if(!cv.hasPointerCapture?.(e.pointerId))release(e)};
 window.addEventListener('resize',release);window.addEventListener('blur',release);
 document.addEventListener('visibilitychange',release);
 function disposePrint(){
   release();
   window.removeEventListener('resize',release);window.removeEventListener('blur',release);
   document.removeEventListener('visibilitychange',release);
   for(const c of surface.querySelectorAll('canvas')){c.width=0;c.height=0}
 }
 cv.onkeydown=e=>{
   if(held)return;
   if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return;
   e.preventDefault();const {j,n}=spots[Math.max(0,cursor)];
   if(cursor===-1)cursor=0;
   else if(e.key===' '||e.key==='Enter'){add(cursor);return}
   else if(e.key==='ArrowRight'||e.key==='ArrowLeft')cursor=cursor-j+(n+j+(e.key==='ArrowRight'?1:-1))%n;
   else {const r=(rings.indexOf(n)+(e.key==='ArrowUp'?1:2))%3;cursor=[0,8,24][r]+Math.round(j/n*rings[r])%rings[r]}
   draw()
 };
 panel.addEventListener('click',e=>{
   const k=e.target.closest('button')?.dataset.d;
   if(!k||k==='say'||k==='back'||held)return;
   if(k==='apply'){
     draw(true);
     try{if(apply(cv)){surface.close();return}message('みえる レイヤーを えらんでね')}finally{if(surface.open)draw()}return;
   }
   const match=/^(shape|color|mode|snap|copies)(\d)$/.exec(k);
   if(match){
     const i=+match[2];
     if(match[1]==='shape')shape=i;
     if(match[1]==='color')color=i;
     if(match[1]==='snap'){snap=i;misses=0;q('[data-d=snap0]').classList.remove('ds-suggest')}
     if(match[1]==='copies')copies=i;
     if(match[1]==='mode')mode=i;
     invite();
   }else if(k==='undo'){future.push(groups.slice());groups.splice(0,groups.length,...past.pop());invite()}
   else if(k==='redo'){past.push(groups.slice());groups.splice(0,groups.length,...future.pop());invite()}
   else if(k==='clear'){historyStep();groups.length=0;message('もどすと もういちど みられるよ')}
   else if(k==='hint'){
     if(complete&&mode<3){mode++;invite()}
     else {
       cursor=goals[mode].find(i=>!selected.has(i))??0;draw();
       message(mode&&!complete?(copies?'こい わくの むかいに もようを おくと どうなる？':'こい わくに おしてみよう。２こなら どうなる？'):'１かいで さく かずを かえてみよう');return
     }
   }
   refresh(match?.[1]);save();
 });
 invite();menu();
}
document.addEventListener('DOMContentLoaded',()=>{
 const box=document.getElementById('discovery-notes');
 box.ontoggle=()=>{
   const r=progress(),i=maps.findIndex((_,i)=>!(r.passed&1<<i));
   const routes=maps.filter((_,i)=>r.passed&1<<i).map(m=>m.name);
   box.querySelector('div').innerHTML='<p>ひらめきラボ › そらの たび<br>たどり着いた場所　'+(routes.join('、')||'これから')+'<br>次は '+(i<0?'同じ旗への別の道を探す':maps[i].name+'で 止まる場所を予想する')+'</p><p>おえかき › もよう<br>咲かせた模様　'+(['ふたご','かざぐるま','ゆきの はな'].filter((_,i)=>r.flowers&1<<i).join('、')||'自由に試せます')+'<br>次は 同じ形を２つと４つで見比べる</p><small>この端末の記録です。手先の補助は「ひろく」から変えられます。正答率や速さで評価しません。</small>';
 }
});
root.Discovery={sky,print};
})(typeof window==='undefined'?globalThis:window);
