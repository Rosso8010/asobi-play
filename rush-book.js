/* Picture-book activities share the quest clock, including pause and pass. */
const RushBook=(()=>{
 'use strict';
 const art=k=>'rush-art/'+k+'.webp';
 const img=(key,name='')=>'<img draggable="false" alt="'+name+'" src="'+art(key)+'">';
 const make=(parent,tag,cls,html='')=>{
   const e=document.createElement(tag);e.className=cls;e.innerHTML=html;parent.append(e);return e;
 };
 const pace=()=>PlayLevel.value('rush');
 const group=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 function activity(index,h){
   const {win,miss,clock,btn,choice,seq,stamp,shuffle,pick,ri,shape,dice,animals,letters,colors}=h;
   const level=pace(),easy=level<0,hard=level>0;
   const game=(instr,mount)=>({instr,mount});
   const show=(t)=>{document.getElementById('rush-instr').textContent=t};
   const cue=n=>RushStudio.cue('pick',n);
   const count=(n,m)=>RushStudio.progress(n,m);
   const row=p=>make(p,'div','rushrow');
   const dots=(n,limit=n)=>'<span class="rb-ten">'+group(limit,i=>'<i class="'+(i<n?'full':'')+'"></i>')+'</span>';
   const options=(n,max=Infinity,min=0)=>{
     const below=[n-1,n-2,n-3].filter(x=>x>=min),above=[n+1,n+2,n+3].filter(x=>x<=max);
     const plans=[[...shuffle(below),...shuffle(above)],[...shuffle(above),...shuffle(below)]];
     if(below.length&&above.length)plans.push([pick(below),pick(above)]);
     const pool=pick(plans);
     return [n,...pool.slice(0,2)].map(label=>({label,ok:n===label}));
   };
   if(index===51)return game('ひを なぞろう！ タップでも いいよ',dm=>{
     const plate=make(dm,'div','rb-plate',img('book-cake','いちごの ケーキ'));
     let left=3,prev=null,pid=null;
     const lights=Array.from({length:3},(_,i)=>{
       const c=make(plate,'button','rb-light','<i></i><span></span>');
       c.setAttribute('aria-label',(i+1)+'ばんの ひ');c.style.left=(28+22*i)+'%';
       c.onclick=()=>extinguish(c);return c;
     });
     function extinguish(c){
       if(c.classList.contains('out')||clock.isPaused())return;
       c.classList.add('out');c.setAttribute('aria-label','きえたよ');left--;count(3-left,3);
       if(left){cue(3-left);show('あと '+left+'つ！')}else{show('ぜんぶ きえた！ おめでとう！');win()}
     }
     function trace(e){
       if(e.pointerId!==pid)return;
       const x=e.clientX,y=e.clientY,[a,b]=prev||[x,y],dx=x-a,dy=y-b;
       lights.forEach(c=>{
         const r=c.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;
         const t=Math.max(0,Math.min(1,((cx-a)*dx+(cy-b)*dy)/(dx*dx+dy*dy||1)));
         if(Math.hypot(a+t*dx-cx,b+t*dy-cy)<=r.width*.55)extinguish(c);
       });prev=[x,y];
     }
     plate.onpointerdown=e=>{if(!e.isPrimary)return;pid=e.pointerId;prev=null;plate.setPointerCapture(pid);trace(e)};
     plate.onpointermove=trace;plate.onpointerup=e=>{trace(e);pid=null};plate.onpointercancel=()=>pid=null;
   });
   if([37,40,49].includes(index)){
     const egg=index===40,rocket=index===37,total=egg?5:rocket?8:6;
     return game(egg?'たまごを ５かい トントン！':rocket?'８かい おして はっしゃ！':'６かい おして さかせよう',dm=>{
       let n=0,hold;const holder=make(dm,'div','rb-grow'+(egg?' nest':''));
       const b=btn('',step);holder.append(b);b.className='rb-grow-btn';
       const meter=make(dm,'div','rb-meter');count(0,total);
       function draw(){
         const key=egg?(n===5?'chick':'egg'):rocket?'rocket':n===6?'flower':n>=3?'bud':'sprout';
         b.innerHTML=img('book-'+key,egg?'たまご':rocket?'ロケット':'おはな');
         if(egg&&n&&n<5)b.innerHTML+='<svg viewBox="0 0 100 100"><path d="'+['M48 20 l9 13','l-15 10','l14 12','l-15 10 10 14'].slice(0,n).join(' ')+'" stroke="#865034" stroke-width="2.5" fill="none" stroke-linejoin="round"/></svg>';
         meter.innerHTML=group(total,i=>'<i class="'+(i<n?'full':'')+'"></i>');
       }
       function step(){
         if(n>=total||clock.isPaused()||!b.isConnected)return;
         n++;count(n,total);draw();
         if(n<total){cue(n);return}
         b.disabled=true;b.classList.add(rocket?'blast':'born');show(egg?'ひよこが うまれたよ！':rocket?'そらへ しゅっぱつ！':'きれいに さいたね！');win();
       }
       if(rocket){
         b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);hold=clock.setTimeout(function pump(){step();if(n<total&&b.isConnected)hold=clock.setTimeout(pump,220)},450)};
         b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>clock.clearTimeout(hold);
       }
       draw();
     });
   }
   if(index===9||index===16||index===19){
     const ten=index===9,lower=index===19;
     const a=ten?ri(1,5):pick(letters.split('')),other=ten?10-a:lower?a.toLowerCase():a;
     const cards=[a,other];
     for(const v of shuffle(ten?[1,2,3,4,5,6,7,8,9]:letters.split(''))){
       if(!cards.includes(v)&&(!ten||!cards.includes(10-v)))cards.push(v);
       if(cards.length>=(easy?3:hard?6:4))break;
     }
     return game(ten?'２まいで 10に しよう':lower?'おおもじと こもじの ペアを さがそう':'おなじ もじを ２つ えらぼう',dm=>{
       const tray=make(dm,'div','rb-pair'),rack=row(dm),picked=[];
       function draw(){
         const sum=picked.reduce((a,x)=>a+Number(x.textContent),0);
         tray.innerHTML='<strong>'+[0,1].map(i=>picked[i]?.textContent||'□').join(ten?' ＋ ':'　')+(ten&&picked.length===2?' ＝ '+sum:'')+'</strong>'+(ten?dots(sum,Math.max(10,sum)):'');
         count(picked.length,2);
       }
       shuffle(cards).forEach(v=>{
         const b=btn(v,()=>{
           if(picked.includes(b)){picked.splice(picked.indexOf(b),1);b.classList.remove('held')}
           else if(picked.length<2){picked.push(b);b.classList.add('held')}
           else {show('もどす １まいを おしてね');return}
           draw();cue(picked.length);
           if(picked.length<2){show(picked.length?'もう １まい えらぼう':'２まい えらぼう');return}
           const [x,y]=picked.map(e=>e.textContent);
           if(ten?+x+ +y===10:x.toUpperCase()===y.toUpperCase()){show(ten?'ぴったり 10！':'ペアに なったね！');win()}
           else show((ten?(+x+ +y>10?'10より おおいね。':'10より すくないね。'):'')+'１まい おして もどそう');
         });rack.append(b);
       });draw();
     });
   }
   if(index<=1){
     const [a,b]=shuffle([1,2,3,4,5,6,7,8,9]);
     return choice(index?'ちいさい かずは どっち？':'おおきい かずは どっち？',[a,b].map(v=>({label:'<span>'+v+'</span>'+dots(v,9),ok:index?v<a||v<b:v>a||v>b})));
   }
   if(index>=2&&index<=5){
     let a=ri(2,easy?4:9),b=ri(1,easy?3:8);
     let path='';
     try{path=localStorage.getItem('asobi-keisan-path-v1')||''}catch{}
     const bigger=hard||(!easy&&index<=3&&(path==='regular'||path==='minus'||QUEST.parent().range==='double'));
     if(bigger&&index!==4){a=ri(22,68);b=ri(10,21)}
     if(index===3&&b>=a)b=ri(1,a-1);
     if(index===4){a=ri(2,hard?9:5);b=ri(2,hard?9:5)}
     const val=[a+b,a-b,a*b,b][index-2];
     const prompt=index===5?a+' + □ = '+(a+b):a+[' + ',' − ',' × '][index-2]+b+' = ?';
     const task=choice(index===5?'しかくに はいる かずは？':'こたえは どれ？',options(val),prompt);
     task.help=()=>index===4?group(a,()=>dots(b)):bigger?'<b>'+b+' ＝ '+(b-b%10)+' ＋ '+b%10+'</b>':dots(a,index===5?a+b:a)+(index===5?'':index===3?' − ':' ＋ ')+(index===5?'':dots(b));
     if(index===5&&bigger)task.help=()=>'<b>'+a+' → '+(a+b)+'</b>';
     return task;
   }
   if(index===8){const a=easy?1:ri(1,hard?30:7);return seq('ちいさい じゅんに おそう',[a,a+1,a+2].map(String))}
   if(index===11){const n=ri(1,6);return choice('てんは いくつ？',options(n,6,1),dice(n))}
   if(index===13)return choice('なにも ない おさらは どれ？',[0,ri(1,2),ri(3,4)].map(v=>({ok:!v,label:'<span class="rb-dish" aria-label="'+v+'こ">'+group(v,()=>stamp('apple','small'))+'</span>'})));
   if(index===24){
     const c=shuffle(colors.slice());return choice('まるを さがそう',['circle','square','triangle'].map((k,i)=>({label:shape(k,c[easy?0:i][1]),ok:!i})));
   }
   if(index===28){
     const keys=shuffle(['rabbit','elephant','fish','chick','frog']).slice(0,hard?4:3),t=keys[0];
     return choice('この かげは だれ？',keys.map(k=>({label:stamp(k),ok:k===t})),'<span class="shadowed">'+stamp(t)+'</span>');
   }
   if(index===30){
     const calls=['ワンワン','ニャーニャー','モーモー','ブーブー','ガオー','パオーン'];
     const keys=['dog','cat','cow','pig','lion','elephant'],idx=ri(0,5);
     const task=choice('「'+calls[idx]+'」と なくのは？',[keys[idx],...shuffle(keys.filter((k,i)=>i!==idx)).slice(0,2)].map(k=>({label:stamp(k),ok:k===keys[idx]})));
     task.call=idx;return task;
   }
   if(index===31){
     const keys=shuffle(animals.slice()).slice(0,hard?5:easy?2:3),t=keys[0];
     return game('よく みて おぼえよう',dm=>{
       function study(){dm.innerHTML='';show('よく みて おぼえよう');make(dm,'div','rb-study',stamp(t));dm.append(btn('おぼえた！',test,true))}
       function test(){dm.innerHTML='';show('さっき いたのは だれ？');const rack=row(dm);shuffle(keys.slice()).forEach(k=>rack.append(btn(stamp(k),b=>{if(k===t){b.classList.add('okd');win()}else{miss()}})));dm.append(btn('もういちど みる',study,true))}
       study();
     });
   }
   if(index===32){
     const t=pick(animals),target=ri(0,easy?1:2);
     return game('はこから のぞく こは どこ？',dm=>{
       const boxes=row(dm);
       for(let i=0;i<(easy?2:3);i++){
         const b=btn((i===target?stamp(t):'')+stamp('box'),()=>{
           if(i===target){b.classList.add('reveal');win()}else{b.classList.add('empty');miss()}
         });b.className='rb-box';b.setAttribute('aria-label',(i+1)+'ばんの はこ');boxes.append(b);
       }
     });
   }
   if(index===45)return game('さいたら おそう！',dm=>{
     let ready=false;
     const b=btn(img('book-bud','つぼみ'),()=>{
       if(ready){show('ぴったり！');win()}
       else {show('まだ つぼみ。さいたら おそう');RushStudio.cue('try')}
     });b.className='rb-wait';dm.append(b);
     clock.setTimeout(()=>{if(!b.isConnected)return;ready=true;b.innerHTML=img('book-flower','さいたよ');show('いま！');cue(1)},ri(1600,3800));
   });
   if(index===55){
     const weather=pick([['あめ','umbrella','☔'],['ゆき','glove','❄️'],['まぶしい ひ','shade','☀️']]);
     return choice(weather[0]+'の ひに ぴったりなのは？',[['umbrella',stamp('umbrella')],['glove',img('book-mittens','てぶくろ')],['shade',img('book-glasses','サングラス')]].map(([k,label])=>({label,ok:k===weather[1]})),weather[2]);
   }
   if(index===59){
     const [a,b]=shuffle(['square','circle','triangle']).slice(0,2).map(k=>shape(k,'#1876c0'));
     const unit=easy?[a,b]:pick([[a,b,b],[a,a,b],[a,b]]),n=unit.length*2-1;
     return choice('つぎの かたちは？',[a,b].map(label=>({label,ok:label===unit[n%unit.length]})),'<span class="rb-pattern">'+group(n,i=>unit[i%unit.length])+' ?</span>');
   }
   if(index===61){const a=ri(1,9);return choice('10まで あと いくつ？',options(10-a,10),dots(a,10))}
   if(index===62){
     const right=pick([true,false]);
     return game((right?'みぎ':'ひだり')+'の こを おそう',dm=>{
       const rack=row(dm);shuffle(animals.slice()).slice(0,2).forEach((k,i)=>rack.append(btn(stamp(k),b=>{if(i===+right){b.classList.add('okd');win()}else miss()})));
     });
   }
   if(index===63&&hard){const a=ri(5,9),b=ri(3,7);return choice('はこに '+a+'こ。あとから '+b+'こ。ぜんぶで？',options(a+b),stamp('box')+' ＋ '+b)}
 }
 const tips=[
 'おなじ たかさまで かぞえてみよう','どっちが はやく おわるかな','わけて たしてみよう','うしろに もどってみよう','ひとつの はこに いくつ？','はじめの かずから いくつ すすむ？',
 'たべた あとを かぞえよう','ひとりずつ さわって みよう','いちばん ちいさいのは？','あいている まるを かぞえよう','のこりで いちばん おおきいのは？','てんを ひとつずつ みよう','ひとつずつ くみに しよう','からっぽの おさらを さがそう','ふたりに ひとつずつ くばろう',
 'せんの むきを みよう','かたちを くらべよう','ABCの うたで つづけてみよう','うたの じゅんに すすもう','おおもじと こもじを １つずつ','じの かたちを みよう','どんな ものの かたちかな','うえの せんを くらべよう',
 'いろの なまえを きいてみよう','かどは あるかな？','うえの いろと くらべよう','はしから はしまで みよう','ひとりだけ ちがうよ','みみと しっぽに ちゅうもく','ひげと さんかくの みみは？','なきまねを きいてみよう','もういちど みても いいよ','はこの うえを みよう',
 'ほしと はんたいに ひっぱろう','ひもより うえを さわろう','あなが うごいたら ちゅうもく','りんごの したに かごを うごかそう','おしたままでも いいよ','かみを はこまで うごかそう','ハエの いく さきで まとう','ひびが のびるよ。もういちど','くるまを はたまで うごかそう','ボールを かごまで はこぼう','あみを ちょうの そばへ','のこりの ほしを おそう',
 'つぼみが ひらくまで まとう','ゆびで ひとつずつ かぞえよう','きいろい ところに わが きたら おそう','くちの むきを みよう','つぼみを もういちど おそう','かさを あたまの うえへ','ひとつずつ おしても いいよ','りんごを ひとつずつ はこぼう','ちょうを はなまで うごかそう','ひよこを すまで はこぼう','そらの もようを みよう','いきているのは どれ？','せなかを よく みよう','うまれる まえは？','はじめから もういちど みよう','いくつずつ ふえているかな','あきを かぞえよう','からだの むきと あわせて みよう','つづけて かぞえよう','みじかい はりから あわせよう'
 ];
 function help(i,g){
   return {line:{text:tips[i],keys:['^hint'+i]},visual:g.help};
 }
 const icons='toy0|toy1|toy2|toy3|toy4|toy5|apple|rabbit|123|toy6|321|toy7|apple|0|toy8|toy9|BB|→B|ABC|Aa|山|川|花|🎨|●|🟢|◯|panda|elephant|cat|cow|dog|toy10|ball|balloon|mole|basket|book-rocket|bin|fly|book-egg|car|ball|net|star|book-bud|bell|◎|☺|book-flower|umbrella|book-cake|apple|butterfly|book-house|book-parasol|lion|chick|book-chick|▲●|+2|10|→|box|toy11|●▲|toy12|▦|fish|🧱|toy13|toy15|bear|↻|◉|🔑|elephant|◐|toy14|▥|▦|book-ruby|basket|rocket|key|🗾|🪐'.split('|');
 function library(grid,tasks,start){
   let recent=[];
   try{recent=JSON.parse(localStorage.getItem('rush-recent')||'[]')}catch{}
   const top=document.createElement('div');top.className='rb-recent';
   grid.before(top);
   function card(t,i){
     const b=document.createElement('button'),k=icons[i],tone=i%5;
     b.className='rb-tile tone'+tone;
     const symbol=k==='bin'?'<img alt="" src="rush-bin.png">':/^[a-z][a-z0-9-]*$/.test(k)?img(k):k;
     make(b,'span','rb-icon',symbol).setAttribute('aria-hidden','true');
     make(b,'strong','',t.name);
     const verb=[37,40,49].includes(i)?'たたく':i===51?'なぞる':[38,41,42,43,50,52,53,54,85].includes(i)?'はこぶ':[8,10,18,58].includes(i)?'ならべる':[30,46].includes(i)?'きく':[31,72,82].includes(i)?'おぼえる':i===71?'たどる':i===64?'あわせる':i>=65&&i<=80?'かんがえる':i>=32&&i<=48?'タッチ':'えらぶ';
     make(b,'small','',verb);
     b.onclick=()=>start([{...t}],t.name);
     return b;
   }
   tasks.forEach((t,i)=>grid.append(card(t,i)));
   const prev=Array.isArray(recent)?recent.map(k=>tasks.findIndex(t=>t.key===k)).filter(i=>i!==-1).slice(0,3):[];
   if(prev.length){make(top,'b','','さっき あそんだ');prev.forEach(i=>top.append(card(tasks[i],i)))}
   else top.remove();
 }
 function remember(t){
   try{
     const key=t.key||t.kind+':'+(t.index||0),prev=JSON.parse(localStorage.getItem('rush-recent')||'[]');
     localStorage.setItem('rush-recent',JSON.stringify([key,...prev.filter(k=>k!==key)].slice(0,3)));
   }catch{}
 }
 return {activity,help,library,remember};
})();
