/* Picture-book activities share the quest clock, including pause and pass. */
const RushBook=(()=>{
 'use strict';
 const art=k=>'rush-art/'+k+'.webp';
 const img=(key,name='')=>'<img draggable="false" alt="'+name+'" src="'+art(key)+'">';
 const make=(parent,tag,cls,html='')=>{
   const e=document.createElement(tag);e.className=cls;e.innerHTML=html;parent.append(e);return e;
 };
 const pace=()=>QUEST.pace();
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
   if(index===14)return picnic({btn,clock,win,show,cue,count,pick,shuffle,level});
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
   if(index===49){
     // This is a pattern puzzle. The two ingredients are clues, not a literal plant-care recipe.
     const mark=['しずく','おひさま'];
     const art=[
      '<path d="M48 7C37 26 17 42 17 59a31 31 0 0 0 62 0C79 42 59 26 48 7Z" fill="#64d6f3" stroke="#1d5784"/><path d="M28 52Q29 45 39 36" stroke="white" stroke-width="6" fill="none"/>',
      '<path stroke="#98551e" stroke-width="7" d="M48 4v8m0 72v8M4 48h8m72 0h8M17 17l6 6m50 50 6 6M17 79l6-6m50-50 6-6"/><circle cx="48" cy="48" r="28" fill="#ffcf57" stroke="#aa561b"/><path stroke="#fff59c" d="M27 43Q30 31 42 27" fill="none" stroke-width="6"/>'
     ];
     const logo=k=>'<svg viewBox="0 0 96 96" stroke-width="4" stroke-linecap="round" aria-hidden="true">'+art[k]+
      '<g fill="#343051" transform="translate(0 '+(k?0:9)+')"><circle cx="37" cy="49" r="3.7"/><circle cx="59" cy="49" r="3.7"/><path d="M43 56q5 8 10 0" fill="none" stroke="#343051"/><g fill="#ef8578"><ellipse cx="29" cy="55" rx="5" ry="3"/><ellipse cx="67" cy="55" rx="5" ry="3"/></g></g></svg>';
     const group=hard?pick([[0,0,1],[1,0,0],[0,1,1],[1,1,0]]):easy?[0,1]:pick([[0,1],[1,0]]);
     const total=easy?4:hard?9:6,steps=Array.from({length:total},(_,i)=>group[i%group.length]);
     const label=easy?'おなじ えを おそう':'つづきは どっち？';
     let n=0,help=false,repeat=0,clear;
     const gameBox=game('はなを さかせよう',dm=>{
       const area=make(dm,'div','rb-garden161');
       const plant=make(area,'div','rb-plant161'),canvas=make(plant,'canvas','');
       canvas.setAttribute('role','img');const paint=PlayMotion.growth(canvas,'flower',total,clock,steps);
       const side=make(area,'div','rb-invite161');
       const ribbon=make(side,'div','rb-strip161');
       const caption=make(side,'strong','');caption.setAttribute('role','status');
       const pair=make(side,'div','rb-buddies161');
       const actions=mark.map((s,k)=>{
         const b=btn(logo(k)+'<span>'+s+'</span>',()=>attempt(k));
         b.className='rb-helper161';b.setAttribute('aria-label',s);pair.append(b);return b
       });
       const visual=make(plant,'span','rb-gift161');
       let dropped=false;
       Feel.carry(area,'.rb-helper161',b=>{
         if(clock.isPaused()||n===total)return;
         const token=make(area,'span','sow164');token.innerHTML=logo(actions.indexOf(b));token.setAttribute('aria-hidden','true');
         const box=area.getBoundingClientRect(),cx=area.clientWidth/box.width,cy=area.clientHeight/box.height;
         // #rush-dom intentionally lets non-button hits pass through to the game.
         // Hit test the painted planter, not the underlying stage.
         const pot=plant.getBoundingClientRect();
         const onPot=e=>!!e&&e.clientX>=pot.left+pot.width*.14&&e.clientX<=pot.right-pot.width*.14&&
           e.clientY>=pot.top+pot.height*.05&&e.clientY<=pot.bottom;
         plant.classList.add('soil164');Feel.playTouch('lift');
         return {
           move(e){
             token.style.transform='translate3d('+((e.clientX-box.left)*cx-30)+'px,'+((e.clientY-box.top)*cy-64)+'px,0)';
             const over=onPot(e);
             if(over&&!plant.classList.contains('water164'))Feel.playTouch('tick');
             plant.classList.toggle('water164',over);
           },
           stop(e){
             token.remove();plant.classList.remove('water164','soil164');
             if(onPot(e)&&!clock.isPaused()&&b.isConnected){
               dropped=true;b.click();dropped=false
             }
           }
         }
       });
       const cells=steps.map((k,i)=>{
         const chip=make(ribbon,'span','');if(i&&i%group.length===0)chip.classList.add('divider');return chip
       });
       function draw(animate=true){
         if(animate)paint(n);
         count(n,total);
         const known=easy?total:group.length*2;
         canvas.setAttribute('aria-label',(n===total?'さいた はな':'そだつ め')+' '+n+' / '+total+'　はなびら '+steps.slice(0,n).map(k=>mark[k]).join(' '));
         cells.forEach((el,i)=>{
           el.classList.remove('retry166');const show=i<known||i<n||i===n&&help;
           if(el.shown!==show){el.shown=show;el.innerHTML=show?logo(steps[i]):'？'}
           el.classList.toggle('partner163',i===n-group.length&&n<total&&(help||repeat>0));
           if(i===n&&repeat>0&&n>=group.length)el.classList.add('echo163');else el.classList.remove('echo163');
           el.setAttribute('role','img');el.setAttribute('aria-label',(i+1)+'ばんめ '+(show?mark[steps[i]]:'なにかな')+(i===n?' いま ここ':''));
           el.classList.toggle('done',i<n);el.classList.toggle('now',i===n);
         });
         actions.forEach((b,i)=>{
           b.classList.toggle('trace',(n===0||help||easy)&&i===steps[n]);
           b.disabled=n===total;
         });
         caption.textContent=n===total?'さいたね！':n>=known&&!help?label:mark[steps[n]]+' は どっち？';
       }
       function attempt(k){
         if(n===total)return;
         if(k!==steps[n]){
           help=easy||++repeat>1;
           draw(false);
           const prev=cells[Math.max(0,n-group.length)];
           if(n>=group.length)prev.classList.add('match');
           if(!help&&n>=group.length*2){
             const trial=cells[n];trial.innerHTML=logo(k);trial.shown=null;trial.classList.add('retry166');
             trial.setAttribute('aria-label',mark[k]+'　ここだけ かえてみよう');
             caption.textContent='↔ ここだけ かえてみよう';RushStudio.cue('try');return
           }
           caption.textContent=help?'しるしを みてみよう':n>=group.length?'まえの ならびと くらべよう':'かたちを みくらべよう';
           RushStudio.cue('try');return
         }
         cells.forEach(el=>el.classList.remove('match'));
         n++;repeat=0;help=false;
         clock.clearTimeout(clear);visual.innerHTML=logo(k);
         if(!Feel.still()&&!PREF.calm&&!Feel.light()){
            visual.getAnimations?.().forEach(a=>a.cancel());
            const b=actions[k].getBoundingClientRect(),end=visual.getBoundingClientRect();
            const dx=b.left-end.left+(b.width-end.width)*.5,dy=b.top-end.top+(b.height-end.height)*.5;
            const path=dropped?[{transform:'scale(1.12)'},{transform:'scale(.9)'}]:
               [{transform:'translate('+dx+'px,'+dy+'px) scale(.85)'},{transform:'translate('+dx*.44+'px,'+(dy*.44-48)+'px)'},{transform:'none'}];
            visual.animate?.(path,{duration:dropped?120:230,easing:'ease-out'});
         }
         clear=clock.setTimeout(()=>visual.replaceChildren(),300);
         draw();if(n===total){show('ならびが つながって さいたよ！');
         const strip=document.createElement('div');strip.className='grow167';strip.setAttribute('aria-label','くりかえしを かえてみよう');
         const bits=group.slice();
         function print(){
           strip.replaceChildren();
           for(let i=0;i<total;i+=bits.length){
             const span=document.createElement('span');strip.append(span);
             bits.forEach((k,j)=>{
               const b=document.createElement('button');b.innerHTML=logo(k);b.setAttribute('aria-label',mark[k]+'を いれかえる');
               b.onclick=()=>{bits[j]=1-bits[j];print();sfx('pop')};span.append(b)
             })
           }
         }
         print();window.flower167=strip;win()}else cue(n);
       }
       gameBox.reveal=()=>{if(n<total){help=true;draw(false)}};
       draw();
     });
     gameBox.tip='おなじ じゅんで くりかえすよ';
     gameBox.help=()=>{gameBox.reveal?.();return '<span class="rb-pattern161">'+group.map(logo).join('')+'</span>'};
     return gameBox;
   }
   if([37,40].includes(index)){
     const egg=index===40,rocket=index===37,total=egg?5:8;
     return game(egg?'たまごを ５かい トントン！':'８かい おして はっしゃ！',dm=>{
       let n=0,hold;
       const holder=make(dm,'div','rb-grow'),b=btn('',step);
       holder.append(b);b.className='rb-grow-btn';
       const canvas=make(b,'canvas','tap-toy');
       canvas.setAttribute('aria-hidden','true');
       const paint=PlayMotion.growth(canvas,egg?'egg':rocket?'rocket':'flower',total,clock);
       const meter=make(dm,'div','rb-meter');count(0,total);
       function draw(){
         b.setAttribute('aria-label',(egg?'たまご':rocket?'ロケット':'おはな')+'　'+n+' / '+total);
         paint(n);
         meter.innerHTML=group(total,i=>'<i class="'+(i<n?'full':'')+'"></i>');
       }
       function step(){
         if(n>=total||clock.isPaused()||!b.isConnected)return;
         n++;count(n,total);draw();
         if(n<total){cue(n);return}
         b.disabled=true;show(egg?'ひよこが うまれたよ！':rocket?'そらへ しゅっぱつ！':'きれいに さいたね！');win();
       }
       if(rocket){
         b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);hold=clock.setTimeout(function pump(){step();if(n<total&&b.isConnected)hold=clock.setTimeout(pump,220)},450)};
         b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>clock.clearTimeout(hold);
       }
       draw();
     });
   }
   if(index===9||index===61)return starBus({index,btn,win,show,cue,pick,shuffle,easy,hard});
   if(index===16||index===19){
     const lower=index===19,a=pick(letters.split('')),cards=[a,lower?a.toLowerCase():a];
     for(const v of shuffle(letters.split(''))){
       if(!cards.includes(v))cards.push(v);
       if(cards.length>=(easy?3:hard?6:4))break;
     }
     return game(lower?'おおもじと こもじの ペアを さがそう':'おなじ もじを ２つ えらぼう',dm=>{
       const tray=make(dm,'div','rb-pair'),rack=row(dm),picked=[];
       function draw(){
         tray.innerHTML='<strong>'+[0,1].map(i=>picked[i]?.textContent||'□').join('　')+'</strong>';
         count(picked.length,2);
       }
       shuffle(cards).forEach(v=>{
         const b=btn(v,()=>{
           if(picked.includes(b))picked.splice(picked.indexOf(b),1);
           else {if(picked.length===2)picked.pop();picked.push(b)}
           for(const tile of rack.children){
             const held=picked.includes(tile);
             tile.classList.toggle('held',held);tile.setAttribute('aria-pressed',String(held))
           }
           draw();cue(picked.length);
           if(picked.length<2){show(picked.length?'もう １まい えらぼう':'２まい えらぼう');return}
           const [x,y]=picked.map(e=>e.textContent);
           if(x.toUpperCase()===y.toUpperCase()){show('ペアに なったね！');win()}
           else show('どちらか １まい かえてみよう');
         });b.setAttribute('aria-pressed','false');rack.append(b);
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
   if(index===59)return threadBeads({easy,hard,pick,shuffle,btn,cue,win,count,show});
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
 'つぼみが ひらくまで まとう','ゆびで ひとつずつ かぞえよう','きいろい ところに わが きたら おそう','くちの むきを みよう','おなじ じゅんで くりかえすよ','かさを あたまの うえへ','ひとつずつ おしても いいよ','りんごを ひとつずつ はこぼう','ちょうを はなまで うごかそう','ひよこを すまで はこぼう','そらの もようを みよう','いきているのは どれ？','せなかを よく みよう','うまれる まえは？','はじめから もういちど みよう','いくつずつ ふえているかな','あきを かぞえよう','からだの むきと あわせて みよう','つづけて かぞえよう','みじかい はりから あわせよう'
 ];
 function help(i,g){
   return {line:{text:g.tip||tips[i],keys:g.tip?[]:['^hint'+i]},visual:g.help};
 }
 const icons='toy0|toy1|toy2|toy3|toy4|toy5|apple|rabbit|123|toy6|321|toy7|apple|0|toy8|toy9|BB|→B|ABC|Aa|山|川|花|🎨|●|🟢|◯|panda|elephant|cat|cow|dog|toy10|ball|balloon|mole|basket|book-rocket|bin|fly|book-egg|car|ball|net|star|book-bud|bell|◎|☺|book-flower|umbrella|book-cake|apple|butterfly|book-house|book-parasol|lion|chick|book-chick|▲●|+2|10|→|box|toy11|●▲|toy12|▦|fish|🧱|toy13|toy15|bear|↻|◉|🔑|elephant|◐|toy14|▥|▦|book-ruby|basket|rocket|key|🗾|🪐'.split('|');
 function badge(i){
   const k=icons[i]||'★';
   return k==='bin'?'<img alt="" src="rush-bin.png">':/^[a-z][a-z0-9-]*$/.test(k)?img(k):k;
 }
 function library(grid,tasks,start){
   let recent=[];
   try{recent=JSON.parse(localStorage.getItem('rush-recent')||'[]')}catch{}
   const top=document.createElement('div');top.className='rb-recent';
   grid.before(top);
   function card(t,i){
     const b=document.createElement('button'),tone=i%5;
     b.className='rb-tile tone'+tone;
     const symbol=badge(i);
     make(b,'span','rb-icon',symbol).setAttribute('aria-hidden','true');
     make(b,'strong','',t.name);
     const verb=i===14?'くばる':i===59?'つなげる':i===49?'つづきを よむ':[37,40].includes(i)?'たたく':i===51?'なぞる':[38,41,42,43,50,52,53,54,85].includes(i)?'はこぶ':[8,10,18,58].includes(i)?'ならべる':[30,46].includes(i)?'きく':[31,72,82].includes(i)?'おぼえる':i===71?'たどる':i===64?'あわせる':i>=65&&i<=80?'かんがえる':i>=32&&i<=48?'タッチ':'えらぶ';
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



// Compare by dealing one cookie per guest per round. The two trays have independent undo stacks.
function picnic({btn,clock,win,show,cue,count,pick,shuffle,level}){
 const size=level>0?3:2,good=(level<0?2:pick([2,3,4]))*size;
 const odd=good+pick(size===2?[-1,1]:[-2,-1,1,2]);
 const bags=shuffle([good,odd]).map(total=>({total,served:[]}));
 const party=['うさぎ','くま','ねこ'].slice(0,size);
 const cookie='<svg viewBox="0 0 50 50" aria-hidden="true"><path fill="#cc7732" stroke="#82451e" stroke-width="2" d="M25 4a21 21 0 1 0 .1 42a21 21 0 1 0-.1-42"/><circle cx="24" cy="22" r="19" stroke="#bb632c" fill="#ffc66b" stroke-width="2"/><path d="M23 8l5 9 10 2-7 7 1 9-9-4-9 4 2-10-7-6 10-2Z" fill="#ad501c"/><path fill="none" stroke="#fff2b8" stroke-width="3" stroke-linecap="round" d="M9 18q1-7 10-10"/></svg>';
 const title=size===2?'ふたりに おなじ かずずつ':'さんにんに おなじ かずずつ';
 const task={instr:title,tip:'ひとりに １こずつ。ぜんぶ くばれるかな？'};
 task.mount=dm=>{
  const box=document.createElement('section');box.className='cookie161';
  box.innerHTML='<div class="baskets161"></div><div class="serve161"><strong role="status"></strong></div><div class="table161"></div>';
  const [top,guide,table]=box.children,msg=guide.firstChild;
  const arrive=btn('↶ １こ もどす',()=>{if(!bag?.served.length||done)return;bag.served.pop();cue(0);draw()});guide.append(arrive);
  const dishes=party.map((name,id)=>{
    const dish=btn('<img alt="" draggable="false" src="rush-art/'+['rabbit','bear','cat'][id]+'.webp"><span class="saucer161"></span><b>0</b>',()=>serve(id));
    dish.dataset.guest=id;table.append(dish);return dish
  });
  const choices=bags.map(({total},index)=>{
    const button=btn('<b>'+total+'<small>こ</small></b><span></span>',()=>choose(index));
    if(total>12)button.style.setProperty('--cols','7');
    button.dataset.total=total;button.setAttribute('aria-label',total+'こを わける');
    top.append(button);return button
  });
  dm.append(box);
  let bag=null,counts=[],done=false,drag=null,marker=null;
  function update(){
    const n=bag?.served.length||0;
    counts=party.map((_,id)=>bag?.served.filter(j=>j===id).length||0);
    const least=Math.min(...counts),left=(bag?.total||0)-n;
    for(const [i,b] of choices.entries()){
      const t=bags[i],rest=t.total-t.served.length;
      b.setAttribute('aria-pressed',String(t===bag));
      if(b._left!==rest){
        b.lastChild.innerHTML=rest?cookie.repeat(rest):'<em>からっぽ</em>';
        b._left=rest;
      }
      b.setAttribute('aria-label',t.total+'こを わける　のこり '+rest+'こ');
    }
    for(const [i,d] of dishes.entries()){
      const amount=counts[i];
      if(d._amount!==amount){
        d.lastChild.textContent=amount+'こ';d.querySelector('span').innerHTML=cookie.repeat(amount);d._amount=amount;
      }
      d.classList.toggle('more',!!bag&&!!left&&amount===least);
      d.setAttribute('aria-label',party[i]+'の おさら　'+amount+'こ');
    }
    arrive.disabled=!n;
    count(n,bag?.total||0);
    box.classList.toggle('chosen',!!bag);
    if(!bag){msg.textContent='どっちを わけてみる？';return}
    if(!left&&counts.every(x=>x===least)){
      done=true;arrive.disabled=true;box.classList.add('complete');show('ぴったり！');
      msg.textContent=counts.join(' ＋ ')+' ＝ '+n;win();return
    }
    if(!left||left<size&&least*size===n){
      const extra=bag.total%size;
      if(extra){
        box.classList.add('spare');
        msg.textContent=extra+'こ あまるね。もう ひとつは？';
        dishes.forEach((d,i)=>d.classList.toggle('excess',counts[i]>least));return
      }
    }
    msg.textContent=left+'こ のこり　おさらに １こずつ';
  }
  function draw(){box.classList.remove('spare');dishes.forEach(d=>d.classList.remove('excess'));update()}
  function choose(index){
    if(done||clock.isPaused())return;
    if(bag!==bags[index]){bag=bags[index];cue(0)}draw()
  }
  function serve(id){
    if(done||clock.isPaused())return;
    if(!bag){msg.textContent='うえの かごを えらぼう';return}
    if(bag.total===bag.served.length){
      if(counts[id]>Math.min(...counts)){bag.served.splice(bag.served.lastIndexOf(id),1);draw()}return
    }
    if(counts[id]>Math.min(...counts)){msg.textContent='すくない ほうにも １こ';return}
    bag.served.push(id);cue(Math.min(3,counts[id]+1));draw();
  }
  function clear(){
    drag=null;marker?.remove();marker=null;dishes.forEach(d=>d.classList.remove('catch'))
  }
  for(const [index,b] of choices.entries()){
    b.onpointerdown=e=>{
      if(!e.isPrimary||e.button||done||clock.isPaused())return;
      delete b.dataset.moved;drag={id:e.pointerId,x:e.clientX,y:e.clientY};b.setPointerCapture(e.pointerId)
    };
    b.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      if(!marker){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10||bags[index].served.length===bags[index].total)return;
        marker=document.createElement('i');marker.className='cookieGhost161';marker.innerHTML=cookie;dm.append(marker)
      }
      const r=dm.getBoundingClientRect();marker.style.transform='translate('+(e.clientX-r.left-33)+'px,'+(e.clientY-r.top-66)+'px)';
      const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-guest]');
      dishes.forEach(d=>d.classList.toggle('catch',d===hit))
    };
    b.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      const hit=marker&&dishes.indexOf(document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-guest]'));
      const moved=!!marker;clear();
      if(moved){
        if(hit>=0){choose(index);serve(hit)}
        b.dataset.moved=String(e.timeStamp)
      }
    };
    b.addEventListener('click',e=>{if(e.detail&&e.timeStamp-Number(b.dataset.moved)<450)e.stopImmediatePropagation();delete b.dataset.moved},true);
    b.onpointercancel=b.onlostpointercapture=e=>{if(drag?.id===e.pointerId)clear()}
  }
  task.stop=task.reflow=clear;
  task.guide=visible=>box.classList.toggle('clue',visible);
  draw()
 };
 return task;
}


// Two related kinds of ten frames. The second ticket can change without erasing the first.
function starBus({index,btn,win,show,cue,pick,shuffle,easy,hard}){
 const fixed=index===61;
 const pairs=shuffle([1,2,3,4,5]),first=fixed?pick(easy?[5,6,7,8,9]:[1,2,3,4,5,6,7,8,9]):pairs.pop();
 const cards=fixed?[10-first]:[first,10-first];
 if(!fixed&&hard){
   const more=pairs.pop();cards.push(more,10-more);
 }
 const cap=fixed?(easy?2:hard?5:3):(easy?3:hard?6:4);
 for(const v of shuffle([1,2,3,4,5,6,7,8,9])){
    if(!cards.includes(v)&&(!easy||fixed||v!==5))cards.push(v);
    if(cards.length===cap)break;
 }
 const eyes='<g fill="#24253e"><circle cx="22" cy="29" r="3.2"/><circle cx="42" cy="29" r="3.2"/></g><path d="M27 35q5 7 10 0" fill="none" stroke="#24253e" stroke-width="3.5" stroke-linecap="round"/><path d="M16 35h4m24 0h4" stroke="#ed7b6d" stroke-width="4" stroke-linecap="round"/>';
 const rider=second=>'<svg viewBox="0 0 64 60" aria-hidden="true">'+(second?
   '<path d="M7 37V12q1-8 9-3l9 7q7-2 14 0l9-7q8-5 9 3v25c0 24-50 24-50 0Z" fill="#91ead6" stroke="#156454" stroke-width="3"/><path d="M12 19v-6l7 5m33 1v-6l-7 5" fill="#299b88"/>':
   '<path d="M28 5q4-7 8 0l7 13 14 2q7 1 2 7L48 38l2 14q1 7-6 4l-12-6-12 6q-7 3-6-4l2-14L5 27q-5-6 2-7l14-2Z" stroke="#9c570c" stroke-width="3" fill="#ffd867"/><path stroke="#fff6c2" stroke-width="4" stroke-linecap="round" d="M26 18l4-8"/>')+eyes+'</svg>';
 const riders=[rider(false),rider(true)];
 let bus,done=false;
 const title=fixed?'あと いくつで まんいん？':'きっぷ ２まいで 10に しよう';
 return {instr:title,tip:'うえに ５せき、したにも ５せき。あきは いくつ？',
    guide:open=>bus?.classList.toggle('clue',open),
    mount(dm){
      const stage=make(dm,'section','coach161');
      const scene=make(stage,'div','coachScene161');
      bus=make(scene,'div','starbus161');
      bus.innerHTML='<svg class="busBody161" viewBox="0 0 620 300" aria-hidden="true">'+
       '<ellipse cx="312" cy="276" rx="294" ry="15" fill="#675330" opacity=".19"/>'+
       '<path fill="#18645e" d="M23 92H8q-5 0-5 6v39q0 7 7 7h21m552-48h28q6 0 6 6v28q0 6-6 6h-18"/>'+
       '<path d="M64 8H468Q558 8 580 84L599 167V238Q599 257 580 257H42Q21 257 21 237V50Q21 8 64 8Z" fill="#f7b64f" stroke="#733f24" stroke-width="6"/>'+
       '<path d="M32 56q0-34 40-34h384" fill="none" stroke="#ffeac0" stroke-width="10" stroke-linecap="round"/>'+
       '<path d="M24 195H596V236Q596 254 581 254H41Q23 254 24 235Z" fill="#cd6540"/>'+
       '<path d="M24 203H595" stroke="#fff7d6" stroke-width="10"/>'+
       '<path fill="#255569" stroke="#793f20" stroke-width="5" d="M505 49Q550 54 562 89L579 160Q583 184 561 184H509Q495 184 495 170V61Q495 49 505 49Z"/>'+
       '<path d="M518 64q21 6 28 29" stroke="#bde7ef" stroke-width="7" fill="none" stroke-linecap="round"/>'+
       '<ellipse cx="568" cy="226" rx="17" ry="13" fill="#fff8b5" stroke="#833d22" stroke-width="5"/>'+
       '<path fill="#793f20" d="M25 179h18v19H25"/>'+
       [122,490].map(cx=>'<circle cx="'+cx+'" cy="245" r="41" fill="#25384a"/><circle cx="'+cx+'" cy="245" r="24" fill="#c2e3dd"/><circle cx="'+cx+'" cy="245" r="11" fill="#4f7f85"/>').join('')+
       '</svg><div class="seats161" aria-hidden="true">'+group(10,()=>'<span></span>')+'</div><b>10</b>';
      const seats=[...bus.querySelectorAll('span')];
      const math=make(scene,'div','ticketSum161');
      const formula=make(math,'strong',''),why=make(math,'div',''),left=make(math,'aside','');
      math.setAttribute('role','status');
      const rack=make(stage,'div','tickets161');
      if(cards.length>4)rack.classList.add('two');
      let picked=[];
      const tickets=shuffle(cards).map(n=>{
        const b=btn('<b>'+n+'</b><span aria-hidden="true">'+group(10,i=>'<i class="'+(i<n?'on':'')+'"></i>')+'</span>',()=>{
           if(done)return;
           const id=picked.indexOf(b);
           if(id!==-1)picked.splice(id,1);
           else {if(picked.length===(fixed?1:2))picked.pop();picked.push(b)}
           draw();if(!done)cue(picked.length)
        });
        b.dataset.n=n;b.setAttribute('aria-label',n+'の きっぷ');rack.append(b);return b
      });
      function draw(){
        const nums=picked.map(b=>+b.dataset.n);
        if(fixed)nums.unshift(first);
        const [a=0,b=0]=nums,n=a+b,more=n-10;
        tickets.forEach(t=>{
           const j=picked.indexOf(t);
           t.setAttribute('aria-pressed',String(j>=0));t.classList.toggle('cat',j>=0&&(fixed||j===1))
        });
        seats.forEach((s,i)=>{
          const k=i<a?0:i<n?1:-1;
          if(s._who===k)return;
          s.innerHTML=riders[k]||'';s._who=k;
        });
        formula.innerHTML='<b>'+(a||'？')+'</b> ＋ <b>'+(b||'？')+'</b> ＝ '+(b?n:'10');
        left.innerHTML=more>0?riders[1].repeat(more):'';
        left.hidden=more<=0;
        math.classList.toggle('over',more>0);
        if(!more){
           done=true;bus.classList.add('full');
           show('ぴったり 10！');why.textContent='しゅっぱつ！';win();return
        }
        why.textContent=!a?'きっぷを えらぼう':!b?(fixed?'あきは いくつ？':'もう １まい'):more<0?(-more)+'せき あいてるよ':more+' おおいよ';
      }
      draw()
    }
 }
}
// A motif is always visible twice before the child continues the string.
function threadBeads({easy,hard,pick,shuffle,btn,cue,win,count,show}){
 const names=['まる','さんかく','しかく'];
 const art=[
   '<circle cx="40" cy="40" r="35"/><path class="sheen" d="M15 32Q20 17 35 15"/>',
   '<path d="M33 10Q40-1 47 10L76 60Q81 72 65 72H15Q-1 72 4 60Z"/><path class="sheen" d="M21 50L38 19"/>',
   '<rect x="7" y="7" width="66" height="66" rx="14"/><path class="sheen" d="M17 31V22Q17 17 24 17H42"/>'
 ];
 const bead=i=>'<svg aria-label="'+names[i]+'" role="img" viewBox="0 0 80 80" stroke="#154c75" stroke-width="4" fill="#5cb8ed">'+art[i]+'<circle cx="40" cy="45" r="7" stroke="#195879" fill="#ffe8b9"/></svg>';
 const parts=shuffle([0,1,2]),[a,b,c]=parts;
 const motif=easy?[a,b]:hard?pick([[a,b,b,c],[a,b,c,b],[a,b,a,c]]):pick([[a,b,b],[a,a,b],[a,b,a]]);
 const n=motif.length,need=easy?1:hard?3:2,begin=n*3-need;
 let amount=0,help=false,refresh=()=>{};
 return {instr:'つぎの ビーズは？',tip:'くりかえしの きれめを さがそう',
   guide:active=>{help=active;refresh()},
   mount(dm){
    const box=make(dm,'section','string161');
    const cord=make(box,'div','cord161');
    const slots=Array.from({length:n*3},(_,i)=>{
      const cell=make(cord,'span','',i<begin?bead(motif[i%n]):'');
      if(i%n===0)cell.classList.add('first');
      if(i%n===n-1)cell.classList.add('last');
      return cell
    });
    const rack=make(box,'div','beads161');
    const options=shuffle(parts.slice(0,easy?2:3)).map(k=>{
      const button=btn(bead(k),()=>{
        if(amount===need)return;
        const next=begin+amount;
        if(k!==motif[next%n]){
          show('くりかえしを みてみよう');
          for(const t of options)t.classList.toggle('tried',t===button);
          slots[next].classList.add('try');
          slots[next].innerHTML=bead(k);
          slots[next].setAttribute('aria-label',names[k]+'は ちがうみたい');
          return
        }
        slots[next].classList.remove('try');
        slots[next].removeAttribute('aria-label');
        slots[next].innerHTML=bead(k);amount++;refresh();
        if(amount===need){show('もようが つながった！');box.classList.add('finished');win();return}
        show('つぎは どれ？');cue(amount)
      });
      button.dataset.shape=names[k];rack.append(button);return button
    });
    const undo=btn('↶ もどす',()=>{
      if(!amount||amount===need)return;
      const pos=begin+amount-1;amount--;
      for(const cell of slots.slice(pos)){
        cell.classList.remove('try');cell.removeAttribute('aria-label');cell.replaceChildren()
      }
      refresh();show('もういちど えらぼう');cue(0)
    });
    undo.classList.add('undo161');rack.append(undo);undo.hidden=need===1;
    refresh=()=>{
      const next=begin+amount;
      count(amount,need);
      undo.disabled=!amount||amount===need;
      box.classList.toggle('clue',help);
      for(const [i,cell] of slots.entries()){
        cell.classList.toggle('here',i===next);
        cell.classList.toggle('look',i<next&&i%n===next%n&&amount!==need);
      }
      options.forEach(t=>t.classList.remove('tried'))
    };
    refresh()
   }
 }
}
 return {activity,help,library,remember,badge};
})();
